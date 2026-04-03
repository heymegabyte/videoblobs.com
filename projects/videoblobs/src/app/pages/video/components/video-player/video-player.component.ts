import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { FavoriteService } from '@base/core/services/favorite.service';
import { ImageService } from '@base/core/services/image.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { MediaComponent } from '@base/core/bases/media-component.base';
import { VideoService } from '@base/features/video/services/video.service';

@Component({
  selector: 'app-video-player',
  templateUrl: './video-player.component.html',
  styleUrls: ['./video-player.component.scss']
})
export class VideoPlayerComponent extends MediaComponent implements OnInit {
  @Input() media: MediaItem;
  @ViewChild('video', { static: true }) video: ElementRef;

  constructor(
    public favorites: FavoriteService,
    public image: ImageService,
    public translate: TranslateService,
    public videoService: VideoService
  ) {
    super(favorites, translate);
  }

  ngOnInit() {
    const src = this.videoService.acquireSrc(this.media);
    if (src !== this.videoService.miniPlayerSrc) {
      this.videoService.initPlayer(this.video.nativeElement, this.media);
    }
  }
}
