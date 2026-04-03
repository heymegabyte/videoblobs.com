import { Component, Renderer2, ViewChild } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { Plugins } from '@capacitor/core';
import { Events, Platform } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { TranslateService } from '@ngx-translate/core';
import { LocalizeRouterService } from 'localize-router';
import { LocalStorage } from 'ngx-store';
import { skip } from 'rxjs/operators';

import { ActionSheetModel } from './models/action-sheet.model';
import { Categories } from './constants/categories.constant';
import { ComponentsService } from './services/components.service';
import { EmailQueueService } from './services/email/email-queue.service';
import { environment } from '../environments/environment';
import { FollowersModalComponent } from './components/followers-modal/followers-modal.component';
import { FollowingModalComponent } from './components/following-modal/following-modal.component';
import { LoggerService } from './services/logger.service';
import { LoginModalComponent } from './components/login-modal/login-modal.component';
import { NotificationService } from './services/notification.service';
import { PublicUser } from './services/user/public-user.service';
import { TrackingService } from './services/tracking.service';
import { UserService } from './services/user/user.service';
import { User } from './services/user/user.static';
import { UtilsService } from './services/utils.service';
import { VideoService } from './services/video.service';

const { Device } = Plugins;

declare let lottie;
declare let window;

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})
export class AppComponent {
  @ViewChild('miniPlayer') miniPlayer;
  public activeLink = {};
  public categories;
  public currentYear;
  public heartAnimationRunning = false;
  private heartAnimation;
  private preferredLanguage = 'en';
  private queryParams$;
  @LocalStorage('SavedLanguage') savedLanguage = 'en';

  constructor(
    private afAuth: AngularFireAuth,
    private components: ComponentsService,
    public emailQueue: EmailQueueService,
    private events: Events,
    private localize: LocalizeRouterService,
    private logger: LoggerService,
    private notifications: NotificationService,
    private platform: Platform,
    public publicUser: PublicUser,
    private renderer: Renderer2,
    private route: ActivatedRoute,
    private router: Router,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar,
    private tracking: TrackingService,
    private translate: TranslateService,
    public userService: UserService,
    private videoService: VideoService
  ) {
    this.initializeApp();
  }

  public async changeLanguage() {
    const actionSheetModel = new ActionSheetModel();
    actionSheetModel.title = await this.translate.get('AppComponent.ActionSheetTitle').toPromise();
    actionSheetModel.message = await this.translate.get('AppComponent.ActionSheetMessage').toPromise();
    actionSheetModel.options = [
      {
        icon: 'english',
        title: await this.translate.get('English').toPromise(),
        handler: async () => {
          this.setLanguage('en');
        }
      },
      {
        icon: 'spanish',
        title: await this.translate.get('Spanish').toPromise(),
        handler: async () => {
          this.setLanguage('es');
        }
      },
      {
        icon: 'french',
        title: await this.translate.get('French').toPromise(),
        handler: async () => {
          this.setLanguage('fr');
        }
      },
      {
        icon: 'japanese',
        title: await this.translate.get('Japanese').toPromise(),
        handler: async () => {
          this.setLanguage('ja');
        }
      },
      {
        icon: 'chinese',
        title: await this.translate.get('Chinese').toPromise(),
        handler: async () => {
          this.setLanguage('zh');
        }
      },
      {
        icon: 'close',
        title: await this.translate.get('UserTabs.ActionSheetCancel').toPromise(),
        style: 'cancel',
        handler: () => { }
      }
    ];
    await this.components.actionSheet(actionSheetModel);
  }

