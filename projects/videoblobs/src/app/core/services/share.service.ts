import { Inject, Injectable, NgZone } from '@angular/core';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { Languages, ShareProvider, TrackingEvent, UTMParameters } from '@base/constants';
import { ShareData, ShareOptions } from '@base/core/models/share.model';
import { filter, take } from 'rxjs/operators';

import { AppAvailability } from '@ionic-native/app-availability/ngx';
import { BehaviorSubject } from 'rxjs';
import { ComponentService } from '@base/core/services/component.service';
import { Location } from '@angular/common';
import { LoggerService } from '@base/core/services/logger.service';
import { MetaService } from '@base/core/services/meta.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Platform } from '@ionic/angular';
import { Plugins } from '@capacitor/core';
import { Service } from '@base/core/decorators/service.decorator';
import { SharePopoverComponent } from '@base/shared/popovers/share-popover/share-popover.component';
import { SocialSharing } from '@ionic-native/social-sharing/ngx';
import { TrackingService } from '@base/core/services/tracking.service';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

const { Share } = Plugins;

export const shareOfflineMessage = 'Share.Disconnected';

declare let FB: any;
declare let navigator: any;

export interface DelayedShareOptions {
  dialogTitle?: string;
  itemId?: string;
  title: string;
  urlTitle: string;
}
// TODO Customize shorturl and add loading indicator for shortlink
@Service()
@Injectable({
  providedIn: 'root'
})
export class ShareService {
  public static facebookSdk;
  public static facebookSdk$ = new BehaviorSubject(null);
  public static loadFacebookSdk$ = ShareService.facebookSdk$.pipe(
    filter(loaded => !!loaded),
    take(1)
  );

  private facebookAuthResponse: facebook.AuthResponse;
  public facebookLoginStatus: facebook.LoginStatus;

  constructor(
    private appAvailability: AppAvailability,
    private components: ComponentService,
    private location: Location,
    private log: LoggerService,
    private meta: MetaService,
    private platform: Platform,
    private socialSharing: SocialSharing,
    private track: TrackingService,
    private translate: TranslateService,
    private util: Util,
    @Inject('Window') private window: Window,
    private zone: NgZone
  ) {
    this.log.init('ShareService initialized');
    this.initFacebookSdk();
  }

  private initFacebookSdk() {
    if (this.util.isBrowser) {
      this.zone.runOutsideAngular(() => {
        this.window['fbAsyncInit'] = function() {
          FB.init({
            appId: environment.facebook.id,
            status: true,
            version: environment.facebook.version
          });
          ShareService.facebookSdk = this.FB;
          ShareService.facebookSdk$.next(this.FB);
        };
      });
      this.loadFacebook(Languages[this.translate.currentLang].locale);
      this.translate.onLangChange.subscribe((event: LangChangeEvent) => {
        this.loadFacebook(Languages[event.lang].locale);
      });
      ShareService.loadFacebookSdk$.subscribe(sdk => {
        if (environment.production) {
          sdk.getLoginStatus(response => {
            this.facebookGetLoginStatus(response);
          });
        }
      });
    }
  }

  private facebookGetLoginStatus(response: facebook.StatusResponse) {
    this.log.info('Facebook login status:', response);
    this.facebookLoginStatus = response.status;
    this.facebookAuthResponse = response.authResponse;
  }

  @Offline('Share.FollowDisconnected')
  public followOn(
    event: MouseEvent,
    network: 'Facebook' | 'Instagram' | 'Pinterest' | 'Tumblr' | 'Twitter' | 'YouTube',
    label = 'title_bar_bookmark'
  ) {
    this.track.event(
      TrackingEvent.FollowNetwork,
      {
        event_category: network,
        event_label: label
      },
      true
    );
    this.util.goToPage(event, environment.networks[network], '_blank');
  }

  private linkedInSource() {
    if (this.platform.is('cordova')) {
      if (this.platform.is('android')) {
        return 'android';
      } else if (this.platform.is('ios')) {
        return 'ios';
      } else {
        return 'electron';
      }
    } else {
      return 'pwa';
    }
  }

