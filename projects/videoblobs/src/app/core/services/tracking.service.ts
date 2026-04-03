import 'firebase/analytics';

import * as firebase from 'firebase/app';

import {
  BookmarkProvider,
  CustomAnalyticsEventParams,
  IPInfo,
  LoginProvider,
  NotificationStatus,
  PageEvents,
  ShareProvider,
  UserHistory,
  UserPlayDTO
} from '@base/constants';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import {
  TrackingCategory,
  TrackingEvent,
  TrackingPromotionCategory,
  TrackingPromotionName,
  TrackingScreenView,
  UserHistoryEvent
} from '@base/constants';

import { AngularFireAuth } from '@angular/fire/auth';
import { AngularFirestore } from '@angular/fire/firestore';
import { DataService } from '@base/core/services/data.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { Firebase } from '@ionic-native/firebase/ngx';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Platform } from '@ionic/angular';
import { PushService } from '@base/core/services/push.service';
import { Service } from '@base/core/decorators/service.decorator';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

// TODO check if send_to can be set

@Service()
@Injectable({
  providedIn: 'root'
})
export class TrackingService {
  private analytics;
  public auth$;
  public lang$;
  private type;
  private uid;

  constructor(
    private afAuth: AngularFireAuth,
    private dataService: DataService,
    private db: AngularFirestore,
    private firebaseNative: Firebase,
    private log: LoggerService,
    private platform: Platform,
    private translate: TranslateService
  ) {
    this.log.init('TrackingService initialized');
    this.init();
  }

  public async init() {
    if (this.platform.is('cordova')) {
      this.analytics = this.firebaseNative;
      this.analytics.setCurrentScreen = this.firebaseNative.setScreenName;
      if (this.platform.is('android')) {
        this.type = 'android';
      } else if (this.platform.is('ios')) {
        this.type = 'ios';
      }
    } else {
      this.analytics = firebase.analytics();
      this.analytics.setUserProperty = (property, value) => {
        const dto = {
          [property]: value
        };
        this.analytics.setUserProperties(dto);
      };
      this.type = 'web';
    }
    PushService.pushSubscribe.subscribe(details => {
      this.event(TrackingEvent.TopicSubscribe, details);
    });
    PushService.pushUnsubscribe.subscribe(details => {
      this.event(TrackingEvent.TopicUnsubscribe, details);
    });
    const device = await Util.getDeviceData();
    this.auth$ = this.afAuth.authState.subscribe(async user => {
      this.uid = user ? user.uid : null;
      if (user) {
        const uid = user.uid ? user.uid : device.uuid;
        this.analytics.setUserId(uid);
        this.analytics.setUserProperty('login_provider', ''); // TODO
        if (this.platform.is('cordova')) {
          this.firebaseNative.setCrashlyticsUserId(uid);
        }
      }
    });
    this.lang$ = this.translate.onLangChange.subscribe((event: LangChangeEvent) => {
      this.analytics.setUserProperty('App Language', event.lang);
    });
    const ipinfo: IPInfo = await this.dataService.locationDetails();
    this.analytics.setAnalyticsCollectionEnabled(true);
    this.analytics.setUserProperty('App Language', this.translate.currentLang);
    this.analytics.setUserProperty('App Device Version', device.appVersion);
    this.analytics.setUserProperty('App ID', environment.android.id);
    this.analytics.setUserProperty('App Name', environment.app.name);
    this.analytics.setUserProperty('App Installer ID', environment.android.installer);
    this.analytics.setUserProperty('City', ipinfo.city ? ipinfo.city : 'unavailable');
    this.analytics.setUserProperty('Coordinates', ipinfo.loc ? ipinfo.loc : 'unavailable');
    this.analytics.setUserProperty('Device UUID', device.uuid);
    this.analytics.setUserProperty('Hostname', ipinfo.hostname ? ipinfo.hostname : 'unavailable');
    this.analytics.setUserProperty('Internet Provider', ipinfo.org ? ipinfo.org : 'unavailable');
    this.analytics.setUserProperty('IP Address', ipinfo.ip ? ipinfo.ip : 'unavailable');
    this.analytics.setUserProperty('OS Version', device.osVersion);
    this.analytics.setUserProperty('Platform', device.platform);
    this.analytics.setUserProperty('Virtual', device.isVirtual);
  }

  public disable(type: 'android' | 'ios' | 'unified' | 'web') {
    this.analytics.setAnalyticsCollectionEnabled(false);
  }

  public error(description: string, fatal: boolean, history = false) {
    /*gtag('event', 'exception', {
      description: description,
      fatal: fatal,
      send_to: 'default_group'
    });*/
    if (this.platform.is('cordova')) {
      // TODO Add support for web
      this.analytics.logError(description);
    }
  }

  public async event(title: TrackingEvent, params: CustomAnalyticsEventParams, history = false) {
    this.analytics.logEvent(title, params);
    if (history) {
      await this.setUserHistory({
        type: UserHistoryEvent.Event,
        title: title,
        params: params
      });
    }
    if (title === TrackingEvent.FollowNetwork) {
      this.subscribe('follow-' + params.event_category.toLowerCase());
    } else if (title === TrackingEvent.Feedback) {
      this.subscribe('feedback-given');
    } else if (title === TrackingEvent.FacebookShareSuccess) {
      this.subscribe('share-facebook-success');
    } else if (title === TrackingEvent.FacebookShareFailure) {
      this.subscribe('share-facebook-failure');
    }
  }