  async initializeApp() {
    window.miniPlayer = this.miniPlayer;
    this.translate.setDefaultLang('en');
    this.tracking.init();
    try {
      const preferredLanguage = await Device.getLanguageCode();
      this.logger.info('Browser language:', preferredLanguage.value);
      this.logger.info('Saved language:', this.savedLanguage);
      this.preferredLanguage = this.savedLanguage ? this.savedLanguage : preferredLanguage.value.substring(0, 2);
    } catch (e) {
      this.logger.error('Error acquiring preferred language', e);
    }
    const split = window.location.pathname.split('/');
    const language = split[1].length === 2 ? split[1] : 'en';
    this.logger.info('URL language:', language);
    this.translate.use(language);
    if (language !== this.preferredLanguage) {
      setTimeout(() => {
        this.translate.use(this.preferredLanguage);
        this.localize.changeLanguage(this.preferredLanguage);
      }, 500);
    }
    this.categories = Categories;
    this.currentYear = new Date().getFullYear();
    this.checkQueryParams();
    this.platform.ready().then(() => {
      this.statusBar.styleDefault();
      this.splashScreen.hide();
    });
    this.events.subscribe('popover:animation', type => {
      this.heartAnimation.goToAndPlay(0, true);
      this.heartAnimationRunning = true;
    });
    this.events.subscribe('miniplayer:load', (player, parent) => {
      if (player) {
        const ele = player.getMediaElement();
        if (ele) {
          this.renderer.appendChild(this.miniPlayer.nativeElement, ele);
        }
      }
    });
    this.events.subscribe('miniplayer:move', videoPlayerElement => {
      this.renderer.appendChild(videoPlayerElement, this.miniPlayer.nativeElement.children[0]);
    });
    this.events.subscribe('miniplayer:reset', () => {
      if (this.miniPlayer.nativeElement.children[0]) {
        this.renderer.appendChild(this.videoService.videoPlayerParent, this.miniPlayer.nativeElement.children[0]);
      }
    });
    this.loadHeartAnimation();
    setTimeout(() => {
      this.logger.event('Initializing notification service');
      this.notifications.init();
    }, 180000);
    UtilsService.scrollbarWidth = UtilsService.getScrollbarWidth();
  }

  private async checkQueryParams() {
    // TODO check if this still works
    this.queryParams$ = this.route.queryParams.pipe(skip(1)).subscribe(async params => {
      this.logger.debug('Acquired route queryParams', params);
      this.queryParams$.unsubscribe();
      if (params.lang) {
        this.translate.use(params.lang);
      }
      if (params.mode === 'resetPassword' && params.continueUrl && params.oobCode) {
        const oobCode = params.oobCode;
        const url = params.continueUrl;
        const routerParams = url.replace(environment.url, '').split('/');
        const email = routerParams.pop();
        routerParams.join('/');
        this.router.navigate([routerParams]);
        try {
          await this.afAuth.auth.verifyPasswordResetCode(oobCode);
          await this.components.modal(LoginModalComponent, { oobCode: oobCode, passwordResetEmail: email });
        } catch (e) {
          const error = await this.logger.handleFirebaseError(e);
          await this.components.toast(error, 'middle', 5000);
        }
      }
    });
  }

  public get language() {
    const map = {
      'en': 'English',
      'es': 'Español',
      'fr': 'Français',
      'ja': '日本人',
      'zh': '中文'
    }
    return map[this.translate.currentLang];
  }
  private loadHeartAnimation() {
    const params = {
      container: document.getElementById('animation-popover'),
      renderer: 'svg',
      loop: false,
      autoplay: false,
      animationData: window.lottieHeartAnimationData
    };
    this.heartAnimation = lottie.loadAnimation(params);
    this.heartAnimation.addEventListener('complete', () => {
      this.heartAnimationRunning = false;
    });
  }

  public async openFollowersModal() {
    await this.components.modal(FollowersModalComponent);
  }

  public async openFollowingModal() {
    await this.components.modal(FollowingModalComponent);
  }

  public get userStats() {
    return User.tracking;
  }

  public trackByIndex(i) {
    return i;
  }

  public get user() {
    return User.slug;
  }

  private setLanguage(language: string) {
    this.savedLanguage = language;
    this.translate.use(language);
    this.localize.changeLanguage(language);
  }
}
