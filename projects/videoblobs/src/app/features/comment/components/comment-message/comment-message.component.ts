import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';

import { CommentMessage } from '@base/features/comment/comment.model';
import { CommentOptionsPopoverComponent } from '@base/shared/popovers/comment-options-popover/comment-options-popover.component';
import { CommentService } from '@base/features/comment/comment.service';
import { ComponentService } from '@base/core/services/component.service';
import { environment } from '@environment';
import { LanguageService } from '@base/core/services/language.service';
import { MustLogIn } from '@base/core/decorators/must-log-in.decorator';
import { User } from '@base/core/user.static';
import { UserCommentVote } from '@base/constants';
import { Util } from '@base/core/services/util.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-comment-message',
  templateUrl: './comment-message.component.html',
  styleUrls: ['./comment-message.component.scss']
})
export class CommentMessageComponent implements OnDestroy, OnInit {
  @Input() public comment: CommentMessage;
  @Input() public conversationId: string;
  @Input() public parentSubscribed = false;
  @Input() public replyLevel: number;
  public downvoted = false;
  public editting = false;
  public showCommentPost = false;
  public viewReplies = false;
  public upvoted = false;
  public user = User;
  public userVoteData$;

  constructor(private comments: CommentService, private components: ComponentService) {}

  ngOnInit() {
    if (this.replyLevel < 2 && this.comment.replies < 4) {
      this.viewReplies = true;
    }
    this.userVoteData$ = this.comments.userVoteData(this.comment).subscribe(
      (data: UserCommentVote) => {
        if (data) {
          if (typeof data.downvote === 'boolean') {
            this.downvoted = data.downvote;
          }
          if (typeof data.upvote === 'boolean') {
            this.upvoted = data.upvote;
          }
        }
      },
      () => {
        // User.uid no longer available
      }
    );
  }

  public get avatarSrc() {
    const publicUser = Util.publicUsers[this.comment.uuid];
    if (publicUser && publicUser.photoURL) {
      return publicUser.photoURL;
    } else {
      return environment.images.unknownAvatar;
    }
  }

  public get canEdit() {
    return this.user && this.comment.uuid === this.user.uid && !this.comment.deleted;
  }

  @MustLogIn()
  public async deleteComment() {
    this.comment.deleted = true;
    this.comment.deleteTime = new Date();
    await this.comments.delete(this.comment);
  }

  @MustLogIn()
  public async downvote() {
    this.downvoted = !this.downvoted;
    if (this.upvoted && this.downvoted) {
      this.upvoted = false;
      this.comment.rating--;
    }
    if (this.downvoted) {
      this.comment.rating--;
    } else {
      this.comment.rating++;
    }
    await this.comments.vote(this.comment, this.downvoted, this.upvoted);
  }

  @MustLogIn()
  public async follow() {
    const follow = User.following[this.comment.uuid];
    let status = true;
    if (follow && follow.status) {
      status = false;
    }
    User.following[this.comment.uuid] = {
      status,
      time: new Date().getTime()
    };
  }

  public get following() {
    const follow = User.following[this.comment.uuid];
    return follow && follow.status;
  }

  public async openOptions(event: MouseEvent) {
    await this.components.popover(event, CommentOptionsPopoverComponent, 'popover-background-primary', {
      messageComponent: this
    });
  }

  public get pointsParams() {
    if (this.comment && this.comment.rating) {
      return {
        rating: this.comment.rating
      };
    } else {
      return {};
    }
  }

  public get ratingColor() {
    if (this.comment.rating > 4) {
      return 'success';
    } else if (this.comment.rating < -4) {
      return 'danger';
    } else {
      return 'primary';
    }
  }

  public get repliesParams() {
    return {
      replies: this.comment.replies
    };
  }

  @MustLogIn()
  public reply() {
    this.showCommentPost = !this.showCommentPost;
  }

  public async subscribe() {
    await this.comments.subscribe(this.comment);
  }

  public get subscribed() {
    return this.comments.checkIfSubscribed(this.comment);
  }

  public get unknownUser() {
    const publicUser = Util.publicUsers[this.comment.uuid];
    return !publicUser || !publicUser.username;
  }

  @MustLogIn()
  public async upvote() {
    this.upvoted = !this.upvoted;
    if (this.upvoted && this.downvoted) {
      this.downvoted = false;
      this.comment.rating++;
    }
    if (this.upvoted) {
      this.comment.rating++;
    } else {
      this.comment.rating--;
    }
    await this.comments.vote(this.comment, this.downvoted, this.upvoted);
  }

  public get username() {
    const publicUser = Util.publicUsers[this.comment.uuid];
    if (publicUser && publicUser.username) {
      return publicUser.username;
    } else {
      return LanguageService.unknownUser; // TODO: Translate all 'Unknown User' occurences
    }
  }

  ngOnDestroy() {}
}
