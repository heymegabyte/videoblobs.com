import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { CommentService } from '@base/features/comment/comment.service';
import { CommentMessage } from '@base/features/comment/comment.model';
import { MustLogIn } from '@base/core/decorators/must-log-in.decorator';

@Component({
  selector: 'app-comment-reply',
  templateUrl: './comment-reply.component.html',
  styleUrls: ['./comment-reply.component.scss']
})
export class CommentReplyComponent implements OnInit {
  @Input() private comment: CommentMessage;
  @Input() private conversationId: string;
  @Input() public editMode = false;
  @Input() public parentSubscribed = false;
  @Input() private replyTo: string;
  @Output() public commentPosted = new EventEmitter();
  public message: string;
  public previousMessage: string;
  public submitting = false;
  public subscribe = true;

  constructor(private comments: CommentService) {}

  ngOnInit() {
    if (this.comment && this.comment.message) {
      this.previousMessage = this.comment.message;
      this.message = this.comment.message;
    }
  }

  public get editPlaceholderParams() {
    if (this.previousMessage) {
      return {
        message: this.previousMessage
      };
    } else {
      return {};
    }
  }

  public get isReply() {
    return this.conversationId !== this.replyTo;
  }

  @MustLogIn()
  public async submitComment() {
    this.submitting = true;
    const comment = await this.comments.post(this.conversationId, this.message, this.replyTo);
    this.submitting = false;
    this.commentPosted.emit();
    if (this.subscribe) {
      await this.comments.subscribe(comment);
    }
  }

  public async submitEdit() {
    this.submitting = true;
    this.comment.message = this.message;
    await this.comments.edit(this.comment);
    this.submitting = false;
    this.commentPosted.emit();
    if (this.subscribe) {
      await this.comments.subscribe(this.comment);
    }
  }

  public get validComment() {
    return this.message && this.message.length > 0;
  }
}
