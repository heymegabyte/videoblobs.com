import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { CategoryPopularPage } from '@base/pages/category/popular/category-popular.page';
import { SharedModule } from '@base/shared/shared.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: CategoryPopularPage }]),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [CategoryPopularPage]
})
export class CategoryPopularPageModule {}
