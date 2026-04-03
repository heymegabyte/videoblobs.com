import { Component } from '@angular/core';

import { CommentService } from '@base/features/comment/comment.service';
import { ComponentService } from '@base/core/services/component.service';
import { CommentSort } from '@base/constants';

@Component({
  selector: 'app-comment-sort-popover',
  templateUrl: './comment-sort-popover.component.html',
  styleUrls: ['./comment-sort-popover.component.scss']
})
export class CommentSortPopoverComponent {
  public CommentSort = CommentSort;

  constructor(private comments: CommentService, private components: ComponentService) {}

  public async close() {
    await this.components.dismissPopover();
  }

  public orderBy(filter: CommentSort) {
    this.comments.orderBy(filter);
  }
}
