import { Injectable } from '@nestjs/common';

import { AppStatusCode } from '../shared/constants/enums.constant';
import { AppService } from '../app.service';
import { PushResponseDTO } from './dto/push-response.dto';

@Injectable()
export class PushService {
  constructor(private appService: AppService) {}

  public async subscribe(
    token: string,
    topic: string | string[],
  ): Promise<PushResponseDTO> {
    try {
      const failures = [];
      const successes = [];
      const errors = {};
      if (typeof topic === 'string') {
        const message = await this.appService.fcm.subscribeToTopic(
          token,
          topic,
        );
        console.log(message);
        if (message.errors && message.errors.length) {
          errors[topic] = message.errors;
        }
        if (!message.successCount) {
          failures.push(topic);
        } else {
          successes.push(topic);
        }
      } else {
        for (const top of topic) {
          const message = await this.appService.fcm.subscribeToTopic(
            token,
            top,
          );
          console.log(message);
          if (message.errors && message.errors.length) {
            errors[top] = message.errors;
          }
          if (!message.successCount) {
            failures.push(topic);
          } else {
            successes.push(topic);
          }
        }
      }
      const response: PushResponseDTO = {
        code: AppStatusCode.PushSubscribe,
        failures,
        successes,
        token,
      };
      return response;
    } catch (e) {
      const error =
        'Failed to subscribe user with token ' +
        token +
        ' to the ' +
        topic.toString() +
        ' topic(s)';
      this.appService.badRequest(error, AppStatusCode.PushSubscribe, e);
    }
  }

  public async unsubscribe(
    token: string,
    topic: string | string[],
  ): Promise<PushResponseDTO> {
    try {
      const failures = [];
      const successes = [];
      const errors = {};
      if (typeof topic === 'string') {
        const message = await this.appService.fcm.unsubscribeFromTopic(
          token,
          topic,
        );
        console.log(message);
        if (message.errors && message.errors.length) {
          errors[topic] = message.errors;
        }
        if (!message.successCount) {
          failures.push(topic);
        } else {
          successes.push(topic);
        }
      } else {
        for (const top of topic) {
          const message = await this.appService.fcm.subscribeToTopic(
            token,
            top,
          );
          console.log(message);
          if (message.errors && message.errors.length) {
            errors[top] = message.errors;
          }
          if (!message.successCount) {
            failures.push(topic);
          } else {
            successes.push(topic);
          }
        }
      }
      const response: PushResponseDTO = {
        code: AppStatusCode.PushUnsubscribe,
        failures,
        successes,
        token,
      };
      if (Object.keys(errors).length) {
        response.errors = errors;
      }
      return response;
    } catch (e) {
      const error =
        'Failed to unsubscribe user with token ' +
        token +
        ' from the ' +
        topic.toString() +
        ' topic(s)';
      this.appService.badRequest(error, AppStatusCode.PushUnsubscribe, e);
    }
  }
}
