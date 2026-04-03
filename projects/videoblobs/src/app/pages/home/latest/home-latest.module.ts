import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { HomeLatestPage } from '@base/pages/home/latest/home-latest.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: HomeLatestPage }]),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [HomeLatestPage]
})
export class HomeLatestPageModule {}
