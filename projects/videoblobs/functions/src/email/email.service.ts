import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import Mailchimp = require('mailchimp-api-v3');

import { AppConfig } from '../app.config';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { EmailDTO } from './dto/email.dto';
import { EmailGroupDTO } from './dto/email-group.dto';
import { EmailTagDTO } from './dto/email-tag.dto';
import { EmailUpdateDTO } from './dto/email-update.dto';
import { Groups } from './constants/groups.constant';
import { Tags } from './constants/tags.constant';
import { UtilService } from '../shared/services/util.service';
import { AppStatusCode } from '../shared/constants/enums.constant';

@Injectable()
export class EmailService {
  private mailchimp;

  constructor(
    private appService: AppService,
    private log: AppLogger,
    private util: UtilService,
  ) {
    this.mailchimp = new Mailchimp(AppConfig.mailchimp.key);
  }

  public async addTag(data: EmailTagDTO) {
    try {
      const body = this.formatMergeFields(data);
      body.email_address = data.email.toLowerCase();
      const tag = Tags[AppConfig.url][data.tag];
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/segments/' +
        tag +
        '/members';
      await this.mailchimp.post({
        path,
        body,
      });
    } catch (e) {
      let error =
        'Failed to add tag named "' + data.tag + '" with ' + data.email;
      if (e.title === 'Invalid Resource') {
        error =
          error + ' - user is most likely unsubscribed or not on e-mail list';
      }
      this.appService.badRequest(error, AppStatusCode.EmailTagAdd, e);
    }
  }

  public async joinGroup(data: EmailGroupDTO) {
    try {
      await this.modifyGroup(data, true);
    } catch (e) {
      const error =
        'Failed to join group named "' + data.group + '" with' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailGroupAdd, e);
    }
  }

  public async leaveGroup(data: EmailGroupDTO) {
    try {
      await this.modifyGroup(data, false);
    } catch (e) {
      const error =
        'Failed to leave group named "' + data.group + '" with ' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailGroupRemove, e);
    }
  }

  public async removeTag(data: EmailTagDTO) {
    try {
      const tag = Tags[AppConfig.url][data.tag];
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/segments/' +
        tag +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.delete({
        path,
      });
    } catch (e) {
      let error =
        'Failed to remove tag named "' + data.tag + '" with ' + data.email;
      if (e.title === 'Resource Not Found') {
        error =
          error + ' - user is most likely unsubscribed or not on e-mail list';
      }
      this.appService.badRequest(error, AppStatusCode.EmailTagRemove, e);
    }
  }

  public async delete(data: EmailDTO) {
    try {
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.delete({
        path,
      });
      await this.setAddressAvailability(data.email, true);
    } catch (e) {
      const error = 'Failed to delete ' + data.email + ' from the e-mail list';
      this.appService.badRequest(error, AppStatusCode.EmailDelete, e);
    }
  }

  private async resubscribe(data: EmailDTO) {
    try {
      const body = this.formatMergeFields(data);
      body.email_address = data.email.toLowerCase();
      body.status = 'subscribed';
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      this.mailchimp.patch({
        path,
        body,
      });
      await this.setAddressAvailability(data.email, false);
    } catch (e) {
      const error = 'Failed to resubscribe ' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailSubscribe, e);
    }
  }
  // add language
  public async subscribe(data: EmailDTO) {
    try {
      const body = this.formatMergeFields(data);
      body.email_address = data.email.toLowerCase();
      body.status = 'subscribed';
      body.status_if_new = 'pending';
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.put({
        path,
        body,
      });
      await this.setAddressAvailability(data.email, false);
    } catch (e) {
      const error = 'Failed to subscribe ' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailSubscribe, e);
    }
  }

  public async updateMergeFields(data: EmailDTO) {
    try {
      const body = this.formatMergeFields(data);
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.patch({
        path,
        body,
      });
    } catch (e) {
      const error = 'Failed to update merge fields for  ' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailMergeFields, e);
    }
  }

  public async unsubscribe(data: EmailDTO) {
    try {
      const body = this.formatMergeFields(data);
      body.status = 'unsubscribed';
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.patch({
        path,
        body,
      });
      await this.setAddressAvailability(data.email, true);
    } catch (e) {
      const error = 'Failed to unsubscribe ' + data.email;
      this.appService.badRequest(error, AppStatusCode.EmailUnsubscribe, e);
    }
  }

  public async update(data: EmailUpdateDTO, allowRetry = true) {
    try {
      const body = this.formatMergeFields(data);
      body.email_address = data.newEmail.toLowerCase();
      const path =
        '/lists/' +
        AppConfig.mailchimp.listId +
        '/members/' +
        this.getMailChimpHash(data.email);
      await this.mailchimp.patch({
        path,
        body,
      });
    } catch (e) {
      if (e.title === 'Invalid Resource' && allowRetry) {
        await this.subscribe(data);
        await this.update(data, false);
      } else {
        const error = 'Failed to update ' + data.email + ' to ' + data.newEmail;
        this.appService.badRequest(error, AppStatusCode.EmailUpdate, e);
      }
    }
  }

  private async setAddressAvailability(email: string, available: boolean) {
    const hash = this.util.getHash(email.toLowerCase());
    await this.appService.db
      .collection('email-list')
      .doc(hash)
      .set({
        available,
      });
  }

  private formatMergeFields(
    data: EmailDTO | EmailGroupDTO | EmailTagDTO | EmailUpdateDTO,
  ): any {
    if (data.mergeFields) {
      const mergeFields = Object.assign(
        {},
        !!data.mergeFields.displayName && {
          DNAME: data.mergeFields.displayName,
        },
        !!data.mergeFields.language && { LANGUAGE: data.mergeFields.language },
        !!data.mergeFields.lastSeen && { LASTSEEN: data.mergeFields.lastSeen },
        !!data.mergeFields.phoneNumber && {
          PHONE: data.mergeFields.phoneNumber,
        },
        !!data.mergeFields.photoURL && { PHOTOURL: data.mergeFields.photoURL },
        !!data.mergeFields.uid && { UID: data.mergeFields.uid },
        !!data.mergeFields.username && { USERNAME: data.mergeFields.username },
      );
      return {
        merge_fields: mergeFields,
      };
    } else {
      return {};
    }
  }

  private getMailChimpHash(email: string) {
    return this.util.getHash(email.toLowerCase());
  }

  private async modifyGroup(data: EmailGroupDTO, subscribe: boolean) {
    const path =
      '/lists/' +
      AppConfig.mailchimp.listId +
      '/members/' +
      this.getMailChimpHash(data.email);
    const group = Groups[AppConfig.url][data.group];
    const interests: any = {};
    interests[group] = subscribe;
    const body = this.formatMergeFields(data);
    body.interests = interests;
    await this.mailchimp.put({
      path,
      body,
    });
  }
}
