import { NgModule } from '@angular/core';

import { CommentCardComponent } from '@base/features/comment/components/comment-card/comment-card.component';
import { CommentListComponent } from '@base/features/comment/components/comment-list/comment-list.component';
import { CommentMessageComponent } from '@base/features/comment/components/comment-message/comment-message.component';
import { CommentPipe } from '@base/features/comment/comment.pipe';
import { CommentReplyComponent } from '@base/features/comment/components/comment-reply/comment-reply.component';
import { CommentTimePipe } from '@base/features/comment/comment-time.pipe';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  declarations: [
    CommentCardComponent,
    CommentListComponent,
    CommentMessageComponent,
    CommentPipe,
    CommentReplyComponent,
    CommentTimePipe
  ],
  imports: [SharedModule],
  exports: [
    CommentCardComponent,
    CommentListComponent,
    CommentMessageComponent,
    CommentPipe,
    CommentReplyComponent,
    CommentTimePipe
  ]
})
export class CommentModule {}
