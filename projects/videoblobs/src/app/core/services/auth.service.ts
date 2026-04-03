import * as firebase from 'firebase/app';

import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertData,
  AlertDataButton,
  Avatars,
  LoginProvider,
  LoginProviderCredential,
  LoginProviderCredentialId,
  LoginProviderName
} from '@base/constants';
import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook/ngx';
import { Inject, Injectable } from '@angular/core';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { TwitterConnect, TwitterConnectResponse } from '@ionic-native/twitter-connect/ngx';

import { AngularFireAuth } from '@angular/fire/auth';
import { AngularFirestore } from '@angular/fire/firestore';
import { AppAvailability } from '@ionic-native/app-availability/ngx';
import { ComponentService } from '@base/core/services/component.service';
import { GooglePlus } from '@ionic-native/google-plus/ngx';
import { LanguageService } from '@base/core/services/language.service';
import { Location } from '@angular/common';
import { LoggerService } from '@base/core/services/logger.service';
import { LoginProviderId } from '@base/constants';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Platform } from '@ionic/angular';
import { Service } from '@base/core/decorators/service.decorator';
import { Storage } from '@ionic/storage';
import { TrackingService } from '@base/core/services/tracking.service';
import { User } from '@base/core/user.static';
import { UserAgent } from '@ionic-native/user-agent/ngx';
import { UserService } from '@base/core/services/user.service';
import { environment } from '@environment';
import { skip } from 'rxjs/operators';

