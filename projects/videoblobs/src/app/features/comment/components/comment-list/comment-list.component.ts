import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { BehaviorSubject } from 'rxjs';

import { CommentMessage } from '@base/features/comment/comment.model';
import { CommentService } from '@base/features/comment/comment.service';
import { LoggerService } from '@base/core/services/logger.service';
import { PublicUser } from '@base/core/services/public-user.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-comment-list',
  templateUrl: './comment-list.component.html',
  styleUrls: ['./comment-list.component.scss']
})
export class CommentListComponent implements OnDestroy, OnInit {
  @Input() public conversationId: string;
  @Input() public parentSubscribed = false;
  @Input() public replyLevel = 0;
  @Input() public replyTo: string;
  public comments: CommentMessage[] = [];
  public comments$;
  private gettingCommentBatch = false;
  public hasData = false;
  private infinite;
  public infinite$;
  private infiniteScroll;
  public newCommentDataDate: Date;
  private offset = new BehaviorSubject(9999999999999999999999);

  constructor(public commentService: CommentService, private log: LoggerService, private publicUser: PublicUser) {}

  ngOnInit() {
    // Only do infinite list for top level replies
    if (this.conversationId === this.replyTo) {
      this.infinite = this.commentService.getInfiniteList(this.offset, this.conversationId);
      this.subscribeToComments();
    } else {
      this.getReplies();
    }
  }

  public nextCommentBatch(e, items) {
    this.infiniteScroll = e;
    const newBatch = this.commentService.nextCommentBatch(this.offset, items);
    if (newBatch) {
      this.gettingCommentBatch = true;
    }
  }

  private async acquireAvatars(comments: CommentMessage[]) {
    const uids = comments.map(x => x.uuid);
    await this.publicUser.getPublicUsers(uids);
  }

  private getReplies() {
    this.comments$ = this.commentService.getReplies(this.conversationId, this.replyTo).subscribe(data => {
      this.log.debug('Acquired comment data. Reply ID: ' + this.replyTo, data);
      this.parseNewCommentData(data);
      this.acquireAvatars(data);
    });
  }

  private parseNewCommentData(data: CommentMessage[]) {
    if (!this.comments.length) {
      this.comments = data;
    } else {
      for (const comment of data) {
        const id = comment.id;
        const target = this.comments.filter(x => x.id === id);
        if (target.length === 1) {
          target[0].loadNewData(comment);
        } else if (target.length > 1) {
          this.log.error(
            'Multiple comments with the same ID - this should never happen! Conversation ID: ' +
              comment.conversationId +
              ' and Comment ID: ' +
              comment.id
          );
        } else {
          this.comments.push(comment);
          this.newCommentDataDate = new Date();
        }
      }
    }
  }

  private subscribeToComments() {
    this.infinite$ = this.infinite.subscribe(async data => {
      this.log.debug('Acquired comment data. Reply ID: ' + this.replyTo, data);
      this.hasData = !!data.length;
      this.gettingCommentBatch = false;
      await Promise.resolve(null);
      this.parseNewCommentData(data);
      this.acquireAvatars(data);
      if (this.infiniteScroll) {
        this.infiniteScroll.target.complete();
        this.infiniteScroll = null;
      }
    });
  }

  ngOnDestroy() {}
}
