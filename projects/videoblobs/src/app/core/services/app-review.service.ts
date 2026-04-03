import { AlertData, AppReviewType } from '@base/constants';

import { ComponentService } from '@base/core/services/component.service';
import { Injectable } from '@angular/core';
import { LaunchReview } from '@ionic-native/launch-review/ngx';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Platform } from '@ionic/angular';
import { Service } from '@base/core/decorators/service.decorator';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

const appReviewOfflineMessage = 'Offline.AppReview';

@Service()
@Injectable({
  providedIn: 'root'
})
export class AppReviewService {
  constructor(
    private components: ComponentService,
    private launchReview: LaunchReview,
    private log: LoggerService,
    private platform: Platform,
    private translate: TranslateService,
    private util: Util
  ) {
    this.log.init('AppReviewService initialized');
  }

  public getRecommendedPrompt() {
    if (this.platform.is('cordova') && this.platform.is('android') && this.notRecently(User.tracking.androidReview)) {
      return AppReviewType.PlayStore;
    } else if (this.platform.is('cordova') && this.platform.is('ios') && this.notRecently(User.tracking.itunesReview)) {
      return AppReviewType.iTunes;
    } else if (User.provider.facebook && this.notRecently(User.tracking.facebookReview)) {
      return AppReviewType.Facebook;
    } else if (User.provider.google && this.notRecently(User.tracking.googleReview)) {
      return AppReviewType.Google;
    }
  }

  public async openReview(type: AppReviewType) {
    switch (type) {
      case AppReviewType.Facebook:
        this.facebookPageReview();
        break;
      case AppReviewType.Google:
        this.googleBusinessReview();
        break;
      case AppReviewType.iTunes:
        await this.itunesReview();
        break;
      case AppReviewType.PlayStore:
        await this.playStoreReview();
    }
  }

  public async prompt(type: AppReviewType, titleTranslateKey = 'AppReview.ThanksForReview') {
    const reviewOn = await this.translate.get('AppReview.ReviewOn', { type }).toPromise();
    const noThanks = await this.translate.get('AppReview.NoThanks').toPromise();
    const buttons = [
      {
        callback: () => {},
        role: 'cancel',
        text: noThanks
      },
      {
        callback: async () => {
          await this.openReview(type);
        },
        text: reviewOn
      }
    ];
    const message = await this.translate.get('AppReview.' + type).toPromise();
    const title = await this.translate.get(titleTranslateKey).toPromise();
    const alertData: AlertData = {
      buttons,
      message,
      title
    };
    await this.components.alert(alertData, true);
  }

  public async showRecommendedPrompt() {
    const recommendedPrompt = this.getRecommendedPrompt();
    await this.prompt(recommendedPrompt);
  }

  @Offline(appReviewOfflineMessage)
  private facebookPageReview() {
    this.util.goToPage(null, environment.facebook.reviewLink, '_blank');
    this.log.info('Opened Facebook Page review link');
    User.tracking.facebookReview = new Date().getTime();
  }

  @Offline(appReviewOfflineMessage)
  private googleBusinessReview() {
    this.util.goToPage(null, environment.google.reviewLink, '_blank');
    this.log.info('Opened Google Business review link');
    User.tracking.googleReview = new Date().getTime();
  }

  @Offline(appReviewOfflineMessage)
  private async itunesReview() {
    if (this.launchReview.isRatingSupported()) {
      try {
        const status: 'requested' | 'shown' | 'dismissed' | string = await this.launchReview.rating();
        this.log.info('Successfully displayed iOS in-app rating dialog with status:', status);
        User.tracking.itunesReview = new Date().getTime();
      } catch (e) {
        this.log.error('Failed to display iOS in-app review', e);
      }
    } else {
      try {
        await this.launchReview.launch();
        this.log.info('Successfully launched iOS iTunes store app for review');
        User.tracking.itunesReview = new Date().getTime();
      } catch (e) {
        this.log.error('Failed to launch iOS iTunes app for review', e);
      }
    }
  }

  @Offline(appReviewOfflineMessage)
  private async playStoreReview() {
    try {
      await this.launchReview.launch();
      this.log.info('Successfully launched Play Store app for review');
      User.tracking.androidReview = new Date().getTime();
    } catch (e) {
      this.log.error('Failed to launch Play Store app for review', e);
    }
  }

  // Makes sure request was not made in last 2 months
  private notRecently(time: number) {
    if (!time) {
      time = 0;
    }
    if (environment.production) {
      return new Date().getTime() - time > 60 * 1000 * 60 * 24 * 30 * 2;
    } else {
      return true;
    }
  }
}
