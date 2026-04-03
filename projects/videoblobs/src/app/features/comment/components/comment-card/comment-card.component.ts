import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';

import { CommentSortPopoverComponent } from '@base/shared/popovers/comment-sort-popover/comment-sort-popover.component';
import { CommentService } from '@base/features/comment/comment.service';
import { ComponentService } from '@base/core/services/component.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-comment-card',
  templateUrl: './comment-card.component.html',
  styleUrls: ['./comment-card.component.scss']
})
export class CommentCardComponent implements OnDestroy, OnInit {
  @Input() public conversationId: string;
  public commentsTotal = 0;
  public commentsTotal$;

  constructor(private comments: CommentService, private components: ComponentService) {}

  ngOnInit() {
    this.acquireCommentTotal();
  }

  public async openSortOptions(event: MouseEvent) {
    await this.components.popover(event, CommentSortPopoverComponent, 'popover-background-primary');
  }

  public async subscribe() {
    await this.comments.subscribe(this.comment);
    const subscribed = this.comments.checkIfSubscribed(this.comment);
    await this.components.toastTutorial(
      subscribed ? 'Comments.SuccessfullySubscribedToReplies' : 'Comments.SuccessfullyUnsubscribedFromReplies'
    );
  }

  public get subscribed() {
    return this.comments.checkIfSubscribed(this.comment);
  }

  private acquireCommentTotal() {
    this.commentsTotal$ = this.comments.acquireTotal(this.conversationId).subscribe(replies => {
      this.commentsTotal = replies;
    });
  }

  private get comment() {
    return {
      conversationId: this.conversationId,
      id: this.conversationId
    };
  }

  ngOnDestroy() {}
}