// TODO: if token change update preferences
@Service()
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  public isSignInWithRedirect;
  private credentialSupport = false;
  private federatedCredSupport = false;
  private passwordCredSupport = false;
  private queryParams$;

  constructor(
    public afAuth: AngularFireAuth,
    private appAvailability: AppAvailability,
    private components: ComponentService,
    private db: AngularFirestore,
    private facebookNative: Facebook,
    private googleNative: GooglePlus,
    private languageService: LanguageService,
    private location: Location,
    private log: LoggerService,
    private platform: Platform,
    private route: ActivatedRoute,
    private router: Router,
    private storage: Storage,
    private track: TrackingService,
    private translate: TranslateService,
    private twitterNative: TwitterConnect,
    private user: UserService,
    private userAgent: UserAgent,
    @Inject('Window') private window: Window
  ) {
    this.log.init('AuthService initialized');
    this.translate.onLangChange.subscribe((event: LangChangeEvent) => {
      this.afAuth.auth.languageCode = event.lang;
    });
    this.checkQueryParams();
    if (this.window) {
      this.credentialSupport = !!navigator && !!navigator.credentials && !!navigator.credentials.preventSilentAccess;
      this.federatedCredSupport = typeof FederatedCredential === 'function';
      this.passwordCredSupport = typeof PasswordCredential === 'function';
    }
    UserService.autoSignIn.subscribe(async () => {
      await this.credentialLogin();
    });
    UserService.federatedCredential.subscribe(async data => {
      await this.storeFederatedCredential(data.email, data.displayName, data.provider, data.photoURL);
    });
  }

  public checkQueryParams() {
    this.queryParams$ = this.route.queryParams.pipe(skip(1)).subscribe(async params => {
      this.log.debug('Acquired route queryParams', params);
      this.queryParams$.unsubscribe();
      if (params.lang) {
        this.languageService.setLanguage(params.lang);
      }
      if (params.mode === 'resetPassword' && params.continueUrl && params.oobCode) {
        const oobCode = params.oobCode;
        const url = params.continueUrl;
        const routerParams = url.replace(environment.origin, '').split('/');
        const email = routerParams.pop();
        routerParams.join('/');
        this.router.navigate([routerParams]);
        try {
          await this.afAuth.auth.verifyPasswordResetCode(oobCode);
          UserService.openLoginModal.next({ oobCode, passwordResetEmail: email });
        } catch (e) {
          const error = await this.log.handleFirebaseError(e);
          await this.components.toast(error, null, null, null, true);
        }
      }
    });
  }

  @Offline('Offline.ConnectAccount')
  public async connectAccount(type: LoginProvider) {
    try {
      const provider = this.getAuthProvider(type);
      if (this.platform.is('mobile')) {
        const user = this.afAuth.auth.currentUser;
        await user.linkWithRedirect(provider);
      } else {
        const user = this.afAuth.auth.currentUser;
        const response = await user.linkWithPopup(provider);
        console.log('Connect account response', response); // Connecting account
        User.provider[type.toLowerCase()] = true;
        await this.components.toast('LoginMessages.SuccessfullyLinkedAccount', { provider: type });
      }
    } catch (e) {
      this.log.error('Error connecting ' + type + ' account', e);
      return await this.log.handleFirebaseError(e);
    }
  }

  public async credentialLogin() {
    if (this.credentialSupport) {
      const credentials = await navigator.credentials.get({
        password: true,
        federated: {
          providers: Object.values(LoginProviderCredential)
        },
        mediation: 'silent'
      });
      this.log.debug('credentialLogin() credentials', credentials);
      if (credentials) {
        switch (credentials.type) {
          case 'password':
            await this.emailLogin(credentials.id, credentials.password);
            break;
          case 'federated':
            const type = LoginProviderCredentialId[credentials.provider];
            const lastAsked = localStorage.getItem('SocialCredentialLoginAsked');
            const shouldAsk = lastAsked
              ? new Date().getTime() - parseInt(lastAsked, 10) > 1000 * 60 * 60 * 24 * 7
              : true;
            if (shouldAsk) {
              const yes: AlertDataButton = {
                text: 'Yes',
                callback: async () => {
                  await this.login(type, credentials.id);
                }
              };
              const no: AlertDataButton = {
                text: 'No',
                callback: async () => {
                  localStorage.setItem('SocialCredentialLoginAsked', new Date().getTime().toString());
                  await this.components.toast(
                    'Alerts.SocialLoginNoToast',
                    { appName: environment.app.name },
                    'middle',
                    3700
                  );
                },
                role: 'cancel'
              };
              const alert: AlertData = {
                title: 'Alerts.SocialLoginTitle',
                message: 'Alerts.SocialLoginMessage',
                messageTranslateParams: {
                  id: credentials.id,
                  provider: type
                },
                buttons: [yes, no]
              };
              await this.components.alert(alert);
            }
            break;
        }
      }
    }
  }

  public async mediatedCredentialLogin() {
    if (this.credentialSupport) {
      const credentials = await navigator.credentials.get({
        password: true,
        federated: {
          providers: Object.values(LoginProviderCredential)
        },
        mediation: 'optional'
      });
      this.log.debug('mediatedCredentialLogin() credentials', credentials);
      if (credentials) {
        switch (credentials.type) {
          case 'password':
            await this.emailLogin(credentials.id, credentials.password);
            break;
          case 'federated':
            const type = LoginProviderCredentialId[credentials.provider];
            await this.login(type, credentials.id);
            break;
        }
      } else {
        UserService.openLoginModal.next();
      }
    } else {
      UserService.openLoginModal.next();
    }
  }

  @Offline('Offline.DisconnectAccount', true)
  public async disconnectAccount(type: LoginProvider) {
    try {
      const user = this.afAuth.auth.currentUser;
      await user.unlink(LoginProviderId[type]);
      User.provider[type.toLowerCase()] = false;
      await this.components.toast('LoginMessages.SuccessfullyUnlinkedAccount', { provider: type });
    } catch (e) {
      this.log.error('Error disconnecting ' + type + ' account', e);
      return await this.log.handleFirebaseError(e);
    }
  }

  @Offline('Offline.EmailLogin', true)
  public async emailLogin(email: string, password: string) {
    try {
      await this.afAuth.auth.signInWithEmailAndPassword(email, password);
      this.track.login(LoginProvider.Email, true);
      await this.components.toast('LoginMessages.Email');
    } catch (e) {
      return await this.log.handleFirebaseError(e);
    }
  }

  @Offline('Offline.EmailRegister', true)
  public async emailRegister(email: string, password: string, firstname: string, username: string) {
    try {
      const data = await this.afAuth.auth.createUserWithEmailAndPassword(email, password);
      if (data.user) {
        const promises = [];
        const randomAvatar = this.getRandomAvatar();
        promises.push(
          data.user.updateProfile({
            displayName: firstname,
            photoURL: randomAvatar
          })
        );
        await Promise.all(promises).catch(e => {
          this.log.error(
            'Error with Promise.all in emailRegister() (Email: ' +
              email +
              ', Firstname: ' +
              firstname +
              ', Username: ' +
              username +
              ')',
            e
          );
        });
        User.displayName = firstname;
        User.photoURL = randomAvatar;
        User.provider.email = true;
        User.username = username;
        await this.components.toast('LoginMessages.Register');
        await this.storePasswordCredential(email, firstname, password, environment.images.credential.password);
      }
    } catch (e) {
      return await this.log.handleFirebaseError(e);
    }
  }

  private getRandomAvatar() {
    return Avatars[Math.floor(Math.random() * Avatars.length)];
  }

  private async googleAfAuthLogin(nativeResponse) {
    const credential = firebase.auth.GoogleAuthProvider.credential(nativeResponse.idToken);
    try {
      const afAuthResponse = await this.afAuth.auth.signInWithCredential(credential);
      await this.processFirebaseSignInResult(afAuthResponse);
    } catch (e) {
      this.log.error('Error with googleAfAuthLogin()', e);
      return await this.log.handleFirebaseError(e);
    }
  }

  private async googleSilentLogin(emailHint?: string) {
    try {
      const nativeResponse = await this.googleNative.trySilentLogin({
        webClientId: environment.google.webClientId,
        offline: true
      });
      return await this.googleAfAuthLogin(nativeResponse);
    } catch (e) {
      if (e === 4) {
        try {
          const nativeResponse = await this.googleNative.login({
            webClientId: environment.google.webClientId,
            offline: true
          });
          return await this.googleAfAuthLogin(nativeResponse);
        } catch (e) {
          return await this.googleUserAgentLogin(emailHint);
        }
      } else {
        return await this.googleUserAgentLogin(emailHint);
      }
    }
  }

  private async googleUserAgentLogin(emailHint?: string) {
    await this.userAgent.set('Video Blobs Google Sign-In');
    return await this.redirectLogin(LoginProvider.Google);
  }

  @Offline('Offline.SocialLogin')
  public async login(type: LoginProvider, emailHint?: string) {
    const webOnlyProviders = [LoginProvider.GitHub, LoginProvider.Microsoft, LoginProvider.Yahoo];
    if (this.platform.is('cordova') && !webOnlyProviders.includes(type)) {
      if (this.platform.is('ios') || this.platform.is('android')) {
        let app;
        if (type === LoginProvider.Facebook) {
          app = this.platform.is('ios') ? 'fb://' : 'com.facebook.katana';
        } else if (type === LoginProvider.Twitter) {
          app = this.platform.is('ios') ? 'twitter://' : 'com.twitter.android';
        } else if (type === LoginProvider.Google) {
          app = 'gplus://';
        }
        if (type === LoginProvider.Facebook || type === LoginProvider.Twitter) {
          const available = await this.appAvailability.check(app);
          if (available) {
            try {
              let credential: firebase.auth.AuthCredential;
              if (type === LoginProvider.Facebook) {
                // TODO Get more info from facebook
                const nativeResponse: FacebookLoginResponse = await this.facebookNative.login(['email']);
                credential = firebase.auth.FacebookAuthProvider.credential(nativeResponse.authResponse.accessToken);
              } else {
                const nativeResponse: TwitterConnectResponse = await this.twitterNative.login();
                credential = firebase.auth.TwitterAuthProvider.credential(nativeResponse.token, nativeResponse.secret);
              }
              try {
                const afAuthResponse = await this.afAuth.auth.signInWithCredential(credential);
                await this.processFirebaseSignInResult(afAuthResponse);
              } catch (e) {
                return await this.log.handleFirebaseError(e);
              }
            } catch (e) {
              this.log.error('Failed to acquire ' + type + ' native response', e);
              return await this.redirectLogin(type);
            }
          } else {
            return await this.redirectLogin(type);
          }
        } else if (type === LoginProvider.Google) {
          // TODO Update this since Google Plus deleted
          if (this.platform.is('ios')) {
            const available = await this.appAvailability.check('gplus://');
            if (available) {
              return await this.googleSilentLogin();
            } else {
              return await this.googleUserAgentLogin();
            }
          } else {
            return await this.googleSilentLogin();
          }
        }
      }
    } else {
      try {
        const provider = this.getAuthProvider(type, emailHint);
        const afAuthResponse = await this.afAuth.auth.signInWithPopup(provider);
        await this.processFirebaseSignInResult(afAuthResponse);
      } catch (e) {
        this.log.error('Failed to log into ' + type + ' with popup', e);
        return await this.log.handleFirebaseError(e);
      }
    }
  }

  public async logout() {
    await this.afAuth.auth.signOut();
    this.user.resetUser();
    await this.components.toast('LoginMessages.Logout');
    await this.credentialSignOut();
  }

  private async credentialSignOut() {
    if (this.federatedCredSupport || this.passwordCredSupport) {
      await navigator.credentials.preventSilentAccess();
    }
  }

  private async processFirebaseSignInResult(data: firebase.auth.UserCredential) {
    this.user.saveAuthData(data.user, data.additionalUserInfo);
    const providerId = data.credential.providerId;
    const service = LoginProviderName[providerId];
    await this.track.login(service, true);
    try {
      const promises = [];
      promises.push(this.components.toast('LoginMessages.Success', { service }));
      promises.push(
        this.db
          .collection('users')
          .doc(User.uid)
          .collection('oauth')
          .doc(LoginProviderId[service])
          .set({
            profile: data.additionalUserInfo.profile
          })
      );
      promises.push(this.user.saveAuthData(data.user, data.additionalUserInfo));
      if (data.additionalUserInfo && data.additionalUserInfo.profile) {
        const profile: any = data.additionalUserInfo.profile;
        const type = LoginProviderName[data.additionalUserInfo.providerId];
        switch (type) {
          case LoginProvider.Facebook:
            /// TODO Do stuff with profile data
            interface FacebookProfile {
              id: string; // Might be worth looking into
            }
            const facebookDisplayName = profile.name ? profile.name : LoginProvider.Facebook;
            const facebookEmail = profile.email;
            let facebookPicture = environment.images.credential.facebook;
            if (profile.picture && profile.picture.data && profile.picture.data.url) {
              facebookPicture = profile.picture.data.url;
            }
            if (facebookEmail) {
              promises.push(
                this.storeFederatedCredential(
                  facebookEmail,
                  facebookDisplayName,
                  LoginProvider.Facebook,
                  facebookPicture
                )
              );
            }
            break;
          case LoginProvider.GitHub:
            interface GitHubProfile {
              blog: string; // Unsure what this is
              gravatar_id: string; // Unsure
              html_url: string; // profile URL e.g. https://github.com/TimeTravelersHackedMe
            }
            // const username = data.additionalUserInfo.username;
            const githubDisplayName = profile.name ? profile.name : LoginProvider.GitHub;
            const githubEmail = profile.email; // Report Bug: Why is GitHub email null when user email is set
            const githubPicture = profile.avatar_url ? profile.avatar_url : environment.images.credential.github;
            if (githubEmail) {
              promises.push(
                this.storeFederatedCredential(githubEmail, githubDisplayName, LoginProvider.GitHub, githubPicture)
              );
            }
            break;
          case LoginProvider.Google:
            interface GoogleProfile {
              gender: string; // Gender male/female
              link: string; // Google Plus link e.g. https://plus.google.com/105885811738709520578
              locale: string; // e.g. 'en'
              verified_email: boolean;
            }
            const googleDisplayName = profile.name ? profile.name : LoginProvider.Google;
            const googleEmail = profile.email;
            const googlePicture = profile.picture ? profile.picture : environment.images.credential.google;
            if (googleEmail) {
              promises.push(
                this.storeFederatedCredential(googleEmail, googleDisplayName, LoginProvider.Google, googlePicture)
              );
            }
            break;
          case LoginProvider.Microsoft:
            interface MicrosoftProfile {
              preferredLanguage?: string;
              mobilePhone?: string;
              displayName?: string; // full name
              userPrincipalName: string; // e-mail address
            }
            const microsoftDisplayName = profile.displayName ? profile.displayName : LoginProvider.Microsoft;
            const microsoftEmail = profile.userPrincipalName;
            const microsoftPicture = environment.images.credential.microsoft;
            if (microsoftEmail) {
              promises.push(
                this.storeFederatedCredential(
                  microsoftEmail,
                  microsoftDisplayName,
                  LoginProvider.Microsoft,
                  microsoftPicture
                )
              );
            }
            break;
          case LoginProvider.Twitter:
            interface TwitterProfile {
              description?: string;
              screen_name: string; // VideoBlobs
              lang?: string;
              notifications?: boolean;
              verified: boolean;
              entities: {
                url: {
                  urls: [
                    {
                      expanded_url?: string; // e.g. https://vblobs.com/heytwitter
                    }
                  ];
                };
              };
            }
            const twitterDisplayName = profile.name ? profile.name : LoginProvider.Twitter;
            const twitterEmail = profile.email;
            const twitterPicture = profile.profile_image_url_https
              ? profile.profile_image_url_https
              : environment.images.credential.twitter;
            if (twitterEmail) {
              promises.push(
                this.storeFederatedCredential(twitterEmail, twitterDisplayName, LoginProvider.Twitter, twitterPicture)
              );
            }
            break;
          case LoginProvider.Yahoo:
            interface YahooProfile {
              birthdate?: string; // year ex. "1988"
              email_verified?: boolean;
              locale?: string; // ex. "en_US"
              name?: string; // full name
              email?: string; // ex. "help@videoblobs.com"
            }
            const yahooDisplayName = profile.name ? profile.name : LoginProvider.Yahoo;
            const yahooEmail = profile.email;
            const yahooPicture = profile.picture ? profile.picture : environment.images.credential.yahoo;
            if (yahooPicture) {
              promises.push(
                this.storeFederatedCredential(yahooEmail, yahooDisplayName, LoginProvider.Yahoo, yahooPicture)
              );
            }
            break;
        }
      }
      await Promise.all(promises);
    } catch (e) {
      this.log.error('Failed to processFirebaseSignInResult()', e, data);
    }
  }

  private async redirectLogin(type: LoginProvider, emailHint?: string) {
    try {
      this.isSignInWithRedirect = new Date().getTime();
      await this.storage.set('SignInWithRedirect', this.isSignInWithRedirect);
      const provider = this.getAuthProvider(type, emailHint);
      return await this.afAuth.auth.signInWithRedirect(provider);
    } catch (e) {
      this.log.error('Error signing in with ' + type + ' redirect', e);
    }
  }

  @Offline('Offline.PasswordReset', true)
  public async sendPasswordResetEmail(email: string) {
    try {
      // TODO
      let url = environment.url.hostname + this.location.path();
      url = url.substring(0, url.indexOf('?') === -1 ? url.length : url.indexOf('?'));
      const actionCodeSettings = {
        url: url + '/' + email,
        /*iOS: {
          bundleId: 'com.example.ios'
        }, TODO
        android: {
          packageName: 'com.example.android',
          installApp: true,
          minimumVersion: '12'
        },*/
        handleCodeInApp: true
        /*dynamicLinkDomain: 'example.page.link'*/
      };
      await this.afAuth.auth.sendPasswordResetEmail(email, actionCodeSettings);
      await this.components.toast('LoginMessages.Reset');
    } catch (e) {
      return await this.log.handleFirebaseError(e);
    }
  }

  private async storeFederatedCredential(email: string, displayName: string, type: LoginProvider, photoURL: string) {
    if (this.federatedCredSupport) {
      const credentials = new FederatedCredential({
        iconURL: photoURL,
        id: email,
        name: displayName,
        provider: LoginProviderCredential[type]
      });
      const response = await navigator.credentials.store(credentials);
      this.log.debug('storeFederatedCredential response', response);
    }
  }

  private async storePasswordCredential(email: string, displayName: string, password: string, photoURL: string) {
    if (this.passwordCredSupport) {
      const credentials = new PasswordCredential({
        password,
        id: email,
        name: displayName,
        iconURL: photoURL
      });
      const response = await navigator.credentials.store(credentials);
      this.log.debug('storePasswordCredential response', response);
    }
  }

  @Offline('Offline.UpdatePassword', true)
  public async updatePassword(oobCode: string, password: string) {
    try {
      await this.afAuth.auth.confirmPasswordReset(oobCode, password);
    } catch (e) {
      return await this.log.handleFirebaseError(e);
    }
  }

  private getAuthProvider(type: LoginProvider, emailHint?: string) {
    let provider;
    if (type === LoginProvider.Facebook) {
      provider = new firebase.auth.FacebookAuthProvider();
    } else if (type === LoginProvider.GitHub) {
      // Report bug: https://github.com/sessions/verified-device
      provider = new firebase.auth.GithubAuthProvider();
    } else if (type === LoginProvider.Google) {
      provider = new firebase.auth.GoogleAuthProvider();
      return provider;
    } else if (type === LoginProvider.Microsoft) {
      provider = new firebase.auth.OAuthProvider('microsoft.com');
    } else if (type === LoginProvider.Twitter) {
      provider = new firebase.auth.TwitterAuthProvider();
    } else if (type === LoginProvider.Yahoo) {
      provider = new firebase.auth.OAuthProvider('yahoo.com');
    }
    if (provider) {
      /*const customParameters: any = {
        language: this.translate.currentLang,
        lang: this.translate.currentLang,
        hl: this.translate.currentLang
      };
      if (emailHint) {
        customParameters.login_hint = emailHint;
      }
      provider.setCustomParameters(customParameters);*/
      return provider;
    } else {
      this.log.error('Attempted to get an unrecognized authentication provider');
    }
  }
}
