import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { HomePopularPage } from '@base/pages/home/popular/home-popular.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: HomePopularPage }]),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [HomePopularPage]
})
export class HomePopularPageModule {}
