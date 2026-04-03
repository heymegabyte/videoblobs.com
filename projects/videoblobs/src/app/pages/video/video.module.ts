import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { CommentModule } from '@base/features/comment/comment.module';
import { LinkifyPipe } from '@base/pages/video/pipes/linkify.pipe';
import { SharedModule } from '@base/shared/shared.module';
import { VideoButtonsComponent } from '@base/pages/video/components/video-buttons/video-buttons.component';
import { VideoDescriptionComponent } from '@base/pages/video/components/video-description/video-description.component';
import { VideoMetaComponent } from '@base/pages/video/components/video-meta/video-meta.component';
import { VideoModule } from '@base/features/video/video.module';
import { VideoPlayerComponent } from '@base/pages/video/components/video-player/video-player.component';
import { VideoPage } from '@base/pages/video/video.page';
import { WaitingAnimationModule } from '@base/features/animations/waiting-animation/waiting-animation.module';

const routes: Routes = [
  {
    path: '',
    component: VideoPage
  }
];

@NgModule({
  declarations: [
    LinkifyPipe,
    VideoButtonsComponent,
    VideoDescriptionComponent,
    VideoMetaComponent,
    VideoPage,
    VideoPlayerComponent
  ],
  imports: [
    CommentModule,
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes),
    SharedModule,
    VideoModule,
    WaitingAnimationModule
  ],
  entryComponents: []
})
export class VideoPageModule {}
