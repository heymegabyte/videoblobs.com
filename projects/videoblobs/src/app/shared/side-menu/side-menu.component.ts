import { Categories, Languages } from '@base/constants';
import { animate, state, style, transition, trigger } from '@angular/animations';

import { Component } from '@angular/core';
import { ComponentService } from '@base/core/services/component.service';
import { FollowersModalComponent } from '@base/shared/modals/followers-modal/followers-modal.component';
import { FollowingModalComponent } from '@base/shared/modals/following-modal/following-modal.component';
import { LanguageService } from '@base/core/services/language.service';
import { OfflineService } from '@base/core/services/offline.service';
import { PublicUser } from '@base/core/services/public-user.service';
import { TranslateService } from '@ngx-translate/core';
import { User, UserProxy } from '@base/core/user.static';

@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.scss'],
  animations: [
    trigger('expand', [
      state(
        'true',
        style({
          opacity: 1,
          height: '*',
          paddingTop: '*',
          paddingBottom: '*'
        })
      ),
      state(
        'false',
        style({
          opacity: 0.24,
          height: '0px',
          paddingTop: '0px',
          paddingBottom: '0px'
        })
      ),
      transition('true <=> false', animate('500ms ease-in-out'))
    ])
  ]
})
export class SideMenuComponent {
  public categories = Categories;
  public offlineService = OfflineService;
  public publicUser = PublicUser;
  public user = User;

  constructor(
    private components: ComponentService,
    private languageService: LanguageService,
    private translate: TranslateService
  ) {}

  public async changeLanguage() {
    await this.languageService.openActionSheet();
  }

  public get currentYear() {
    return new Date().getFullYear();
  }

  public get language() {
    return Languages[this.translate.currentLang].nativeTitle;
  }

  public async openFollowersModal(user: UserProxy | typeof PublicUser) {
    await this.components.modal(FollowersModalComponent, { user });
  }

  public async openFollowingModal(user: UserProxy | typeof PublicUser) {
    await this.components.modal(FollowingModalComponent, { user });
  }

  public get publicUserPagesParams() {
    return {
      username: PublicUser.username
    };
  }

  public get publicUserStats() {
    return PublicUser.tracking;
  }

  public get userStats() {
    return User.tracking;
  }

  public trackByIndex(i) {
    return i;
  }

  public get viewingPublicUser() {
    return PublicUser.uid !== User.uid && PublicUser.exists;
  }
}
