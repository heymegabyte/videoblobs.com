import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { SharedModule } from '@base/shared/shared.module';
import { UserFavoritesPage } from '@base/pages/user/favorites/user-favorites.page';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';
import { UnavailableAnimationModule } from '@base/features/animations/unavailable-animation/unavailable-animation.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    RouterModule.forChild([{ path: '', component: UserFavoritesPage }]),
    SharedModule,
    UnavailableAnimationModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [UserFavoritesPage]
})
export class UserFavoritesPageModule {}
