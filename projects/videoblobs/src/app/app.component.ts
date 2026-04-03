import { AuthService } from '@base/core/services/auth.service';
import { Component } from '@angular/core';
import { ComponentService } from '@base/core/services/component.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { ImageService } from '@base/core/services/image.service';
import { LoggerService } from '@base/core/services/logger.service';
import { LoginModalComponent } from './shared/modals/login-modal/login-modal.component';
import { MetaService } from '@base/core/services/meta.service';
import { OfflineService } from '@base/core/services/offline.service';
import { Platform } from '@ionic/angular';
import { PublicUser } from '@base/core/services/public-user.service';
import { ShareService } from '@base/core/services/share.service';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { TrackingService } from '@base/core/services/tracking.service';
import { UserService } from '@base/core/services/user.service';
import { Util } from '@base/core/services/util.service';
import { VideoService } from '@base/features/video/services/video.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['./app.scss']
})
export class AppComponent {
  public activeMiniPlayer: any;
  public displayStyle = 'none'; // miniPlayer display style
  public heartAnimation = false;
  public miniPlayerClosed = true;

  constructor(
    public auth: AuthService,
    private components: ComponentService,
    public image: ImageService,
    private log: LoggerService,
    public meta: MetaService,
    public offlineService: OfflineService,
    private platform: Platform,
    public publicUserService: PublicUser,
    public share: ShareService,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar,
    public tracking: TrackingService,
    public userService: UserService,
    public utils: Util
  ) {
    this.initializeApp();
  }

  async initializeApp() {
    this.log.debug('Initializing app');
    this.platform.ready().then(() => {
      if (this.platform.is('cordova')) {
        this.statusBar.styleDefault();
        this.splashScreen.hide();
      }
    });
    FavoriteService.heartAnimation.subscribe(() => {
      this.heartAnimation = true;
    });
    VideoService.miniPlayerLoad.subscribe(player => {
      if (player) {
        const ele = player.getMediaElement();
        if (ele) {
          this.miniPlayerClosed = false;
          this.activeMiniPlayer = player;
        }
      }
    });
    UserService.openLoginModal.subscribe(async data => {
      await this.components.modal(LoginModalComponent, data);
    });
  }
}
