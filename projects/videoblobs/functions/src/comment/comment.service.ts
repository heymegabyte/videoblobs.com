import { Injectable } from '@nestjs/common';
import * as BadWordsFilter from 'bad-words';
import { I18nService } from 'nestjs-i18n';

import { AppConfig } from '../app.config';
import { AppStatusCode } from '../shared/constants/enums.constant';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { CommentDeleteDTO } from './dto/comment-delete.dto';
import { CommentEditDTO } from './dto/comment-edit.dto';
import { CommentPostDTO } from './dto/comment-post.dto';
import { PushMessage, PushNotification, PushType } from '../push/models/notification.model';
import { UserRequest } from '../shared/interfaces/user-request.interface';
import { UtilService } from '../shared/services/util.service';

// TODO: import from app
export interface CommentData {
  attachment?: string;
  deleted?: boolean;
  deleteTime?: number;
  downvotes: number;
  editTime?: number;
  id: string;
  message: string;
  publishTime: number;
  rating: number;
  replies?: number;
  replyTo: string;
  tracking?: any;
  upvotes: number;
  uuid: string;
}

export interface VoteData {
  downvote: boolean;
  uid: string;
  upvote: boolean;
}

@Injectable()
export class CommentService {
  private badWordsFilter: BadWordsFilter;

  constructor(private appService: AppService, private log: AppLogger, private i18n: I18nService) {
    this.badWordsFilter = new BadWordsFilter();
  }

  public async commentCreated(conversationId: string, comment: CommentData) {
    // Send notification when there is a reply
    // TODO: Create a push queue for advanced messaging
    // Create notification for original poster
    let username;
    const userDoc = await this.appService.db
      .collection('users-public')
      .doc(comment.uuid)
      .get();
    if (userDoc.exists) {
      const userData = userDoc.data();
      username = userData.username;
    } else {
      username = await this.i18n.translate('notification.comment-unknown-user', { lang: 'en' });
    }
    const params = [
      { id: 0, user: username },
      { id: 1, reply: comment.message }
    ];
    const title = await this.i18n.translate('notification.comment-new-reply-title', { lang: 'en', args: params });
    const body = await this.i18n.translate('notification.comment-new-reply-body', { lang: 'en', args: params });
    const image = 'https://' + AppConfig.storage.image + '/' + conversationId + '.jpg';
    const data: PushMessage = {
      title,
      body,
      image
    };
    this.log.log('Push message created', data);
    const message = new PushNotification(PushType.Message, data);
    // Create notification for other people watching the comment
    const watcherTitle = await this.i18n.translate('notification.comment-new-reply-title-watcher', {
      lang: 'en',
      args: params
    });
    const watcherData: PushMessage = {
      body,
      image,
      title: watcherTitle
    };
    const watcherMessage = new PushNotification(PushType.Message, watcherData);
    const promises = [];
    let replyTo = comment.replyTo;
    promises.push(
      this.appService.fcm.send(message.topicMessage('comment-reply-' + conversationId + '-message-' + replyTo))
    );
    promises.push(
      this.appService.fcm.send(
        watcherMessage.topicMessage('comment-reply-' + conversationId + '-message-' + replyTo + '-watcher')
      )
    );
    this.log.log('Sending push message to Conversation ID "' + conversationId + '" and Message ID: "' + replyTo + '"');
    // Users can only reply 4 levels deep
    for (let i = 0; i < 4; i++) {
      if (conversationId === replyTo) {
        break;
      }
      const currentDoc = await this.appService.db
        .collection('comments')
        .doc(conversationId)
        .collection('messages')
        .doc(replyTo)
        .get();
      if (currentDoc.exists) {
        const currentData = currentDoc.data();
        replyTo = currentData.replyTo;
        promises.push(
          this.appService.fcm.send(message.topicMessage('comment-reply-' + conversationId + '-message-' + replyTo))
        );
        promises.push(
          this.appService.fcm.send(
            watcherMessage.topicMessage('comment-reply-' + conversationId + '-message-' + replyTo + '-watcher')
          )
        );
        this.log.log(
          'Sending push message to Conversation ID "' + conversationId + '" and Message ID: "' + replyTo + '"'
        );
      } else {
        this.appService.goneException(
          'There appears to be a missing comment with Conversation ID: "' +
            conversationId +
            '" and Message ID: "' +
            replyTo +
            '"',
          AppStatusCode.MissingData
        );
      }
    }
    const responses = await Promise.all(promises);
    this.log.log('Notification send responses', responses);
  }

  public async commentUpdated(
    conversationId: string,
    messageId: string,
    before: CommentData | any,
    after: CommentData
  ) {
    if (!after.tracking) {
      after.tracking = {};
    }
    const promises = [];
    // Send notification when comment gets first point to user who posted
    const ratingNotifications = [1, 5, 10, 25];
    const rating = after.rating;
    const params = [{ id: 0, reply: after.message }];
    if (ratingNotifications.includes(rating) && rating !== before.rating && !after.tracking['point-' + rating]) {
      const title = await this.i18n.translate('notification.comment-' + rating + '-point-title', { lang: 'en' });
      const body = await this.i18n.translate('notification.comment-' + rating + '-point-body', {
        lang: 'en',
        args: params
      });
      const image = 'https://' + AppConfig.storage.image + '/' + conversationId + '.jpg';
      const data: PushMessage = {
        title,
        body,
        image
      };
      this.log.log('Push message created', data);
      const message = new PushNotification(PushType.Message, data);
      promises.push(
        this.appService.fcm.send(message.topicMessage('comment-reply-' + conversationId + '-message-' + messageId))
      );
    }
    if (after.editTime !== before.editTime) {
      const title = await this.i18n.translate('notification.comment-editted-title', { lang: 'en' });
      const body = await this.i18n.translate('notification.comment-editted-body', { lang: 'en', args: params });
      const image = 'https://' + AppConfig.storage.image + '/' + conversationId + '.jpg';
      const data: PushMessage = {
        title,
        body,
        image
      };
      this.log.log('Push message created', data);
      const message = new PushNotification(PushType.Message, data);
      promises.push(
        this.appService.fcm.send(
          message.topicMessage('comment-reply-' + conversationId + '-message-' + messageId + '-watcher')
        )
      );
    }
  }

