import { Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';

import { MediaItem } from '@base/core/models/media-item.model';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { VideoService } from '@base/features/video/services/video.service';

@AutoUnsubscribe()
@Component({
  selector: 'app-mini-player',
  templateUrl: './mini-player.component.html',
  styleUrls: ['./mini-player.component.scss']
})
export class MiniPlayerComponent implements OnDestroy, OnInit {
  @ViewChild('miniPlayer', { static: true }) public miniPlayer: ElementRef;
  @Output() readonly displayChange = new EventEmitter();
  public closed = true;
  public closing = false;
  public media: MediaItem;
  public miniPlayerLoad$;
  public miniPlayerMove$;
  public miniPlayerReset$;
  public video: any;

  constructor(private renderer: Renderer2, private videoService: VideoService) {}

  ngOnInit() {
    this.miniPlayerLoad$ = VideoService.miniPlayerLoad.subscribe(player => {
      if (player) {
        this.video = player.getMediaElement();
        if (this.video) {
          this.renderer.removeAttribute(this.video, 'controls');
          this.renderer.appendChild(this.miniPlayer.nativeElement, this.video);
          this.media = this.videoService.playerMedia;
          this.open();
        }
      }
    });
    this.miniPlayerMove$ = VideoService.miniPlayerMove.subscribe(videoPlayerElement => {
      // const video = this.miniPlayer.nativeElement.children[1];
      this.renderer.setAttribute(this.video, 'controls', '');
      this.renderer.appendChild(videoPlayerElement, this.video);
      this.video.play();
      this.close();
    });
    this.miniPlayerReset$ = VideoService.miniPlayerReset.subscribe(() => {
      if (this.video) {
        this.renderer.setAttribute(this.video, 'controls', '');
        this.renderer.appendChild(this.videoService.videoPlayerParent, this.video);
      }
      this.close();
    });
  }

  public closePlayer() {
    this.video.pause();
    this.closing = true;
    this.delayedClose();
  }

  private close() {
    this.displayChange.emit('none');
    this.closed = true;
    this.closing = false;
  }

  @Timeout(1000)
  private delayedClose() {
    this.close();
  }

  private open() {
    this.displayChange.emit('block');
    this.closed = false;
    this.closing = false;
  }

  ngOnDestroy() {}
}
