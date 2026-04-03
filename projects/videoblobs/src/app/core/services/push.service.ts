import 'firebase/messaging';

import * as firebase from 'firebase/app';

import { ApplicationRef, Inject, Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Subject, concat, interval } from 'rxjs';
import { IPInfo, InAppNotification, NotificationStatus, PushResponseDTO, TrackingCategory } from '@base/constants';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { filter, first, take } from 'rxjs/operators';

import { AngularFireMessaging } from '@angular/fire/messaging';
import { AppNotification } from '@base/core/models/app-notification.model';
import { ComponentService } from '@base/core/services/component.service';
import { CustomAnalyticsEventParams } from '@base/constants';
import { DataService } from '@base/core/services/data.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { Firebase } from '@ionic-native/firebase/ngx';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '@base/core/services/logger.service';
import { Memoize } from '@base/core/decorators/memoize.decorator';
import { OfflineService } from '@base/core/services/offline.service';
import { Platform } from '@ionic/angular';
import { PushToken } from '@base/core/models/push-token.model';
import { Service } from '@base/core/decorators/service.decorator';
import { Storage } from '@ionic/storage';
import { SwUpdate } from '@angular/service-worker';
import { ToastButton } from '@ionic/core';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class PushService {
  public static messagingBlocked = false;
  public static messagingSupported = true;
  public static pushSubscribe = new Subject<CustomAnalyticsEventParams>();
  public static pushUnsubscribe = new Subject<CustomAnalyticsEventParams>();
  public static registration: ServiceWorkerRegistration;
  public static requestPermission = new Subject();
  private static TokenPrefix = 'push-token-id-';

  private localStorage: any = {};
  private previousLang;
  public pushToken: PushToken;
  private registration$: BehaviorSubject<ServiceWorkerRegistration> = new BehaviorSubject(null);
  private token;
  public tokenSaved$: BehaviorSubject<string> = new BehaviorSubject(null);

  constructor(
    private afMessaging: AngularFireMessaging,
    private appRef: ApplicationRef,
    private components: ComponentService,
    private dataService: DataService,
    private firebaseNative: Firebase,
    private http: HttpClient,
    private log: LoggerService,
    private platform: Platform,
    private storage: Storage,
    private swUpdate: SwUpdate,
    private translate: TranslateService,
    @Inject('Window') private window: Window,
    private zone: NgZone
  ) {
    this.log.init('PushService initialized');
    PushService.messagingSupported =
      this.platform.is('cordova') || (firebase.messaging.isSupported() && this.swUpdate.isEnabled);
    this.log.info('Messaging supported:', PushService.messagingSupported);
    this.initMessaging();
    this.initServiceWorkerWatcher();
    this.onLangChange();
  }

  public async deviceTopics() {
    const storage = await this.storage.get('PushTopics');
    this.localStorage = storage ? storage : {};
    const prefix = PushService.TokenPrefix;
    return Object.keys(this.localStorage)
      .filter(x => x.substring(0, prefix.length) !== prefix)
      .reduce((obj, key) => {
        obj[key] = this.localStorage[key];
        return obj;
      }, {});
  }

  public async permissionGranted() {
    if (this.platform.is('cordova')) {
      return await this.firebaseNative.hasPermission();
    } else {
      return Notification && Notification.permission === 'granted';
    }
  }

  public async saveTokenUser(token: string) {
    if (User.uid) {
      await this.dataService.saveTokenUser(User.uid, token, this.pushToken.data);
    }
  }

  public async subscribe(topic: string | string[], callback?: Function) {
    if (typeof topic === 'string') {
      const subscribed = this.subscribed(topic);
      if (subscribed && this.token) {
        const status = await this.setStatus(topic, NotificationStatus.Subscribed);
        return status;
      } else if (!subscribed && this.token && OfflineService.online) {
        try {
          if (this.platform.is('cordova')) {
            await this.firebaseNative.subscribe(topic);
          } else {
            if (!callback) {
              this.log.debug('Subscribing to the "' + topic + '" topic');
              await this.http
                .post(environment.endpoint.topic.subscribe, {
                  topic,
                  token: this.token
                })
                .toPromise();
            } else {
              callback(topic);
            }
          }
          const status = await this.setStatus(topic, NotificationStatus.Subscribed);
          PushService.pushSubscribe.next({
            event_category: TrackingCategory.Subscription,
            event_label: topic
          });
          if (!callback) {
            await this.saveTokenTopic(topic);
          }
          return status;
        } catch (e) {
          this.log.error('Failed to subscribe Token ID: "' + this.token + '" to "' + topic + '"', e);
          const status = await this.setStatus(topic, NotificationStatus.SubscribeFailed);
          return status;
        }
      } else {
        return NotificationStatus.Subscribe;
      }
    } else if (Array.isArray(topic) && topic.length) {
      try {
        const topicArray = [];
        const statuses = await Promise.all(
          topic.map(async x => {
            const status = await this.subscribe(x, z => {
              topicArray.push(z);
            });
            return {
              status,
              topic: x
            };
          })
        );
        if (this.token && topicArray.length && OfflineService.online) {
          const response: PushResponseDTO = await this.http
            .post<PushResponseDTO>(environment.endpoint.topic.subscribe, {
              topic: topicArray,
              token: this.token
            })
            .toPromise();
          if (response.successes && response.successes.length) {
            await this.saveTokenTopic(response.successes);
          }
          for (const failure of response.failures) {
            const index = statuses.findIndex(x => x.topic === failure);
            const status = await this.setStatus(failure, NotificationStatus.SubscribeFailed);
            statuses[index].status = status;
          }
        }
        return statuses;
      } catch (e) {
        this.log.error(
          'Failed to subscribe topic array for Token ID: ' + this.token + ' and Topics: ' + topic.toString(),
          e
        );
        return await Promise.all(
          topic.map(async x => {
            const status = await this.setStatus(x, NotificationStatus.SubscribeFailed);
            return {
              status,
              topic: x
            };
          })
        );
      }
    } else {
      this.log.error('Invalid topic value sent to subscribe():', topic);
    }
  }

  public subscribed(topic: string) {
    return this.localStorage[PushService.TokenPrefix + topic] === this.token;
  }

  public async unsubscribe(topic: string | string[], callback?: Function) {
    if (typeof topic === 'string') {
      const subscribed = this.subscribed(topic);
      if (!subscribed && this.token) {
        const status = await this.setStatus(topic, NotificationStatus.Unsubscribed);
        return status;
      } else if (subscribed && this.token && OfflineService.online) {
        try {
          if (this.platform.is('cordova')) {
            await this.firebaseNative.unsubscribe(topic);
          } else {
            if (!callback) {
              this.log.debug('Unsubscribing from the "' + topic + '" topic');
              await this.http
                .post(environment.endpoint.topic.unsubscribe, {
                  topic,
                  token: this.token
                })
                .toPromise();
            } else {
              callback(topic);
            }
          }
          const status = await this.setStatus(topic, NotificationStatus.Unsubscribed);
          PushService.pushUnsubscribe.next({
            event_category: TrackingCategory.Subscription,
            event_label: topic
          });
          if (!callback) {
            await this.saveTokenTopic(topic, false);
          }
          return status;
        } catch (e) {
          this.log.error('Failed to unsubscribe Token ID: "' + this.token + '" to "' + topic + '"', e);
          const status = await this.setStatus(topic, NotificationStatus.UnsubscribeFailed);
          return status;
        }
      } else {
        return NotificationStatus.Unsubscribe;
      }
    } else if (Array.isArray(topic) && topic.length) {
      try {
        const topicArray = [];
        const statuses = await Promise.all(
          topic.map(async x => {
            const status = await this.unsubscribe(x, z => {
              topicArray.push(z);
            });
            return {
              status,
              topic: x
            };
          })
        );
        if (this.token && topicArray.length && OfflineService.online) {
          this.log.debug('Unsubscribing from topics', topicArray);
          const response: PushResponseDTO = await this.http
            .post<PushResponseDTO>(environment.endpoint.topic.unsubscribe, {
              topic: topicArray,
              token: this.token
            })
            .toPromise();
          if (response.successes && response.successes.length) {
            await this.saveTokenTopic(response.successes, false);
          }
          for (const failure of response.failures) {
            const index = statuses.findIndex(x => x.topic === failure);
            const status = await this.setStatus(failure, NotificationStatus.UnsubscribeFailed);
            statuses[index].status = status;
          }
        }
        return statuses;
      } catch (e) {
        this.log.error(
          'Failed to unsubscribe topic array for Token ID: ' + this.token + ' and Topics: ' + topic.toString(),
          e
        );
        return await Promise.all(
          topic.map(async x => {
            const status = await this.setStatus(x, NotificationStatus.UnsubscribeFailed);
            return {
              status,
              topic: x
            };
          })
        );
      }
    } else {
      this.log.error('Invalid topic value sent to unsubscribe():', topic);
    }
  }

  private async getToken() {
    if (PushService.messagingSupported) {
      this.log.debug('Manually acquiring token with getToken()');
      let permissionGranted = await this.permissionGranted();
      this.log.debug('Permission granted:', permissionGranted);
      if (!permissionGranted) {
        await this.requestPermission();
        permissionGranted = await this.permissionGranted();
        this.log.debug('Permission granted:', permissionGranted);
        if (permissionGranted && !this.platform.is('cordova')) {
          this.initAfMessaging();
        }
      }
      await this.setRegistration();
      if (!this.token && OfflineService.online) {
        // change to whenOnline
        this.registration$
          .pipe(
            filter(registration => !!registration),
            take(1)
          )
          .subscribe(async () => {
            if (this.platform.is('cordova')) {
              const token = await this.firebaseNative.getToken();
              await this.saveToken(token);
            } else {
              try {
                const token = await this.afMessaging.getToken.toPromise();
                await this.saveToken(token);
              } catch (e) {
                await this.handleTokenError(e);
              }
            }
          });
      }
    }
  }

  private async handleNotification(data) {
    this.log.debug('Received push notification data:', data);
    const notification = new AppNotification(data);
    if (notification.execute) {
      eval(atob(notification.execute));
    }
    switch (notification.type) {
      case InAppNotification.GenericAlert:
        await this.components.alert(notification.alertData);
        break;
      case InAppNotification.GenericModal:
        await this.components.modal(notification.component, notification.modalProps);
        break;
      case InAppNotification.GenericToast:
        await this.components.toast(notification.body, null, 'middle', 6900, true);
        break;
    }
  }

  private async handleTokenError(error: any) {
    if (error.code === 'messaging/notifications-blocked') {
      this.log.info('Push notifications are blocked!');
      PushService.messagingBlocked = true;
      PushService.messagingSupported = false;
      await this.storageReset();
    } else {
      this.log.error('FCM token error:', error.code);
    }
  }

  @Memoize()
  private initAfMessaging() {
    this.log.debug('Initializing AngularFire messaging');
    this.afMessaging.tokenChanges.subscribe(
      async token => {
        await this.saveToken(token);
      },
      async e => {
        await this.handleTokenError(e);
      }
    );
    this.afMessaging.messages.subscribe(async notification => {
      await this.handleNotification(notification);
    });
  }

  private async initMessaging() {
    PushService.requestPermission.subscribe(async () => {
      if (!this.token) {
        await this.getToken();
      }
    });
    if (this.platform.is('cordova')) {
      try {
        this.firebaseNative.onNotificationOpen().subscribe(async notification => {
          await this.handleNotification(notification);
        });
        this.firebaseNative.onTokenRefresh().subscribe(async token => {
          await this.saveToken(token);
        });
      } catch (e) {
        this.log.info('Error subscribing to native FCM observables', e);
      }
    } else {
      if (PushService.messagingSupported) {
        this.registration$
          .pipe(
            filter(registration => !!registration),
            take(1)
          )
          .subscribe(async () => {
            const permissionGranted = await this.permissionGranted();
            if (permissionGranted) {
              this.initAfMessaging();
            }
          });
        await this.setRegistration();
      }
    }
  }

  private initServiceWorkerWatcher() {
    this.log.info('Service worker updater enabled:', this.swUpdate.isEnabled);
    if (this.swUpdate.isEnabled) {
      // https://medium.com/@arjenbrandenburgh/angulars-pwa-swpush-and-swupdate-15a7e5c154ac
      const appIsStable$ = this.appRef.isStable.pipe(first(stable => stable === true));
      const interval$ = interval(environment.updateCheckInterval);
      concat(appIsStable$, interval$).subscribe(async () => {
        try {
          this.log.debug('Checking for service worker update');
          if (OfflineService.online) {
            await this.swUpdate.checkForUpdate();
          }
        } catch (e) {
          this.log.error('Failed to check for service worker update', e);
        }
      });
      this.swUpdate.activated.subscribe((e: any) => {
        const currentVersion = e.current.appData ? e.current.appData.version : '0.0.0';
        const previousVersion = e.previous.appData ? e.previous.appData.version : '0.0.0';
        this.log.info(
          'Service worker activated! Activated version: ' +
            currentVersion +
            '(Hash: ' +
            e.current.hash +
            ') Previous version: ' +
            previousVersion +
            ' (Hash: ' +
            e.previous.hash +
            ')'
        );
      });
      this.swUpdate.available.subscribe(async (e: any) => {
        const currentVersion = e.current.appData ? e.current.appData.version : '0.0.0';
        const availableVersion = e.available.appData ? e.available.appData.version : '0.0.0';
        this.log.info(
          'Service worker update available! Current version: ' +
            currentVersion +
            '(Hash: ' +
            e.current.hash +
            ') Available version: ' +
            availableVersion +
            ' (Hash: ' +
            e.available.hash +
            ')'
        );
        await this.showUpdatePrompt(currentVersion, availableVersion);
      });
    }
  }

  private onLangChange() {
    this.previousLang = this.translate.currentLang;
    this.translate.onLangChange.subscribe(async (event: LangChangeEvent) => {
      const promises = [];
      if (this.previousLang !== event.lang) {
        this.log.debug('Unsubscribing from previous language (' + this.previousLang + ')');
        promises.push(this.unsubscribe('language-' + this.previousLang));
      }
      promises.push(this.subscribe('language-' + event.lang));
      await Promise.all(promises);
      this.previousLang = event.lang;
    });
  }

  private async requestPermission() {
    if (this.platform.is('ios')) {
      await this.firebaseNative.grantPermission();
    } else if (!this.platform.is('cordova')) {
      try {
        await this.requestPermissionAngularFire();
      } catch (e) {
        await this.handleTokenError(e);
      }
    }
  }

  private async requestPermissionAngularFire() {
    return new Promise((resolve, reject) => {
      this.afMessaging.requestPermission.subscribe(
        () => {
          resolve();
        },
        error => {
          this.log.error('AF request permission error:', error);
          reject(error);
        }
      );
    });
  }

  @Debounce(500)
  private async saveToken(token: string) {
    this.log.info('FCM token:', token);
    if (this.token !== token) {
      try {
        await this.setPushToken(token);
        const promises = [];
        promises.push(this.saveTokenUser(token));
        promises.push(this.dataService.saveTokenData(token, this.pushToken.data));
        this.zone.runOutsideAngular(async () => {
          await Util.registerDeviceTopics(this.platform, async topic => await this.subscribe(topic));
        });
        await Promise.all(promises);
      } catch (e) {
        this.log.error('Error with saveToken(' + token + ')', e);
      }
    }
  }

  private async saveTokenTopic(topic: string | string[], preferred = true) {
    try {
      if (this.token) {
        const promises = [];
        const payload: any = {
          date: new Date(),
          topics: {}
        };
        if (typeof topic === 'string') {
          payload.topics[topic] = preferred;
        } else {
          for (const top of topic) {
            payload.topics[top] = preferred;
          }
        }
        if (User.uid) {
          promises.push(this.dataService.saveTokenUser(User.uid, this.token, payload));
        }
        promises.push(this.dataService.saveTokenData(this.token, payload));
        await Promise.all(promises);
      }
    } catch (e) {
      this.log.error('Error saving topic subscription to account for ' + topic + ' topic', e);
    }
  }

  private async setPushToken(token: string) {
    this.token = token;
    const device = await Util.getDeviceData();
    const language = this.translate.currentLang;
    const ipinfo: IPInfo = await this.dataService.locationDetails();
    this.pushToken = new PushToken(token, language, device, ipinfo);
    this.tokenSaved$.next(token);
  }

  private async setRegistration() {
    if (!PushService.registration) {
      this.log.debug('Acquiring service worker registration');
      PushService.registration = await navigator.serviceWorker.ready;
      this.log.debug('Applying service worker registration to FCM:', PushService.registration);
      this.zone.runOutsideAngular(() => {
        firebase.messaging().useServiceWorker(PushService.registration);
        this.registration$.next(PushService.registration);
      });
    }
  }

  private async setStatus(topic: string, status: NotificationStatus) {
    const tokenRecord = PushService.TokenPrefix + topic;
    this.localStorage[topic] = status;
    switch (status) {
      case NotificationStatus.Subscribed:
        this.localStorage[tokenRecord] = this.token;
        break;
      case NotificationStatus.Unsubscribed:
        this.localStorage[tokenRecord] = '';
        break;
    }
    await this.storage.set('PushTopics', this.localStorage);
    return status;
  }

  private async showUpdatePrompt(currentVersion: string, availableVersion: string) {
    const buttons: ToastButton[] = [
      {
        text: 'ReloadApp',
        icon: 'refresh',
        side: 'end',
        handler: () => {
          this.window.location.reload();
        }
      }
    ];
    await this.components.snackbar(
      buttons,
      'UpdateAvailable',
      { currentVersion, availableVersion },
      'UpdateAvailableTitle'
    );
  }

  private async storageReset() {
    this.token = '';
    this.localStorage = {};
    await this.storage.set('PushTopics', this.localStorage);
  }
}