  public async login(provider: LoginProvider, history = false) {
    await this.analytics.logEvent(TrackingEvent.Login, {
      method: provider
    });
    if (history) {
      // Makes it so that sign up is tracked before login on initial login
      await this.trackLoginHistory(provider);
    }
    await this.subscribe('login-' + provider.toLowerCase());
  }

  // Used for following a particular category
  public async joinGroup(groupTag: string, history = false) {
    this.analytics.logEvent(TrackingEvent.JoinGroup, {
      group_id: groupTag
    });
    if (history) {
      await this.setUserHistory({
        type: UserHistoryEvent.JoinGroup,
        group_id: groupTag
      });
    }
  }

  public timing(name: string, time: number, category: TrackingCategory, label?: string) {
    const event: any = {
      // TODO Integrate with Firebase
      name: name,
      value: time,
      event_category: category
    };
    if (label) {
      event.event_label = label;
    }
    this.analytics.logEvent(TrackingEvent.TimingComplete, event);
  }

  public async page(title: string) {
    // TODO type title
    this.log.event('Tracking page view:', title);
    /*const params = {
      groups: 'default_group', // TODO Add to setCurrentScreen
      page_title: title,
      page_location: window.location.href,
      page_path: window.location.pathname
    };*/
    this.analytics.setCurrentScreen(title);
    const event = PageEvents[title];
    if (event) {
      this.subscribe(event);
    }
  }

  public pageLeave(pageName) {
    this.log.event('Tracking page leave:', pageName);
  }

  @Debounce()
  public screenView(view: TrackingScreenView) {
    this.log.event('Tracking screen view: ' + view);
    this.analytics.setCurrentScreen(view);
  }

  public search(term: string) {
    this.analytics.logEvent(TrackingEvent.Search, {
      search_term: term
    });
  }

  public selectContent(contentType: string, itemId: string) {
    this.analytics.logEvent(TrackingEvent.SelectContent, {
      content_type: contentType,
      item_id: itemId
    });
  }

  public async share(contentType: string, itemId: string, provider: ShareProvider | BookmarkProvider, path: any) {
    this.analytics.logEvent(TrackingEvent.Share, {
      content_type: contentType,
      item_id: itemId,
      method: provider // TODO Investigate not listed here: https://support.google.com/firebase/answer/6317498?hl=en&ref_topic=6317484
    });
    if (path) {
      await this.setUserHistory({
        type: UserHistoryEvent.Share,
        provider: provider,
        path: path
      });
    }
    User.tracking.shares++;
    this.subscribe('share-' + provider.toLowerCase());
  }

  public async signUp(provider: LoginProvider) {
    this.analytics.logEvent(TrackingEvent.SignUp, {
      method: provider
    });
    if (history) {
      await this.setUserHistory({
        type: UserHistoryEvent.SignUp,
        provider: provider
      });
    }
  }

  public async viewItem(itemId: string, itemName: string, itemCategory: string, itemPath: string, history = false) {
    this.analytics.logEvent(TrackingEvent.ViewItem, {
      item_id: itemId, // TODO Add more parameters as allowed
      item_name: itemName,
      item_category: itemCategory,
      path: itemPath
    });
    if (history) {
      const payload = {
        type: UserHistoryEvent.ViewItem,
        item_id: itemId,
        item_name: itemName,
        item_category: itemCategory,
        path: itemPath
      };
      await Promise.all([this.setUserHistory(payload), this.setUserPlayHistory(payload)]);
    }
  }

  public viewItemList(category: string) {
    // TODO Type category
    this.analytics.logEvent(TrackingEvent.ViewItemList, {
      item_category: category
    });
  }

  public viewPromotion(promotionCategory: TrackingPromotionCategory, promotionName: TrackingPromotionName) {
    this.analytics.logEvent(TrackingEvent.ViewPromotion, {
      item_category: promotionCategory,
      item_name: promotionName
    });
  }

  public viewSearchResults(term: string, history = false) {
    this.analytics.logEvent(TrackingEvent.ViewSearchResults, {
      search_term: term
    });
    if (history) {
      this.setUserHistory({
        type: UserHistoryEvent.ViewSearchResults,
        term: term
      });
    }
  }

  @Offline(null, true)
  private async setUserHistory(data: UserHistory) {
    if (this.uid) {
      const payload: any = data;
      payload.time = new Date().getTime();
      await this.db
        .collection('users')
        .doc(this.uid)
        .collection('history')
        .doc(Util.getUniqueId())
        .set(payload);
    }
  }

  private async setUserPlayHistory(data: UserHistory) {
    if (this.uid) {
      const payload: UserPlayDTO = {
        category: data.item_category,
        media_id: data.item_id,
        name: data.item_name,
        path: data.path,
        time: new Date().getTime()
      };
      await this.db
        .collection('users')
        .doc(this.uid)
        .collection('plays')
        .doc(Util.getUniqueId())
        .set(payload);
    }
  }

  private subscribe(topic: string) {
    User.topics[topic] = NotificationStatus.Subscribe;
  }

  @Timeout(2424)
  private async trackLoginHistory(provider: string) {
    await this.setUserHistory({
      type: UserHistoryEvent.Login,
      provider: provider
    });
  }
}
