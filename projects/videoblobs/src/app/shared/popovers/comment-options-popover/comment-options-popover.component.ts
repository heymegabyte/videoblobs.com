import { Component, Input } from '@angular/core';

import { ComponentService } from '@base/core/services/component.service';
import { User } from '@base/core/user.static';

@Component({
  selector: 'app-comment-options-popover',
  templateUrl: './comment-options-popover.component.html',
  styleUrls: ['./comment-options-popover.component.scss']
})
export class CommentOptionsPopoverComponent {
  @Input() messageComponent: any;

  constructor(private components: ComponentService) {}

  public async close() {
    await this.components.dismissPopover();
  }

  public get followParams() {
    return {
      user: this.messageComponent.username
    };
  }

  public get ownsComment() {
    return this.messageComponent.comment.uuid === User.uid;
  }
}
