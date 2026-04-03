import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs/operators';

import { ActionSheetModel } from '@base/core/models/action-sheet.model';
import { ComponentService } from '@base/core/services/component.service';
import { FollowersModalComponent } from '@base/shared/modals/followers-modal/followers-modal.component';
import { FollowingModalComponent } from '@base/shared/modals/following-modal/following-modal.component';
import { User } from '@base/core/user.static';

@Component({
  selector: 'app-user-tabs',
  templateUrl: 'user-tabs.page.html',
  styleUrls: ['user-tabs.page.scss']
})
export class UserTabsPage {
  constructor(
    private components: ComponentService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService
  ) {
    // TODO check if UID is slug on init and change history to match if appropriate
  }

  public async openActionSheet() {
    this.route.params.pipe(take(1)).subscribe(async params => {
      const otherUser = params.uid === User.slug ? '' : 'OtherUser';
      const user = params.uid === User.slug ? '' : params.uid;
      const actionSheetModel = new ActionSheetModel();
      actionSheetModel.title = await this.translate.get('UserTabs.ActionSheetTitle' + otherUser, { user }).toPromise();
      actionSheetModel.message = await this.translate
        .get('UserTabs.ActionSheetMessage' + otherUser, { user })
        .toPromise();
      actionSheetModel.options = [
        {
          icon: 'people',
          title: await this.translate.get('UserTabs.ActionSheetFollowers' + otherUser, { user }).toPromise(),
          handler: async () => {
            await Promise.all([
              this.components.modal(FollowersModalComponent, { user }),
              this.components.dismissActionSheet()
            ]);
          }
        },
        {
          icon: 'paw',
          title: await this.translate.get('UserTabs.ActionSheetFollowing' + otherUser, { user }).toPromise(),
          handler: async () => {
            await Promise.all([
              this.components.modal(FollowingModalComponent, { user }),
              this.components.dismissActionSheet()
            ]);
          }
        },
        {
          icon: 'sync',
          title: await this.translate.get('UserTabs.ActionSheetPlaylists' + otherUser, { user }).toPromise(),
          handler: async () => {
            await Promise.all([
              this.router.navigate(['user', params.uid, 'playlists']),
              this.components.dismissActionSheet()
            ]);
          }
        },
        {
          icon: 'close',
          title: await this.translate.get('UserTabs.ActionSheetCancel').toPromise(),
          style: 'cancel',
          handler: () => {}
        }
      ];
      await this.components.actionSheet(actionSheetModel);
    });
  }
}
