import { Directive } from '@angular/core';

import { VideoService } from '@base/features/video/services/video.service';

@Directive({
  selector: '[appMiniPlayer]'
})
export class MiniPlayerDirective {
  constructor(private videoService: VideoService) {
    const player = this.videoService.player;
    if (player && player.getMediaElement()) {
      const element = player.getMediaElement();
      if (element && !element.paused) {
        this.videoService.moveToMiniPlayer();
      }
    }
  }
}
