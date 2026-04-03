import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { HomeTrendingPage } from '@base/pages/home/trending/home-trending.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: HomeTrendingPage }]),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [HomeTrendingPage]
})
export class HomeTrendingPageModule {}
