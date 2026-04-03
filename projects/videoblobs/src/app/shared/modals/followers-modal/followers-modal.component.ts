import { Component, Input, OnDestroy } from '@angular/core';

import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { PublicUser } from '@base/core/services/public-user.service';
import { User, UserProxy } from '@base/core/user.static';

@AutoUnsubscribe()
@Component({
  selector: 'app-followers-modal',
  templateUrl: './followers-modal.component.html',
  styleUrls: ['./followers-modal.component.scss']
})
export class FollowersModalComponent implements OnDestroy {
  @Input() public user: UserProxy | typeof PublicUser = User;
  public segment = 'default';

  constructor(private components: ComponentService) {}

  public async close() {
    await this.components.dismissModal();
  }

  public get title() {
    let val = 'FollowersModal.Title';
    if (this.user) {
      val = val + 'OtherUser';
    }
    if (this.user.followers === 0 || this.user.followers > 1) {
      val = val + 'Plural';
    }
    return val;
  }

  public get titleParams() {
    return {
      count: this.user.tracking && this.user.tracking.followers ? this.user.tracking.followers : 0,
      user: this.user.username ? this.user.username : 'Unknown'
    };
  }

  ngOnDestroy() {}
}
