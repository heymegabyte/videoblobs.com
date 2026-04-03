import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { AngularFirestore } from '@angular/fire/firestore';
import { Observable, BehaviorSubject } from 'rxjs';
import { debounceTime, flatMap, map, mergeMap, scan, tap, throttleTime } from 'rxjs/operators';

import { CommentMessage } from '@base/features/comment/comment.model';
import { CommentPostDTO, CommentSort, RootCommentData } from '@base/constants';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { environment } from '@environment';
import { LoggerService } from '@base/core/services/logger.service';
import { NotificationStatus, UserCommentVote } from '@base/constants';
import { User } from '@base/core/user.static';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  public static CommentList = [];
  public static commentEnd = false;
  private orderBy$ = new BehaviorSubject(CommentSort.Rating);

  constructor(
    private afAuth: AngularFireAuth,
    private db: AngularFirestore,
    private http: HttpClient,
    private log: LoggerService
  ) {}

  public acquireTotal(conversationId: string) {
    return this.db
      .collection('comments')
      .doc(conversationId)
      .valueChanges()
      .pipe(
        map((x: RootCommentData) => {
          if (x && x.replies) {
            return x.replies;
          } else {
            return 0;
          }
        })
      );
  }

  public checkIfSubscribed(comment: CommentMessage | any) {
    const key = 'comment-reply-' + comment.conversationId + '-message-' + comment.id;
    const watcherKey = key + '-watcher';
    const subscribed = NotificationStatus.Subscribed;
    const subscribe = NotificationStatus.Subscribe;
    return (
      User.topics[key] === subscribed ||
      User.topics[watcherKey] === subscribed ||
      User.topics[key] === subscribe ||
      User.topics[watcherKey] === subscribe
    );
  }

  public async delete(comment: CommentMessage) {
    try {
      const response: any = await this.http.post(environment.endpoint.comment.delete, comment.dataDelete).toPromise();
      return response;
    } catch (e) {
      this.log.error(
        'Failed to delete comment with Conversation ID "' +
          comment.conversationId +
          '" and Comment ID "' +
          comment.id +
          '"',
        e
      );
    }
  }

  public async edit(comment: CommentMessage) {
    try {
      const response: any = await this.http.post(environment.endpoint.comment.edit, comment.dataEdit).toPromise();
      return response;
    } catch (e) {
      this.log.error(
        'Failed to edit comment with Conversation ID "' +
          comment.conversationId +
          '" and Comment ID "' +
          comment.id +
          '"  with message "' +
          comment.message +
          '"',
        e
      );
    }
  }

  public getInfiniteList(offset$, conversationId: string) {
    const batchMap = this.getCommentBatchMap(offset$, conversationId, conversationId);
    return batchMap.pipe(
      map(v => {
        const arr = Object.values(v);
        return arr;
      })
    );
  }

  public getReplies(conversationId: string, replyTo: string) {
    return this.orderBy$.pipe(
      flatMap(orderBy => {
        return this.db
          .collection('comments')
          .doc(conversationId)
          .collection('messages', ref => ref.where('replyTo', '==', replyTo).orderBy(orderBy, 'desc'))
          .snapshotChanges()
          .pipe(
            map(arr => {
              return arr.map(snap => {
                const data: any = snap.payload.doc.data();
                const item = new CommentMessage(data, conversationId);
                item.doc = snap.payload.doc;
                item.id = snap.payload.doc.id;
                return item;
              }, {});
            })
          );
      })
    );
  }

  public orderBy(sort: CommentSort) {
    this.orderBy$.next(sort);
  }

  public get orderByValue() {
    return this.orderBy$.value;
  }

  public async post(conversationId: string, message: string, replyTo: string, attachment?: string) {
    try {
      const comment: CommentPostDTO = {
        conversationId,
        message,
        replyTo
      };
      if (attachment) {
        comment.attachment = attachment;
      }
      this.log.debug('Posting comment', comment);
      const response: any = await this.http.post(environment.endpoint.comment.post, comment).toPromise();
      return response;
    } catch (e) {
      this.log.error('Failed to post to Conversation ID "' + conversationId + '" with message "' + message + '"', e);
    }
  }

  public async subscribe(comment: CommentMessage | any) {
    const key =
      'comment-reply-' +
      comment.conversationId +
      '-message-' +
      comment.id +
      (User.uid !== comment.uuid ? '-watcher' : '');
    User.topics[key] = this.checkIfSubscribed(comment) ? NotificationStatus.Unsubscribe : NotificationStatus.Subscribe;
  }

  public userVoteData(comment: CommentMessage): Observable<UserCommentVote | any> {
    return this.afAuth.authState.pipe(
      flatMap((user: any) => {
        if (user && user.uid) {
          return this.db
            .collection('comments')
            .doc(comment.conversationId)
            .collection('messages')
            .doc(comment.id)
            .collection('votes')
            .doc<UserCommentVote>(user.uid)
            .valueChanges();
        } else {
          return new Promise(resolve => resolve(null));
        }
      })
    );
  }

  @Debounce(1000)
  public async vote(comment: CommentMessage, downvote: boolean, upvote: boolean) {
    const uid = User.uid;
    await this.db
      .collection('comments')
      .doc(comment.conversationId)
      .collection('messages')
      .doc(comment.id)
      .collection('votes')
      .doc(uid)
      .set({
        downvote,
        uid,
        upvote
      });
  }

  private getCommentBatch(offset$, conversationId: string, replyTo: string) {
    return this.orderBy$.pipe(
      flatMap(orderBy => {
        return this.db
          .collection('comments')
          .doc(conversationId)
          .collection('messages', ref => {
            const query = ref
              .orderBy(orderBy, 'desc')
              .startAfter(offset$)
              .limit(environment.limits.comments)
              .where('replyTo', '==', replyTo);
            return query;
          })
          .snapshotChanges()
          .pipe(
            debounceTime(333),
            tap(arr => (arr.length < environment.limits.comments ? (CommentService.commentEnd = true) : null)),
            map(arr => {
              return arr.reduce((acc, cur) => {
                const id = cur.payload.doc.id;
                const data: any = cur.payload.doc.data();
                data.doc = cur.payload.doc;
                data.id = id;
                const item = new CommentMessage(data, conversationId);
                return { ...acc, [id]: item };
              }, {});
            })
          );
      })
    );
  }

  private getCommentBatchMap(offset$, conversationId: string, replyTo: string) {
    return offset$.pipe(
      throttleTime(500),
      mergeMap(n => {
        return this.getCommentBatch(n, conversationId, replyTo);
      }),
      scan((acc, batch) => {
        return { ...acc, ...batch };
      }, {})
    );
  }

  public nextCommentBatch(offset$, items) {
    if (CommentService.commentEnd) {
      return false;
    }
    const startAfter = items[items.length - 1].doc;
    return offset$.next(startAfter);
  }
}
