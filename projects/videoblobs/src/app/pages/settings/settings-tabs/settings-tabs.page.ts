import { Component } from '@angular/core';
import { FormBaseClass } from '@base/core/bases/form.base';
import { PageType } from '@base/constants';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-settings-tabs',
  templateUrl: 'settings-tabs.page.html',
  styleUrls: ['settings-tabs.page.scss']
})
export class SettingsTabsPage extends FormBaseClass {
  public pageType = PageType.Settings;

  constructor(public translate: TranslateService) {
    super(translate);
  }
}
