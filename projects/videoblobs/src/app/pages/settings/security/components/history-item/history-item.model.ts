import { TranslateService } from '@ngx-translate/core';

import { CategoryIcons } from '@base/constants';
import { environment } from '@environment';
import { IconMap, TrackingEvent, UserHistory, UserHistoryEvent } from '@base/constants';
import { User } from '@base/core/user.static';

interface HistoryItemData extends UserHistory {
  doc: any;
  id: string;
  isOld: boolean;
  isSameYear: boolean;
  isToday: boolean;
  isYesterday: boolean;
  time: number;
  sortTime: string;
}

export class HistoryItem {
  color: string;
  day: number;
  doc: any;
  icon: string;
  id: string;
  isOld = false;
  isSameYear = false;
  isToday = false;
  isYesterday = false;
  month: string;
  network: string;
  sortTime: string;
  srcIcon = false;
  path: string;
  title: string;
  titleParams = {};
  time: string;
  ts: number;
  url: string;
  urlTooltip: string;
  urlTooltipParams = {};
  valid = true;
  year: number;

  constructor(public data: HistoryItemData, public translate: TranslateService) {
    try {
      if (data.type === UserHistoryEvent.Event) {
        if (data.title === TrackingEvent.PasswordChanged) {
          this.title = 'SettingsPage.HistoryPasswordChanged';
          this.icon = 'lock';
          this.color = 'success';
        } else if (data.title === TrackingEvent.FollowNetwork) {
          const network = data.params.event_category;
          this.network = network;
          this.title = 'SettingsPage.HistoryOpenedFanPage';
          this.titleParams = {
            network: network
          };
          this.icon = IconMap[network];
          this.srcIcon = this.icon.indexOf('.svg') !== -1;
          this.color = network.toLowerCase();
          this.url = environment.networks[network];
          this.urlTooltip = 'SettingsPage.HistoryOpenedFanPageTooltip';
          this.urlTooltipParams = {
            network: network
          };
        } else if (data.title === TrackingEvent.Feedback) {
          this.title = 'SettingsPage.HistoryFeedbackSubmitted';
          this.icon = 'megaphone';
        } else if (data.title === TrackingEvent.TopicUnsubscribe) {
          const tag = data.params.event_label;
          this.title = 'SettingsPage.HistoryUnsubscribed';
          this.setCategoryNameTitleParams(tag);
          this.icon = CategoryIcons[tag];
          this.color = 'medium';
        } else if (data.title === TrackingEvent.AvatarChange) {
          this.title = 'SettingsPage.HistoryAvatarChanged';
          this.icon = 'contact';
          this.color = 'cyan';
        } else if (data.title === TrackingEvent.UpdatedUsername) {
          this.title = 'SettingsPage.UpdatedUsername';
          this.titleParams = {
            username: data.params.event_label
          };
          this.icon = 'person';
          this.color = 'blue';
        } else if (data.title === TrackingEvent.UpdatedEmail) {
          this.title = 'SettingsPage.UpdatedEmailAddress';
          this.titleParams = {
            email: data.params.event_label
          };
          this.icon = 'mail';
          this.color = 'blue';
        } else if (data.title === TrackingEvent.UpdatedFirstName) {
          this.title = 'SettingsPage.UpdatedFirstname';
          this.titleParams = {
            name: data.params.event_label
          };
          this.icon = 'information-circle-outline';
          this.color = 'blue';
        } else if (data.title === TrackingEvent.ConnectAccount) {
          this.title = 'SettingsPage.HistoryConnectAccount';
          this.titleParams = {
            provider: data.params.event_label
          };
          this.icon = IconMap[data.params.event_label];
          this.color = data.params.event_label.toLowerCase();
        } else if (data.title === TrackingEvent.DisconnectAccount) {
          this.title = 'SettingsPage.HistoryDisconnectAccount';
          this.titleParams = {
            provider: data.params.event_label
          };
          this.icon = IconMap[data.params.event_label];
          this.color = 'medium';
        } else if (data.title === TrackingEvent.EmailSubscribe) {
          this.title = 'SettingsPage.HistoryEmailSubscribe';
          this.titleParams = {
            email: data.params.event_label
          };
          this.icon = 'mail';
          this.color = 'dark';
        } else if (data.title === TrackingEvent.EmailUnsubscribe) {
          this.title = 'SettingsPage.HistoryEmailUnsubscribe';
          this.titleParams = {
            email: data.params.event_label
          };
          this.icon = 'mail';
          this.color = 'medium';
        } else if (data.title === TrackingEvent.EnabledPublicHistory) {
          this.title = 'SettingsPage.HistoryEnabledPublicHistory';
          this.icon = 'eye';
          this.color = 'primary';
          this.url = '/user/' + User.slug + '/history';
          this.urlTooltip = 'SettingsPage.HistoryGoToHistoryPage';
        } else if (data.title === TrackingEvent.DisabledPublicHistory) {
          this.title = 'SettingsPage.HistoryDisabledPublicHistory';
          this.icon = 'eye-off';
          this.color = 'medium';
          this.url = '/user/' + User.slug + '/history';
          this.urlTooltip = 'SettingsPage.HistoryGoToHistoryPage';
        }
      } else if (data.type === UserHistoryEvent.Login) {
        this.title = 'SettingsPage.HistoryLoggedInVia';
        this.titleParams = {
          provider: data.provider
        };
        this.icon = IconMap[data.provider];
        this.color = data.provider.toLowerCase();
      } else if (data.type === UserHistoryEvent.JoinGroup) {
        const tag = data.group_id;
        this.title = 'SettingsPage.HistorySubscribed';
        this.setCategoryNameTitleParams(tag);
        this.icon = CategoryIcons[tag];
        this.color = 'dark';
      } else if (data.type === UserHistoryEvent.Share) {
        this.title = 'SettingsPage.HistoryOpenedShare';
        this.titleParams = {
          provider: data.provider === 'Native' ? 'device' : data.provider
        };
        this.path = data.path; // TODO What is path for? Can we remove this?
        this.icon = IconMap[data.provider];
        this.srcIcon = this.icon.indexOf('.svg') !== -1;
        this.color = data.provider.toLowerCase();
        this.url = data.path;
        this.urlTooltip = 'SettingsPage.HistoryLinkToPageShared';
      } else if (data.type === UserHistoryEvent.SignUp) {
        this.title = 'SettingsPage.HistorySignedUpWith';
        this.titleParams = {
          provider: data.provider
        };
        this.icon = IconMap[data.provider];
        this.color = data.provider.toLowerCase();
      } else if (data.type === UserHistoryEvent.ViewItem) {
        this.title = 'SettingsPage.HistoryViewItem';
        this.titleParams = {
          media: data.item_name
        };
        this.icon = 'play';
        this.color = 'success';
        this.url = '/video/' + data.path; // TODO translate all the urls
        this.urlTooltip = 'SettingsPage.HistoryLinkToViewItem';
      } else if (data.type === UserHistoryEvent.ViewSearchResults) {
        this.title = 'SettingsPage.HistoryViewSearchResults';
        this.icon = 'search';
        this.color = 'primary';
      }
      this.doc = data.doc;
      this.id = data.id;
      this.ts = data.time;
      this.time = new Date(data.time).toLocaleString(this.translate.currentLang, {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
      });
      this.sortTime = data.sortTime;
      this.isOld = data.isOld;
      this.isToday = data.isToday;
      this.isYesterday = data.isYesterday;
      this.isSameYear = data.isSameYear;
      const date = new Date(this.ts);
      this.day = date.getDate();
      this.month = date.toLocaleString(this.translate.currentLang, { month: 'long' });
      this.year = date.getFullYear();
    } catch (e) {
      this.valid = false;
      if (!environment.production) {
        console.error('Error processing history item', e);
      }
    }
  }

  private async setCategoryNameTitleParams(tag: string) {
    const title = await this.translate.get('CategoryTitles.' + tag).toPromise();
    this.titleParams = {
      tag: title
    };
  }
}
