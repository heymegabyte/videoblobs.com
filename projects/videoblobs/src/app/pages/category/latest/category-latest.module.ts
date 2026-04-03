import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { CategoryLatestPage } from '@base/pages/category/latest/category-latest.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: CategoryLatestPage }]),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [CategoryLatestPage]
})
export class CategoryLatestPageModule {}
