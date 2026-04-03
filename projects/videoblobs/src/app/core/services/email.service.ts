import {
  AppStatusCode,
  DebounceTimes,
  EmailDTO,
  EmailGroupDTO,
  EmailGroups,
  EmailTagDTO,
  EmailTags,
  EmailUpdateDTO,
  NotificationStatus,
  OfflineThread
} from '@base/constants';
import { EmailQueue, WhenUserAvailable } from '@base/core/decorators/email.decorator';

import { DataService } from '@base/core/services/data.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { HttpClient } from '@angular/common/http';
import { InArray } from '@base/core/decorators/in-array.decorator';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Service } from '@base/core/decorators/service.decorator';
import { Subject } from 'rxjs';
import { User } from '@base/core/user.static';
import { environment } from '@environment';

// TODO Add decorator that throttles a function if errors occur too frequently
@Service()
@Injectable({
  providedIn: 'root'
})
export class EmailService {
  public static userLoaded = new Subject();

  constructor(private dataService: DataService, private http: HttpClient, private log: LoggerService) {
    this.log.init('EmailService initialized');
    EmailService.userLoaded.subscribe(() => {
      if (User.email.address && User.tracking.initialized) {
        const queue: any = Object.values(EmailQueue);
        for (const item of queue) {
          item.original.apply(item.this, item.args);
        }
      } else {
        this.log.error(
          'User loaded event triggered in EmailService but user does not have an e-mail address and tracking has not been initialized'
        );
      }
    });
  }

  @InArray(EmailTags)
  @WhenUserAvailable(NotificationStatus.Subscribe, OfflineThread.EmailTag)
  public async addTag(tag: string): Promise<NotificationStatus> {
    if (User.email.subscribed) {
      const tagDTO: EmailTagDTO = {
        email: User.email.address,
        mergeFields: Object.assign({}, User.mergeFields),
        tag: tag
      };
      try {
        this.log.debug('Adding tag named "' + tag + '"');
        await this.dataService.post(environment.endpoint.email.addTag, tagDTO).toPromise();
        return NotificationStatus.Subscribed;
      } catch (e) {
        this.log.error('Failed to add "' + tag + '" tag', e, tagDTO);
        return NotificationStatus.SubscribeFailed;
      }
    } else {
      return NotificationStatus.Subscribe;
    }
  }

  @InArray(EmailGroups)
  @WhenUserAvailable(NotificationStatus.Subscribe, OfflineThread.EmailGroup)
  public async joinGroup(group: string): Promise<NotificationStatus> {
    if (User.email.subscribed) {
      const groupDTO: EmailGroupDTO = {
        email: User.email.address,
        group: group,
        mergeFields: Object.assign({}, User.mergeFields)
      };
      try {
        this.log.debug('Joining group named "' + group + '"');
        await this.dataService.post(environment.endpoint.email.joinGroup, groupDTO).toPromise();
        return NotificationStatus.Subscribed;
      } catch (e) {
        this.log.error('Failed to join "' + group + '" group', e, groupDTO);
        return NotificationStatus.SubscribeFailed;
      }
    } else {
      return NotificationStatus.Subscribe;
    }
  }

  @InArray(EmailGroups)
  @WhenUserAvailable(NotificationStatus.Unsubscribe, OfflineThread.EmailGroup)
  public async leaveGroup(group: string): Promise<NotificationStatus> {
    if (User.email.subscribed) {
      const groupDTO: EmailGroupDTO = {
        email: User.email.address,
        group: group,
        mergeFields: Object.assign({}, User.mergeFields)
      };
      try {
        this.log.debug('Leaving group named "' + group + '"');
        await this.dataService.post(environment.endpoint.email.leaveGroup, groupDTO).toPromise();
        return NotificationStatus.Unsubscribed;
      } catch (e) {
        this.log.error('Failed to leave "' + group + '" group', e, groupDTO);
        return NotificationStatus.UnsubscribeFailed;
      }
    } else {
      return NotificationStatus.Unsubscribe;
    }
  }

  @InArray(EmailTags)
  @WhenUserAvailable(NotificationStatus.Unsubscribe, OfflineThread.EmailTag)
  public async removeTag(tag: string): Promise<NotificationStatus> {
    if (User.email.subscribed) {
      const tagDTO: EmailTagDTO = {
        email: User.email.address,
        mergeFields: Object.assign({}, User.mergeFields),
        tag: tag
      };
      try {
        this.log.debug('Removing tag named "' + tag + '"');
        await this.dataService.post(environment.endpoint.email.removeTag, tagDTO).toPromise();
        return NotificationStatus.Unsubscribed;
      } catch (e) {
        this.log.error('Failed to remove "' + tag + '" tag', e, tagDTO);
        return NotificationStatus.UnsubscribeFailed;
      }
    } else {
      return NotificationStatus.Unsubscribe;
    }
  }

  @Offline('Offline.EmailSubscribe')
  public async subscribe(data: EmailDTO): Promise<AppStatusCode> {
    try {
      this.log.debug('Subscribing e-mail address:', data.email);
      await this.dataService.post(environment.endpoint.email.subscribeUser, data).toPromise();
      return AppStatusCode.Success;
    } catch (e) {
      this.log.error('Failed to subscribe ' + data.email + ' to the e-mail list', e, data);
      return this.errorCode(e, AppStatusCode.EmailSubscribe);
    }
  }

  public async toggleSubscribe(subscribe: boolean, data: EmailDTO): Promise<AppStatusCode> {
    if (subscribe) {
      return await this.subscribe(data);
    } else {
      return await this.unsubscribe(data);
    }
  }

  @Debounce(DebounceTimes.UpdateMergeFields)
  @Offline(null, true)
  public async updateMergeFields(): Promise<AppStatusCode> {
    try {
      this.log.debug('Updating merge fields:', User.mergeFields);
      const data: EmailDTO = {
        email: User.email.address,
        mergeFields: User.mergeFields
      };
      await this.dataService.post(environment.endpoint.email.updateMergeFields, data).toPromise();
      return AppStatusCode.Success;
    } catch (e) {
      this.log.error('Failed to update merge fields for ' + User.email, e, User);
      return this.errorCode(e, AppStatusCode.EmailMergeFields);
    }
  }

  @Offline('Offline.EmailUnsubscribe')
  public async unsubscribe(data: EmailDTO): Promise<AppStatusCode> {
    try {
      this.log.debug('Unsubscribing e-mail address:', data.email);
      await this.dataService.post(environment.endpoint.email.unsubscribeUser, data).toPromise();
      return AppStatusCode.Success;
    } catch (e) {
      this.log.error('Failed to unsubscribe ' + data.email + ' from the e-mail list', e, data);
      return this.errorCode(e, AppStatusCode.EmailUnsubscribe);
    }
  }

  @Offline('Offline.EmailUpdate')
  public async update(data: EmailUpdateDTO): Promise<AppStatusCode> {
    try {
      this.log.debug('Updating e-mail address from ' + data.email + ' to ' + data.newEmail);
      await this.dataService.post(environment.endpoint.email.update, data).toPromise();
      return AppStatusCode.Success;
    } catch (e) {
      this.log.error('Failed to update users e-mail address on the e-mail list', e, data);
      return this.errorCode(e, AppStatusCode.EmailUpdate);
    }
  }

  private errorCode(error: any, status: AppStatusCode): AppStatusCode {
    const statusCodes = Object.values(AppStatusCode);
    if (error && error.error && error.error.code && statusCodes.includes(error.error.code)) {
      return status;
    } else {
      return AppStatusCode.EmailUnknownError;
    }
  }
}
