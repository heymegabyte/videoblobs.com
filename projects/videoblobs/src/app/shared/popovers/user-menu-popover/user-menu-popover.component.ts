import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthService } from '@base/core/services/auth.service';
import { ComponentService } from '@base/core/services/component.service';
import { LanguageService } from '@base/core/services/language.service';
import { PopoverBaseClass } from '@base/core/bases/popover.base';
import { TrackingCategory, TrackingEvent } from '@base/constants';
import { TrackingService } from '@base/core/services/tracking.service';
import { User } from '@base/core/user.static';

@Component({
  selector: 'app-user-menu-popover',
  templateUrl: './user-menu-popover.component.html',
  styleUrls: ['./user-menu-popover.component.scss']
})
export class UserMenuPopoverComponent extends PopoverBaseClass {
  public user = User;

  constructor(
    public authService: AuthService,
    public components: ComponentService,
    private languageService: LanguageService,
    private track: TrackingService,
    public translate: TranslateService
  ) {
    super(null, null, null);
  }

  public async changeLanguage(lang: 'en' | 'es' | 'fr' | 'ja' | 'zh') {
    this.languageService.setLanguage(lang);
    const key = 'Languages.' + lang;
    const language = await this.translate.get(key).toPromise();
    await Promise.all([this.components.toast('Languages.LanguagePreference', { language: language }), this.close()]);
  }

  public async close() {
    await this.components.dismissPopover();
  }

  public async logout() {
    this.track.event(TrackingEvent.Logout, {
      event_category: TrackingCategory.Authentication,
      event_label: 'Top right popover'
    });
    await Promise.all([this.close(), this.authService.logout()]);
  }

  public get username() {
    if (User.slug) {
      return User.slug;
    } else {
      return 'unknown-user';
    }
  }
}
