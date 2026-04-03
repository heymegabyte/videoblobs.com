import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { SearchPage } from '@base/pages/search/search.page';
import { SharedModule } from '@base/shared/shared.module';
import { UnavailableAnimationModule } from '@base/features/animations/unavailable-animation/unavailable-animation.module';
import { VideoModule } from '@base/features/video/video.module';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

const routes: Routes = [
  {
    path: '',
    component: SearchPage
  }
];

@NgModule({
  imports: [
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes),
    SharedModule,
    UnavailableAnimationModule,
    VideoModule,
    WaitingAnimationModule
  ],
  declarations: [SearchPage]
})
export class SearchPageModule {}
