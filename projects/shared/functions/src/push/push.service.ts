import { Injectable } from '@nestjs/common';

import { AppErrorCode } from '../shared/constants/enums.constant';
import { AppService } from '../app.service';

@Injectable()
export class PushService {
  constructor(private appService: AppService) {}

  public async subscribe(token: string, topic: string | string[]) {
    try {
      if (typeof topic === 'string') {
        const message = await this.appService.fcm.subscribeToTopic(token, topic);
        if (!message.successCount) {
          throw Error(message);
        }
      } else {
        for (const top of topic) {
          const message = await this.appService.fcm.subscribeToTopic(token, top);
          if (!message.successCount) {
            throw Error(message);
          }
        }
      }
    } catch (e) {
      const error = 'Failed to subscribe user with token ' + token + ' to the ' + topic.toString() + ' topic(s)';
      this.appService.badRequest(error, AppErrorCode.PushSubscribe, e);
    }
  }

  public async unsubscribe(token: string, topic: string | string[]) {
    try {
      if (typeof topic === 'string') {
        const message = await this.appService.fcm.unsubscribeFromTopic(token, topic);
        if (!message.successCount) {
          throw Error(message);
        }
      } else {
        for (const top of topic) {
          const message = await this.appService.fcm.subscribeToTopic(token, top);
          if (!message.successCount) {
            throw Error(message);
          }
        }
      }
    } catch (e) {
      const error = 'Failed to unsubscribe user with token ' + token + ' from the ' + topic.toString() + ' topic(s)';
      this.appService.badRequest(error, AppErrorCode.PushUnsubscribe, e);
    }
  }
}
