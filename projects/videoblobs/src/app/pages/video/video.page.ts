import { Component, ElementRef, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { filter, take } from 'rxjs/operators';

import { ActivatedRoute } from '@angular/router';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { DataService } from '@base/core/services/data.service';
import { LoggerService } from '@base/core/services/logger.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { OfflineService } from '@base/core/services/offline.service';
import { Platform } from '@ionic/angular';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { Util } from '@base/core/services/util.service';
import { VideoService } from '@base/features/video/services/video.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-video',
  templateUrl: './video.page.html',
  styleUrls: ['./video.page.scss']
})
export class VideoPage implements OnDestroy {
  @ViewChild('videoPlayer', { read: ElementRef, static: false }) videoPlayer;
  public media: MediaItem;
  public media$;

  constructor(
    private log: LoggerService,
    private renderer: Renderer2,
    private platform: Platform,
    private route: ActivatedRoute,
    private videoService: VideoService
  ) {}

  ionViewWillEnter() {
    if (DataService.mediaClicked) {
      this.media = DataService.mediaClicked;
      delete DataService.mediaClicked;
      this.onMediaLoad();
    } else {
      this.route.params.pipe(take(1)).subscribe(async params => {
        this.log.debug('Video page route params acquired', params);
        this.media = await this.videoService.getVideoMeta(params.video);
        this.log.debug('Acquired initial video metadata', this.media);
        if (!this.media.offline) {
          this.onMediaLoad();
        } else {
          OfflineService.backOnline$.subscribe(() => {
            this.ionViewWillEnter();
          });
        }
      });
    }
  }

  public onMediaLoad() {
    this.handleMiniPlayer();
    this.media$ = this.videoService.streamVideoMeta(this.media.urlTitle).subscribe(data => {
      this.log.debug('Acquired video metadata', data);
      this.media = data;
    });
  }

  public get showSideAd() {
    return this.platform.width() > 480;
  }

  public get sidebarAdType() {
    const width = this.platform.width();
    if (width > 814) {
      return 'rectangle';
    } else {
      return 'skyscraper';
    }
  }

  public get videoPlayerMaxHeight() {
    const scrollbarWidth = Util.scrollbarWidth;
    const videoWidth = this.platform.width() - scrollbarWidth;
    return (videoWidth * 9) / 16 + 'px';
  }

  private async handleMiniPlayer() {
    const src = this.videoService.acquireSrc(this.media);
    this.movePlayer(src);
  }
  @Timeout()
  private movePlayer(src: string) {
    if (this.videoService.miniPlayerSrc === src) {
      this.log.debug('Moving miniplayer');
      VideoService.miniPlayerMove.next(this.videoPlayer.nativeElement);
      if (
        this.videoPlayer.nativeElement &&
        this.videoPlayer.nativeElement.children &&
        this.videoPlayer.nativeElement.children.length > 1
      ) {
        this.renderer.removeChild(this.videoPlayer.nativeElement, this.videoPlayer.nativeElement.children[0]);
      }
    } else if (this.videoService.miniPlayerSrc) {
      this.log.debug('Resetting miniplayer');
      VideoService.miniPlayerReset.next();
    }
    this.videoService.videoPlayerParent = this.videoPlayer.nativeElement;
  }

  ionViewWillLeave() {
    this.videoService.moveToMiniPlayer();
  }

  ngOnDestroy() {}
}
