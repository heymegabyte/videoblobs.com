import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@base/shared/shared.module';
import { UnavailableAnimationModule } from '@base/features/animations/unavailable-animation/unavailable-animation.module';
import { UserHistoryPage } from '@base/pages/user/history/user-history.page';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    RouterModule.forChild([{ path: '', component: UserHistoryPage }]),
    SharedModule,
    UnavailableAnimationModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [UserHistoryPage]
})
export class UserHistoryPageModule {}
