import {
  AlertData,
  AlertDataButton,
  AppStatusCode,
  EmailTags,
  FederatedCredentialDTO,
  IPInfo,
  LoginProvider,
  LoginProviderId,
  LoginProviderName,
  NotificationStatus,
  Time
} from '@base/constants';
import { BehaviorSubject, Subject, concat, interval } from 'rxjs';
import { ClearMemoize, Memoize } from '@base/core/decorators/memoize.decorator';
import { Inject, Injectable, NgZone } from '@angular/core';
import { debounceTime, filter, flatMap, take, takeUntil } from 'rxjs/operators';

import { AngularFireAuth } from '@angular/fire/auth';
import { AngularFirestore } from '@angular/fire/firestore';
import { ComponentService } from '@base/core/services/component.service';
import { DOCUMENT } from '@angular/common';
import { DataService } from '@base/core/services/data.service';
import { DateService } from '@base/core/services/date.service';
import { EmailService } from '@base/core/services/email.service';
import { User as FirebaseUser } from 'firebase';
import { Frequency } from '@base/core/decorators/frequency.decorator';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '@base/core/services/language.service';
import { LoggerService } from '@base/core/services/logger.service';
import { OfflineService } from '@base/core/services/offline.service';
import { Platform } from '@ionic/angular';
import { PublicUser } from '@base/core/services/public-user.service';
import { PublicUserModel } from '@base/core/models/public-user.model';
import { PushService } from '@base/core/services/push.service';
import { Service } from '@base/core/decorators/service.decorator';
import { SocialService } from '@base/core/services/social.service';
import { Storage } from '@ionic/storage';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { UserBaseModel } from '@base/core/models/user-base.model';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class UserService {
  public static autoSignIn = new Subject<null>();
  public static federatedCredential = new Subject<FederatedCredentialDTO>();
  public static finishedUpdatingPreferences = new BehaviorSubject(true);
  public static finishedUpdatingTopics = new BehaviorSubject(true);
  public static openLoginModal = new Subject<any>();
  public static userFinishedUpdating = new BehaviorSubject(true);
  public static userLoaded = new BehaviorSubject(false);

  private auth$;
  private user;
  private userLoaded$;

  constructor(
    private afAuth: AngularFireAuth,
    private components: ComponentService,
    private dataService: DataService,
    private db: AngularFirestore,
    @Inject(DOCUMENT) private readonly document: Document,
    private email: EmailService,
    private http: HttpClient,
    private languageService: LanguageService,
    private log: LoggerService,
    private notifications: PushService,
    private platform: Platform,
    private push: PushService,
    private socialService: SocialService,
    private storage: Storage,
    private translate: TranslateService,
    private track: TrackingService,
    private zone: NgZone
  ) {
    this.log.init('UserService initialized');
    this.initNewUser();
    this.userLoaded$ = UserService.userLoaded.pipe(
      filter(loaded => !!loaded),
      take(1)
    );
    this.watchUser();
    this.offlineSync();
    concat(this.notifications.tokenSaved$, interval(60 * 1000 * 30)).subscribe(async () => {
      if (OfflineService.online) {
        await this.processFailedTopics(User.topics); // TODO Watch out for this spamming
      }
    });
    UserService.userLoaded.pipe(filter(loaded => !!loaded)).subscribe(() => {
      EmailService.userLoaded.next();
    });
    this.init();
  }

  public init() {
    this.auth$ = this.afAuth.authState
      .pipe(
        flatMap(async user => {
          if (!user) {
            UserService.autoSignIn.next();
          }
          await this.initNewUser();
          ClearMemoize.next('assignRandomUsername');
          ClearMemoize.next('refreshPublicUser');
          return user;
        }),
        filter(user => !!user),
        flatMap(async user => {
          this.log.info('User UID:', user.uid);
          await this.saveAuthData(user);
          this.notifications.tokenSaved$
            .pipe(
              filter(token => !!token),
              take(1),
              takeUntil(this.afAuth.authState.pipe(filter(data => !data)))
            )
            .subscribe(async token => {
              await this.notifications.saveTokenUser(token);
            });
          this.userLoaded$
            .pipe(take(1), takeUntil(this.afAuth.authState.pipe(filter(data => !data))))
            .subscribe(async () => {
              if (
                !User.tracking.requestPermission ||
                new Date().getTime() - User.tracking.requestPermission > 1000 * 60 * 60 * 24 * 3
              ) {
                this.requestPushPermission();
              }
              if (User.email.address) {
                await Util.registerDeviceTopics(this.platform, async topic => {
                  if (User.tags[topic] !== NotificationStatus.Subscribed) {
                    User.tags[topic] = await this.email.addTag(topic);
                  }
                });
              } else {
                this.log.error(
                  'Attempted to registerDeviceTopics for email.addTag() for a user with no e-mail address'
                );
              }
            });
          return user;
        }),
        flatMap(user => {
          return this.db
            .collection('users')
            .doc(user.uid)
            .valueChanges()
            .pipe(takeUntil(this.afAuth.authState.pipe(filter(data => !data))));
        })
      )
      .subscribe(
        async (data: UserBaseModel) => {
          this.user = data ? JSON.parse(JSON.stringify(data)) : {};
          this.log.debug('User data:', this.user);
          const preferredLanguage = this.user.preferredLanguage;
          if (preferredLanguage) {
            this.languageService.setUserPreferredLanguage(preferredLanguage);
          }
          await this.saveUserData(this.user);
          this.refreshPublicUser();
          await this.verifyEmailSubscribed();
          await this.verifyUserJoinedEmailGroups();
          UserService.userLoaded.next(true);
        },
        async () => {
          this.log.debug('Can no longer access user data because the user is signed out');
          if (this.auth$) {
            this.auth$.unsubscribe();
          }
          await this.initNewUser();
          this.init();
        }
      );
  }

  public resetUser() {
    this.user = new UserBaseModel();
    User.reset();
  }

  public async saveAuthData(user: FirebaseUser, additional?: firebase.auth.AdditionalUserInfo) {
    User.creationTime =
      user.metadata && user.metadata.creationTime ? new Date(user.metadata.creationTime).getTime() : 0;
    User.displayName = user.displayName;
    User.email.verified = user.emailVerified;
    User.phoneNumber = user.phoneNumber;
    User.ref = user;
    User.uid = user.uid;
    User.email.address = user.email;
    User.photoURL = user.photoURL;
    for (const provider of user.providerData) {
      User.provider[LoginProviderName[provider.providerId].toLowerCase()] = true;
    }
    User.lastSeen = await this.getLastSeen();
    const token = await user.getIdToken();
    User.idToken = token;
    if (additional) {
      const type = LoginProviderName[additional.providerId];
      if (additional.isNewUser) {
        this.trackSignup(type);
      }
      this.socialService.processProfile(type, additional.profile);
    }
    if (User.displayName && User.photoURL && User.email.address && user.providerData.length === 1) {
      const provider = user.providerData[0];
      const loginType = LoginProviderName[provider.providerId];
      if (loginType !== LoginProvider.Email && loginType !== LoginProvider.Phone) {
        this.federatedCredentialRetry(User.displayName, User.email.address, User.photoURL, loginType);
      }
    }
  }

  @Frequency('FederatedCredentialRetry', Time.Week)
  private federatedCredentialRetry(displayName: string, email: string, photoURL: string, provider: LoginProvider) {
    UserService.federatedCredential.next({
      displayName,
      email,
      photoURL,
      provider
    });
  }

  private async getLastSeen() {
    const stored = await this.storage.get('LastSeen');
    if (DateService.lastSeen > stored) {
      await this.storage.set('LastSeen', DateService.lastSeen);
      return DateService.lastSeen;
    } else {
      return stored;
    }
  }

  private async initNewUser() {
    this.resetUser();
    this.saveDeviceData();
    this.saveLocationData();
    User.topics = await this.notifications.deviceTopics();
    UserService.userLoaded.next(false);
  }

  private async initUser() {
    try {
      await this.verifyEmailSubscribed();
      User.tracking.initialized = true;
    } catch (e) {
      this.log.debug('Failed to subscribe e-mail address with MailChimp', e);
    }
  }

  private async verifyEmailSubscribed() {
    if (!User.email.subscribed) {
      const postData = {
        email: User.email.address,
        mergeFields: Object.assign({}, User.mergeFields)
      };
      const subscribeStatus = await this.email.subscribe(postData);
      User.email.subscribed = subscribeStatus === AppStatusCode.Success;
      await this.verifyUserJoinedEmailGroups();
    }
  }

  private async verifyUserJoinedEmailGroups() {
    let beenAwhile = true;
    if (typeof User.tracking.failedInitialEmailGroups === 'number') {
      const difference = new Date().getTime() - User.tracking.failedInitialEmailGroups;
      beenAwhile = difference > Time.Hour * 3;
    }
    if (User.email.subscribed && beenAwhile) {
      try {
        const groups = ['following', 'preferences', 'trending'];
        const promises = [];
        const keys = [];
        for (const group of groups) {
          if (typeof User.email[group] !== 'boolean') {
            promises.push(this.email.joinGroup(group));
            keys.push(group);
          }
        }
        const responses = await Promise.all(promises);
        for (const [index, reponse] of responses.entries()) {
          User.email[keys[index]] = reponse === NotificationStatus.Subscribed;
        }
      } catch (e) {
        this.log.error('Failed to join initial e-mail groups', e);
        User.tracking.failedInitialEmailGroups = new Date().getTime();
      }
    }
  }

  public togglePreference(preference: string, title: string) {
    const key = User.uid ? 'preferences' : 'topics';
    const status = User[key][preference];
    let newStatus = NotificationStatus.Subscribe;
    if (status === NotificationStatus.Subscribed || status === NotificationStatus.Subscribe) {
      newStatus = NotificationStatus.Unsubscribe;
    }
    User.preferences[preference] = newStatus;
    User.topics[preference] = newStatus;
  }

  private async processFailedTopics(topics: any) {
    try {
      const subscribes = [];
      const unsubscribes = [];
      for (const topic of Object.keys(topics)) {
        const status: NotificationStatus = topics[topic];
        switch (status) {
          case NotificationStatus.SubscribeFailed:
            subscribes.push(topic);
            break;
          case NotificationStatus.UnsubscribeFailed:
            unsubscribes.push(topic);
            break;
        }
      }
      if (subscribes.length) {
        this.log.debug('Processing failed subscribes:', subscribes);
      }
      if (unsubscribes.length) {
        this.log.debug('Processing failed unsubscribes:', unsubscribes);
      }
      await this.processTopicArray(subscribes, unsubscribes);
    } catch (e) {
      this.log.error('Failed to processFailedTopics()', e);
    }
  }

  private async processPreferences(preferences: any) {
    UserService.finishedUpdatingPreferences.next(false);
    try {
      for (const preference of Object.keys(preferences)) {
        const status: NotificationStatus = preferences[preference];
        switch (status) {
          case NotificationStatus.Subscribe:
          case NotificationStatus.SubscribeFailed:
            User.preferences[preference] = await this.email.joinGroup(preference);
            break;
          case NotificationStatus.Unsubscribe:
          case NotificationStatus.UnsubscribeFailed:
            User.preferences[preference] = await this.email.leaveGroup(preference);
            break;
        }
      }
    } catch (e) {
      this.log.error('Failed to processPreferences()', e);
    }
    UserService.finishedUpdatingPreferences.next(true);
  }

  private async processTopicArray(subscribes: string[], unsubscribes: string[]) {
    try {
      const promises = [];
      if (subscribes.length) {
        promises.push(this.notifications.subscribe(subscribes));
      }
      if (unsubscribes.length) {
        promises.push(this.notifications.unsubscribe(unsubscribes));
      }
      if (promises.length) {
        const responses = await Promise.all(promises);
        for (const response of responses) {
          for (const entry of response) {
            User.topics[entry.topic] = entry.status;
          }
        }
      }
    } catch (e) {
      this.log.error('Failed to acquire responses from group subscribe() and unsubscribe()', e);
    }
  }

  private async processTagsFromTopics(topics: any) {
    try {
      for (const topic of Object.keys(topics)) {
        const status: NotificationStatus = topics[topic];
        switch (status) {
          case NotificationStatus.Subscribe:
          case NotificationStatus.Subscribed:
            if (
              EmailTags.includes(topic) &&
              User.tracking.initialized &&
              User.tags[topic] !== NotificationStatus.Subscribed
            ) {
              User.tags[topic] = await this.email.addTag(topic);
            }
            break;
          case NotificationStatus.Unsubscribe:
          case NotificationStatus.Unsubscribed:
            if (
              EmailTags.includes(topic) &&
              User.tracking.initialized &&
              User.tags[topic] !== NotificationStatus.Unsubscribed
            ) {
              User.tags[topic] = await this.email.removeTag(topic);
            }
            break;
        }
      }
    } catch (e) {
      this.log.error('Failed to processTagsFromTopics()', e);
    }
  }

  private async processTopics(topics: any) {
    try {
      UserService.finishedUpdatingTopics.next(false);
      const subscribes = [];
      const unsubscribes = [];
      await this.processTagsFromTopics(topics);
      for (const topic of Object.keys(topics)) {
        const status: NotificationStatus = topics[topic];
        switch (status) {
          case NotificationStatus.Subscribe:
          case NotificationStatus.Subscribed:
            subscribes.push(topic);
            break;
          case NotificationStatus.Unsubscribe:
          case NotificationStatus.Unsubscribed:
            unsubscribes.push(topic);
            break;
        }
      }
      await this.processTopicArray(subscribes, unsubscribes);
    } catch (e) {
      this.log.error('Failed to processTopics()', e);
    }
    UserService.finishedUpdatingTopics.next(true);
  }

  // TODO Make it so only one component shows at a time with a decorator/rxjs
  private async requestPushPermission() {
    const permissionGranted = await this.push.permissionGranted();
    if (!permissionGranted) {
      const yes: AlertDataButton = {
        text: 'YeahSure',
        callback: () => {
          PushService.requestPermission.next();
        }
      };
      const no: AlertDataButton = {
        text: 'NoThanks',
        callback: () => {},
        role: 'cancel'
      };
      const alert: AlertData = {
        title: 'PushNotifications.RequestPermissionAlertTitle',
        message: 'PushNotifications.RequestPermissionAlertMessage',
        buttons: [yes, no]
      };
      await this.components.alert(alert);
      User.tracking.requestPermission = new Date().getTime();
    }
  }

  private async saveDeviceData() {
    try {
      const deviceData = await Util.getDeviceData();
      if (deviceData.appVersion) {
        User.device.appVersion = deviceData.appVersion;
      }
      if (deviceData.manufacturer) {
        User.device.manufacturer = deviceData.manufacturer;
      }
      if (deviceData.model) {
        User.device.model = deviceData.model;
      }
      if (deviceData.osVersion) {
        User.device.osVersion = deviceData.osVersion;
      }
      if (deviceData.platform) {
        User.device.platform = deviceData.platform;
      }
    } catch (e) {
      this.log.error('Failed to retrieve device data', e);
    }
  }

  private async saveLocationData() {
    try {
      const locationData: IPInfo = await this.dataService.locationDetails();
      User.location.city = locationData.city;
      User.location.coordinates = locationData.loc;
      User.location.country = locationData.country;
      User.location.ip = locationData.ip;
      User.location.provider = locationData.org;
    } catch (e) {
      this.log.error('Failed to retrieve location data', e);
    }
  }

  private async saveUserData(user: UserBaseModel) {
    const base = new UserBaseModel();
    const keys = Object.keys(base).filter(x => typeof base[x] === 'object');
    for (const key of keys) {
      if (user[key]) {
        for (const subKey of Object.keys(user[key])) {
          if (key === 'favorites' || key === 'followers' || key === 'following') {
            if (User[key][subKey] && user[key][subKey].status !== User[key][subKey].status) {
              user[key][subKey] = User[key][subKey];
            }
          }
          User[key][subKey] = user[key][subKey];
        }
        for (const subKey of Object.keys(base[key])) {
          if (typeof User[key][subKey] === 'undefined') {
            this.log.error('User[' + key + '][' + subKey + '] is undefined!');
            User[key][subKey] = user[key][subKey];
          }
        }
      }
    }
    if (!User.tracking.initialized) {
      this.log.debug('Initializing user');
      await this.initUser();
    }
    User.tracking.favorites = Object.keys(User.favorites).filter(val => User.favorites[val].status).length;
    User.tracking.followers = Object.keys(User.followers).filter(val => User.followers[val].status).length;
    User.tracking.following = Object.keys(User.following).filter(val => User.following[val].status).length;
    User.preferredLanguage = user.preferredLanguage ? user.preferredLanguage : this.translate.currentLang;
    if (user.username) {
      User.username = user.username;
    } else {
      await this.assignRandomUsername();
    }
    User.lastSeen = await this.getLastSeen();
  }

  @Memoize()
  private assignRandomUsername() {
    this.zone.runOutsideAngular(async () => {
      try {
        await this.http.get(environment.endpoint.user.getUniqueUsername).toPromise();
      } catch (e) {
        this.log.error('Failed to acquire unique username', e);
      }
    });
  }

  @Memoize()
  private refreshPublicUser() {
    this.zone.runOutsideAngular(() => {
      OfflineService.userOnline$.subscribe(async () => {
        await this.db
          .collection('users-public')
          .doc(User.uid)
          .set(Object.assign(PublicUser.currentUser, {}), { merge: true });
      });
    });
  }

  // TODO: Make it so lastSeen differences in different tabs doesnt trigger reupload
  // TODO: Add appVersion to user data docs
  private trackSignup(provider: LoginProvider) {
    this.log.debug('Tracking sign up information');
    try {
      this.track.signUp(<any>provider);
      User.tracking.signupProvider = provider;
    } catch (e) {
      this.log.error('Failed to track sign up', e);
    }
  }

  private async updateUser() {
    UserService.userFinishedUpdating.next(false);
    try {
      const diff = Util.diffObjects(User, this.user);
      const base = new UserBaseModel();
      const allowed = Object.keys(base);
      const filtered: any = Object.keys(diff)
        .filter(key => allowed.includes(key))
        .reduce((obj, key) => {
          obj[key] = diff[key];
          return obj;
        }, {});
      if (Object.keys(filtered).length) {
        if (User.uid) {
          this.log.debug('User data being updated:', filtered);
          const promises = [];
          const publicUpdates: any = {};
          const publicUserBase = new PublicUserModel();
          if (filtered.tracking && Object.keys(filtered.tracking).length) {
            for (const key of Object.keys(publicUserBase.tracking)) {
              if (typeof filtered.tracking[key] === 'number') {
                if (!publicUpdates.tracking) {
                  publicUpdates.tracking = {};
                }
                publicUpdates.tracking[key] = filtered.tracking[key];
              }
            }
          }
          const filteredPublicUserBase = Object.keys(publicUserBase).filter(x => x !== 'tracking');
          for (const key of filteredPublicUserBase) {
            if (filtered[key]) {
              publicUpdates[key] = filtered[key];
            }
          }
          if (filtered.features && typeof filtered.features.publicHistory === 'boolean') {
            publicUpdates.publicHistory = filtered.features.publicHistory;
          }
          if (
            filtered.displayName ||
            filtered.phoneNumber ||
            filtered.photoURL ||
            filtered.preferredLanguage ||
            filtered.uid ||
            filtered.username
          ) {
            this.log.debug('Updating merge fields on MailChimp');
            promises.push(this.email.updateMergeFields());
          }
          promises.push(
            this.db
              .collection('users')
              .doc(User.uid)
              .set(filtered, { merge: true })
          );
          if (Object.keys(publicUpdates).length) {
            this.log.debug('Public updates:', publicUpdates);
            promises.push(
              this.db
                .collection('users-public')
                .doc(User.uid)
                .set(publicUpdates, { merge: true })
            );
          }
          if (this.document.hasFocus && OfflineService.online) {
            await Promise.all(promises);
          }
        }
      }
    } catch (e) {
      this.log.error('Failed to update user with UID ' + User.uid, e);
    }
    UserService.userFinishedUpdating.next(true);
    return;
  }

  private offlineSync() {
    UserService.userFinishedUpdating.subscribe(finished => {
      OfflineService.userFinishedUpdating.next(finished);
    });
    UserService.userLoaded.subscribe(loaded => {
      OfflineService.userLoaded.next(loaded);
    });
  }

  private watchUser() {
    const userFinishedUpdating$ = UserService.userFinishedUpdating.pipe(
      filter(finished => !!finished),
      take(1)
    );
    const finishedUpdatingPreferences$ = UserService.finishedUpdatingPreferences.pipe(
      filter(finished => !!finished),
      take(1)
    );
    const finishedUpdatingTopics$ = UserService.finishedUpdatingTopics.pipe(
      filter(finished => !!finished),
      take(1)
    );
    const tokenSaved$ = this.notifications.tokenSaved$.pipe(
      filter(token => !!token),
      take(1)
    );
    User.$.pipe(
      flatMap(() => this.userLoaded$),
      flatMap(() => userFinishedUpdating$),
      debounceTime(100)
    ).subscribe(() => {
      this.updateUser();
    });
    User.topics$
      .pipe(
        flatMap(() => finishedUpdatingTopics$),
        flatMap(() => tokenSaved$),
        debounceTime(100)
      )
      .subscribe(async () => {
        await this.processTopics(User.topics);
        await this.processTagsFromTopics(User.topics);
      });
    User.preferences$
      .pipe(
        flatMap(() => finishedUpdatingPreferences$),
        debounceTime(100)
      )
      .subscribe(async () => {
        await this.processPreferences(User.preferences);
      });
  }
}
