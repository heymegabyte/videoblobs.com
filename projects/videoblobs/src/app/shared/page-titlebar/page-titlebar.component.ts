import { Bookmark, BookmarkOptions } from '@base/core/models/bookmark.model';
import { Component, Input, OnDestroy } from '@angular/core';
import { NotificationStatus, PageType } from '@base/constants';
import { ShareData, ShareOptions } from '@base/core/models/share.model';

import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { Location } from '@angular/common';
import { MetaService } from '@base/core/services/meta.service';
import { MoreOptionsPopoverComponent } from '@base/shared/popovers/more-options-popover/more-options-popover.component';
import { Platform } from '@ionic/angular';
import { PushService } from '@base/core/services/push.service';
import { RequestPushPermission } from '@base/core/decorators/request-permission.decorator';
import { SearchService } from '@base/pages/search/search.service';
import { ShareService } from '@base/core/services/share.service';
import { User } from '@base/core/user.static';
import { UserService } from '@base/core/services/user.service';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

@AutoUnsubscribe()
@Component({
  selector: 'app-page-titlebar',
  templateUrl: './page-titlebar.component.html',
  styleUrls: ['./page-titlebar.component.scss']
})
export class PageTitlebarComponent implements OnDestroy {
  @Input() public barTitle: string;
  @Input() public filterType: string;
  @Input() public hideLeaderboard: boolean;
  @Input() public iconAnimation: string;
  @Input() public iconColor: string;
  @Input() public iconName: string;
  @Input() public loading;
  @Input() private notificationTitle: string;
  @Input() public otherUser: boolean;
  @Input() public preferenceTag: string;
  @Input() public pageType: PageType;
  @Input() public searchQuery: string;
  @Input() public slug: string;
  @Input() private trackingCount: number;
  public resize$;
  public pageTypes = PageType;
  public showIcon = true;
  public translation$;
  private translations = {
    'TitleBar.HalfSubscribed': '',
    'TitleBar.Subscribed': '',
    'TitleBar.Unsubscribed': '',
    'PushNotifications.MustBeEnabled': '',
    'Share.ShareVia': ''
  };
  public user = User;

  constructor(
    private components: ComponentService,
    private location: Location,
    private meta: MetaService,
    private platform: Platform,
    private share: ShareService,
    private userService: UserService,
    private utils: Util
  ) {
    this.translation$ = this.utils.getTranslations(Object.keys(this.translations)).subscribe((translations: any) => {
      this.translations = translations;
    });
    this.setShowIcon();
    this.resize$ = this.platform.resize.subscribe(() => {
      this.setShowIcon();
    });
  }

  public get trackingCountParams() {
    return {
      count: this.trackingCount
    };
  }

  public get followUserParams() {
    return {
      user: this.slug
    };
  }

  public get searchCountParams() {
    return {
      count: SearchService.totalResults
    };
  }

  public get title() {
    if (this.notificationTitle) {
      return this.notificationTitle;
    } else {
      return this.barTitle;
    }
  }

  public async openMoreMenu(event: MouseEvent) {
    const meta = this.meta.shareMeta();
    const bookmarkOptions: BookmarkOptions = {
      contentType: this.barTitle + ' - ' + this.filterType,
      image: meta.image,
      itemId: this.location.path() + ' titlebar bookmark menu',
      path: meta.path,
      title: meta.title,
      url: meta.url
    };
    const options = new Bookmark(bookmarkOptions);
    await this.components.popover(event, MoreOptionsPopoverComponent, 'popover-background-primary', {
      bookmarkData: options
    });
  }

  public openRSS(event: MouseEvent) {
    this.utils.goToPage(event, environment.rss.url + this.location.path() + '/rss.xml', '_blank');
  }

  public get preferenceLevel() {
    const tag = this.preferenceTag;
    let status = 'none';
    if (
      User.uid &&
      (User.preferences[tag] === NotificationStatus.Subscribe ||
        User.preferences[tag] === NotificationStatus.Subscribed)
    ) {
      status = 'full';
    } else if (
      (User.topics[tag] === NotificationStatus.Subscribe || User.topics[tag] === NotificationStatus.Subscribed) &&
      !PushService.messagingBlocked &&
      PushService.messagingSupported
    ) {
      status = 'half';
    }
    return status;
  }

  public get preferenceTooltip() {
    if (this.preferenceLevel === 'full') {
      return 'TitleBar.Subscribed';
    } else if (this.preferenceLevel === 'half') {
      return 'TitleBar.HalfSubscribed';
    } else {
      return 'TitleBar.Unsubscribed';
    }
  }

  public async showShareMenu(event: any) {
    const meta = this.meta.shareMeta();
    const shareOptions: ShareOptions = {
      canonical: meta.canonical,
      contentType: this.barTitle + ' - ' + this.filterType,
      dialogTitle: this.translations['Share.ShareVia'],
      image: meta.image,
      itemId: this.location.path() + ' titlebar share menu',
      path: meta.path,
      tags: meta.tags,
      title: meta.title,
      text: meta.text,
      url: meta.url
    };
    const options = new ShareData(shareOptions);
    await this.share.openShare(event, options);
  }

  public async toggleHistoryVisibility() {
    User.features.publicHistory = !User.features.publicHistory;
    await this.components.toast(User.features.publicHistory ? 'TitleBar.HistoryPublic' : 'TitleBar.HistoryPrivate');
  }

  @RequestPushPermission()
  public async togglePreference() {
    await this.userService.togglePreference(this.preferenceTag, this.title);
  }

  private setShowIcon() {
    this.showIcon = this.platform.width() > 690;
  }

  ngOnDestroy() {}
}