  @Offline(null, true)
  private loadFacebook(locale: string) {
    this.zone.runOutsideAngular(() => {
      (function(d, s, id, lang) {
        let js;
        const fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) {
          return;
        }
        js = d.createElement(s);
        js.id = id;
        js.src = 'https://connect.facebook.net/' + lang + '/sdk.js';
        fjs.parentNode.insertBefore(js, fjs);
      })(document, 'script', 'facebook-jssdk', locale);
    });
  }

  private openFacebookPopup(options: ShareData) {
    FB.ui(
      {
        method: 'share',
        mobile_iframe: true,
        href: options.url ? options.url : options.canonical
      },
      response => {
        if (response && !response.error_code) {
          this.track.event(
            TrackingEvent.FacebookShareSuccess,
            {
              event_category: 'Facebook',
              event_label: options.path
            },
            true
          );
        } else {
          this.track.event(TrackingEvent.FacebookShareFailure, {
            event_category: 'Facebook',
            event_label: options.path
          });
        }
      }
    );
  }

  private openTwitterPopup(options: ShareData) {
    Util.openPopup(
      'https://twitter.com/intent/tweet?url=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&text=' +
        encodeURIComponent(options.text) +
        '&via=' +
        environment.twitter.user +
        '&hashtags=' +
        encodeURIComponent(options.tags) +
        '&lang=' +
        encodeURIComponent(this.translate.currentLang)
    );
  }

  public email(event: MouseEvent, options: ShareData) {
    // TODO track
    const body = '';
    this.util.goToPage(
      event,
      'mailto:?subject=' + encodeURIComponent(options.title) + '&body=' + encodeURIComponent(body)
    );
  }

  public async openShare(event: MouseEvent, options: ShareData) {
    if (this.platform.is('cordova') || navigator.share) {
      this.track.share(options.contentType, options.itemId, ShareProvider.Native, options.path);
      const share = await Share.share(options);
      this.log.debug('[TODO] Share result:', share);
    } else {
      await this.components.popover(event, SharePopoverComponent, 'popover-background-primary', {
        share: this,
        shareData: options
      });
    }
  }

  public async openShareDelayed(event: MouseEvent, delayedOptions: DelayedShareOptions) {
    if (this.platform.is('cordova') || navigator.share) {
      const options = await this.getDelayedShareOptions(delayedOptions, ShareProvider.Native);
      this.track.share(options.contentType, options.itemId, ShareProvider.Native, options.path);
      const share = await Share.share(options);
      this.log.debug('[TODO] Delayed share result:', share);
    } else {
      const dialogTitle = await this.translate.get('Share.ShareVia').toPromise();
      delayedOptions.dialogTitle = dialogTitle;
      await this.components.popover(event, SharePopoverComponent, 'popover-background-primary', {
        delayed: true,
        share: this,
        shareData: delayedOptions
      });
    }
  }

  @Offline(shareOfflineMessage)
  public async blogger(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Blogger);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Blogger, options.path);
    Util.openPopup(
      'https://www.blogger.com/blog-this.g?u=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&n=' +
        encodeURIComponent(options.title) +
        '&t=' +
        encodeURIComponent(options.text)
    );
  }

  @Offline(shareOfflineMessage)
  public async buffer(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Buffer);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Buffer, options.path);
    Util.openPopup(
      'https://buffer.com/add?text=' +
        encodeURIComponent(options.title) +
        '&url=' +
        encodeURIComponent(options.url ? options.url : options.canonical)
    );
  }

  @Offline(shareOfflineMessage)
  public async digg(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Digg);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Digg, options.path);
    Util.openPopup(
      'https://digg.com/submit?url=' + encodeURIComponent(options.url ? options.url : options.canonical)
    );
  }

  @Offline(shareOfflineMessage)
  public async facebook(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Facebook);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Facebook, options.path);
    if (this.platform.is('cordova')) {
      let app;
      if (this.platform.is('ios')) {
        app = 'fb://';
      } else if (this.platform.is('android')) {
        app = 'com.facebook.katana';
      }
      const available = await this.appAvailability.check(app);
      if (available) {
        const share = await this.socialSharing.shareViaFacebook(
          options.text,
          options.image,
          options.url ? options.url : options.canonical
        );
        this.log.debug('Share status for Facebook', share);
      } else {
        this.openFacebookPopup(options);
      }
    } else {
      this.openFacebookPopup(options);
    }
  }

  @Offline(shareOfflineMessage)
  public async linkedIn(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.LinkedIn);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.LinkedIn, options.path);
    Util.openPopup(
      'https://www.linkedin.com/shareArticle?mini=true&url=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&title=' +
        encodeURIComponent(options.title) +
        '&summary=' +
        encodeURIComponent(options.text) +
        '&source=' +
        encodeURIComponent(this.linkedInSource())
    );
  }

  @Offline(shareOfflineMessage)
  public async pinterest(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Pinterest);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Pinterest, options.path);
    Util.openPopup(
      'https://pinterest.com/pin/create/link/?url=' + encodeURIComponent(options.url ? options.url : options.canonical)
    );
  }

  @Offline(shareOfflineMessage)
  public async reddit(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Reddit);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Reddit, options.path);
    Util.openPopup(
      'https://reddit.com/submit?url=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&title=' +
        encodeURIComponent(options.title)
    );
  }

  @Offline(shareOfflineMessage)
  public async skype(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Skype);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Skype, options.path);
    Util.openPopup(
      'https://web.skype.com/share?url=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&text=' +
        encodeURIComponent(options.text)
    );
  }

  @Offline(shareOfflineMessage)
  public async telegram(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    // https://t.me/share/url?url={url}&text={title}
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Telegram);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Telegram, options.path);
    Util.openPopup(
      'https://t.me/share/url?url=' +
        encodeURIComponent(options.url ? options.url : options.canonical) +
        '&title=' +
        encodeURIComponent(options.title) +
        '&caption=' +
        encodeURIComponent(options.text) +
        '&tags=' +
        encodeURIComponent(options.tags)
    );
  }

  @Offline(shareOfflineMessage)
  public async tumblr(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Tumblr);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Tumblr, options.path);
    Util.openPopup(
      'https://www.tumblr.com/widgets/share/tool?canonicalUrl=' +
        encodeURIComponent(options.canonical) +
        '&title=' +
        encodeURIComponent(options.title) +
        '&caption=' +
        encodeURIComponent(options.text) +
        '&tags=' +
        encodeURIComponent(options.tags)
    );
  }

  @Offline(shareOfflineMessage)
  public async twitter(event: MouseEvent, options: ShareData | DelayedShareOptions | any, delayed = false) {
    if (delayed) {
      options = await this.getDelayedShareOptions(options, ShareProvider.Twitter);
    }
    this.track.share(options.contentType, options.itemId, ShareProvider.Twitter, options.path);
    if (this.platform.is('cordova')) {
      let app;
      if (this.platform.is('ios')) {
        app = 'twitter://';
      } else if (this.platform.is('android')) {
        app = 'com.twitter.android';
      }
      const available = await this.appAvailability.check(app);
      if (available) {
        const share = await this.socialSharing.shareViaTwitter(options.text, options.image, options.url);
        this.log.debug('Share status for Twitter', share);
      } else {
        this.openTwitterPopup(options);
      }
    } else {
      this.openTwitterPopup(options);
    }
  }

  private async getDelayedShareOptions(options: DelayedShareOptions, provider?: ShareProvider): Promise<ShareData> {
    const dialogTitle = await this.translate.get('Share.ShareVia').toPromise();
    const utmParameters: UTMParameters = {
      name: User.uid ? User.uid : 'unauthenticated',
      medium: 'delayed-share',
      source: provider ? provider : 'videoblobs'
    };
    const meta = await this.meta.getVideoMeta(options.urlTitle, utmParameters);
    const shareOptions: ShareOptions = {
      dialogTitle,
      canonical: meta.canonical,
      contentType: options.title,
      image: meta.image,
      itemId: options.itemId ? options.itemId : this.location.path() + ' share menu',
      path: meta.path,
      tags: meta.tags,
      title: meta.title,
      text: meta.shortdesc,
      url: meta.shorturl
    };
    return new ShareData(shareOptions);
  }
}