  public async deleteComment(data: CommentDeleteDTO) {
    try {
      const comment = await this.getComment(data.conversationId, data.commentId);
      if (!comment.replies || comment.replies < 1) {
        await this.commentDoc(data.conversationId, data.commentId).delete();
      } else {
        await this.commentDoc(data.conversationId, data.commentId).set(
          {
            deleted: true,
            deleteTime: new Date().getTime()
          },
          { merge: true }
        );
      }
      await this.adjustReplyCount(data.conversationId, data.commentId, comment);
    } catch (e) {
      this.appService.badRequest('Failed to delete comment', AppStatusCode.CommentDelete, e);
    }
  }

  public async editComment(data: CommentEditDTO) {
    try {
      const message = this.filterMessage(data.message);
      const comment: any = {
        message,
        editTime: new Date().getTime()
      };
      if (data.attachment) {
        comment.attachment = data.attachment;
      }
      await this.commentDoc(data.conversationId, data.commentId).set(comment, { merge: true });
    } catch (e) {
      this.appService.badRequest('Failed to edit comment', AppStatusCode.CommentEdit, e);
    }
  }

  public async postComment(data: CommentPostDTO, req: UserRequest) {
    try {
      const message = this.filterMessage(data.message);
      const id = UtilService.getUniqueId();
      const comment: any = {
        id,
        message,
        downvotes: 0,
        publishTime: new Date().getTime(),
        rating: 0,
        replyTo: data.replyTo,
        upvotes: 0,
        uuid: req.user.uid
      };
      if (data.attachment) {
        comment.attachment = data.attachment;
      }
      await this.commentDoc(data.conversationId, id).set(comment);
      await this.adjustReplyCount(data.conversationId, data.replyTo);
      comment.conversationId = data.conversationId;
      return comment;
    } catch (e) {
      this.appService.badRequest('Failed to post comment', AppStatusCode.CommentPost, e);
    }
  }

  public async updateRating(conversationId: string, messageId: string, before: VoteData, after: VoteData) {
    let downvotes = 0;
    let upvotes = 0;
    if (!before || !before.uid) {
      before = {
        downvote: false,
        uid: 'none',
        upvote: false
      };
    }
    if (before.downvote !== after.downvote) {
      if (after.downvote) {
        downvotes++;
      } else {
        downvotes--;
      }
    }
    if (before.upvote !== after.upvote) {
      if (after.upvote) {
        upvotes++;
      } else {
        upvotes--;
      }
    }
    const ref = this.appService.db
      .collection('comments')
      .doc(conversationId)
      .collection('messages')
      .doc(messageId);
    const doc = await ref.get();
    if (doc.exists) {
      const data = doc.data();
      downvotes = downvotes + data.downvotes;
      upvotes = upvotes + data.upvotes;
      const rating = upvotes - downvotes;
      return await ref.set(
        {
          downvotes,
          rating,
          upvotes
        },
        { merge: true }
      );
    } else {
      this.appService.goneException('The comment appears to have been deleted', AppStatusCode.CommentDelete);
    }
  }

  private async adjustReplyCount(conversationId: string, replyTo: string, decrementComment?: CommentData) {
    let comment = decrementComment ? decrementComment : await this.getComment(conversationId, replyTo);
    const rootRef = await this.appService.db.collection('comments').doc(conversationId);
    const rootDoc = await rootRef.get();
    let rootReplies = decrementComment ? 0 : 1;
    const promises = [];
    if (rootDoc.exists) {
      const data = rootDoc.data();
      rootReplies = this.calculateReplyCount(data.replies, !!decrementComment);
    }
    promises.push(
      rootRef.set(
        {
          replies: rootReplies
        },
        { merge: true }
      )
    );
    if (decrementComment && conversationId !== comment.replyTo) {
      comment = await this.getComment(conversationId, comment.replyTo);
    }
    const replies = this.calculateReplyCount(comment.replies ? comment.replies : 0, !!decrementComment);
    promises.push(
      this.commentDoc(conversationId, decrementComment ? decrementComment.replyTo : replyTo).set(
        {
          replies
        },
        { merge: true }
      )
    );
    await Promise.all(promises);
  }

  private calculateReplyCount(replies: number, decrement: boolean) {
    return decrement ? (replies ? replies - 1 : 0) : replies ? replies + 1 : 1;
  }

  private commentDoc(conversationId: string, commentId: string) {
    return this.appService.db
      .collection('comments')
      .doc(conversationId)
      .collection('messages')
      .doc(commentId);
  }

  private filterMessage(message: string) {
    return this.badWordsFilter.clean(message);
  }

  private async getComment(conversationId: string, commentId: string) {
    if (conversationId !== commentId) {
      const doc = await this.commentDoc(conversationId, commentId).get();
      if (doc.exists) {
        const data = doc.data();
        return data;
      } else {
        this.appService.goneException(
          'Unable to locate comment with Conversation ID: "' + conversationId + '" Comment ID: "' + commentId + '"',
          AppStatusCode.MissingData
        );
      }
    } else {
      const doc = this.appService.db
        .collection('comments')
        .doc(conversationId)
        .get();
      if (doc.exists) {
        const data = doc.data();
        return data;
      } else {
        return {
          replies: 0
        };
      }
    }
  }
}
