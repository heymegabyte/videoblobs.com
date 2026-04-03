import { AlertData } from '@base/constants';
import { LanguageService } from '@base/core/services/language.service';

export class AppNotification {
  body;
  click_action;
  click_title;
  component;
  execute;
  icon;
  title;
  tap = false;
  type;

  constructor(notification) {
    console.log('New notification:', notification);
    // TODO: tap
    const fields = ['body', 'click_action', 'click_title', 'component', 'execute', 'icon', 'title', 'type'];
    for (const field of fields) {
      const data =
        notification['gcm.notification.inapp-' + field] || notification.notification[field] || notification[field];
      if (data) {
        this[field] = data;
      }
    }
  }

  get alertData(): AlertData {
    return {
      buttons: [
        {
          callback: () => {}, // TODO
          text: LanguageService.OK
        }
      ],
      title: this.title,
      message: this.body
    };
  }

  get modalProps() {
    return '';
  }
}
