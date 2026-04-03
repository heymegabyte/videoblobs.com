import { Component, Input, OnDestroy } from '@angular/core';
import { User, UserProxy } from '@base/core/user.static';

import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { PublicUser } from '@base/core/services/public-user.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-following-modal',
  templateUrl: './following-modal.component.html',
  styleUrls: ['./following-modal.component.scss']
})
export class FollowingModalComponent implements OnDestroy {
  @Input() public user: typeof PublicUser | UserProxy = User;
  public segment = 'default';

  constructor(private components: ComponentService) {}

  public async close() {
    await this.components.dismissModal();
  }

  public get title() {
    let val = 'FollowingModal.Title';
    if (this.user) {
      val = val + 'OtherUser';
    }
    const followers = this.user.tracking && this.user.tracking.followers ? this.user.tracking.followers : 0;
    if (followers === 0 || followers > 1) {
      val = val + 'Plural';
    }
    return val;
  }

  public get titleParams() {
    console.log(this.user);
    return {
      count: this.user.tracking && this.user.tracking.followers ? this.user.tracking.followers : 0,
      user: this.user.username ? this.user.username : 'Unknown'
    };
  }

  ngOnDestroy() {}
}
