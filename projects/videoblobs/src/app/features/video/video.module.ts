import { NgModule } from '@angular/core';

import { NumberSuffixPipe } from '@base/features/video/number-suffix.pipe';
import { VideoBlockComponent } from '@base/features/video/components/video-block/video-block.component';
import { VideoGridComponent } from '@base/features/video/components/video-grid/video-grid.component';
import { VideoGridSliderComponent } from '@base/features/video/components/video-grid-slider/video-grid-slider.component';
import { VideoListingComponent } from '@base/features/video/components/video-listing/video-listing.component';
import { VideoResultComponent } from '@base/features/video/components/video-result/video-result.component';
import { VideoStatsComponent } from '@base/features/video/components/video-stats/video-stats.component';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  declarations: [
    NumberSuffixPipe,
    VideoBlockComponent,
    VideoGridComponent,
    VideoGridSliderComponent,
    VideoListingComponent,
    VideoResultComponent,
    VideoStatsComponent
  ],
  imports: [SharedModule],
  exports: [
    NumberSuffixPipe,
    VideoBlockComponent,
    VideoGridComponent,
    VideoGridSliderComponent,
    VideoListingComponent,
    VideoResultComponent,
    VideoStatsComponent
  ],
  entryComponents: []
})
export class VideoModule {}
