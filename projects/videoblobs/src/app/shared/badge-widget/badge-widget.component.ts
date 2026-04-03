import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { environment } from '@environment';

@Component({
  selector: 'app-badge-widget',
  templateUrl: './badge-widget.component.html',
  styleUrls: ['./badge-widget.component.scss']
})
export class BadgeWidgetComponent {
  constructor(private translate: TranslateService) {}

  public get iTunesLink() {
    return environment.ios.link;
  }

  public get language() {
    return this.translate.currentLang;
  }

  public get playStoreLink() {
    return environment.android.link(this.language);
  }
}
