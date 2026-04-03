import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { SharedModule } from '@base/shared/shared.module';
import { UserPlaylistsPage } from '@base/pages/user/playlists/user-playlists.page';
import { VideoModule } from '@base/features/video/video.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    RouterModule.forChild([{ path: '', component: UserPlaylistsPage }]),
    SharedModule,
    VideoModule
  ],
  declarations: [UserPlaylistsPage]
})
export class UserPlaylistsPageModule {}
