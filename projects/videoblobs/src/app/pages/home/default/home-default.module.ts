import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { BearAnimationModule } from '@base/features/animations/bear-animation/bear-animation.module';
import { HomeDefaultPage } from '@base/pages/home/default/home-default.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';

@NgModule({
  imports: [
    BearAnimationModule,
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: HomeDefaultPage }]),
    SharedModule,
    VideoModule
  ],
  declarations: [HomeDefaultPage]
})
export class HomeDefaultPageModule {}
