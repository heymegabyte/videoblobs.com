import { Injectable, NgZone, Inject } from '@angular/core';
import { OfflineThread, TrackingEvent } from '@base/constants';
import { filter, flatMap, map, take, takeUntil, takeWhile } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { LoggerService } from '@base/core/services/logger.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { Offline } from '@base/core/decorators/offline.decorator';
import { OfflineService } from '@base/core/services/offline.service';
import { Subject } from 'rxjs';
import { TrackingService } from '@base/core/services/tracking.service';
import { User } from '@base/core/user.static';
import { UserService } from '@base/core/services/user.service';
import { environment } from '@environment';

declare let shaka;

@Injectable({
  providedIn: 'root'
})
export class VideoService {
  public static miniPlayerLoad = new Subject<any>();
  public static miniPlayerMove = new Subject();
  public static miniPlayerReset = new Subject();

  public miniPlayerSrc;
  public player: any;
  public playerMedia: MediaItem;
  public players = [];
  public videoPlayerParent: HTMLElement;

  constructor(
    private db: AngularFirestore,
    private log: LoggerService,
    private tracking: TrackingService,
    @Inject('Window') private window: Window,
    private zone: NgZone
  ) {
    shaka.polyfill.installAll();
  }

  public acquireSrc(media: MediaItem) {
    if (media.supportsDash) {
    } else {
      return environment.url.media + '/' + media.id + '.mp4';
    }
  }

  public async getVideoMeta(urlTitle: string): Promise<any> {
    return new Promise((resolve, reject) => {
      if (OfflineService.online) {
        this.streamVideoMeta(urlTitle)
          .pipe(take(1))
          .subscribe((media: MediaItem) => {
            resolve(media);
          });
      } else {
        return {
          offline: true
        };
      }
    });
  }

  public initPlayer(video: HTMLMediaElement, media: MediaItem) {
    this.zone.runOutsideAngular(async () => {
      this.log.debug('Initializing player', media);
      if (this.player) {
        this.players.push(this.player);
        this.pausePlayers();
      }
      this.player = new shaka.Player(video);
      this.playerMedia = media;
      if (!environment.production) {
        this.window['player'] = this.player;
      }
      this.player.addEventListener('error', this.onErrorEvent);
      try {
        const src = this.acquireSrc(media);
        // Added play before player.load because there is an error when the poster is a 404
        try {
          this.addPlay(media);
        } catch (e) {
          this.log.error('Failed to addPlay for ' + media.title, e);
        }
        await this.player.load(src);
        this.player.getMediaElement().addEventListener('ended', () => {
          this.addFinish(media);
        });
        this.log.info('Video successfully loaded');
      } catch (e) {
        this.log.error('Error loading video manifest', e);
      }
    });
  }

  public moveToMiniPlayer() {
    this.log.debug('Moving to mini player');
    this.miniPlayerSrc = this.player.getMediaElement().src;
    VideoService.miniPlayerLoad.next(this.player);
  }

  public pausePlayers() {
    for (const player of this.players) {
      const element = player.getMediaElement();
      if (element) {
        element.pause();
      }
    }
  }

  public streamVideoMeta(urlTitle: string) {
    return OfflineService.online$.pipe(
      filter(online => !!online),
      flatMap(() =>
        this.db
          .collection('media', ref => ref.where('urlTitle', '==', encodeURIComponent(urlTitle)).limit(1))
          .snapshotChanges()
          .pipe(
            takeUntil(OfflineService.nowOffline$),
            map(collection => {
              const data: any = collection[0].payload.doc.data();
              data.id = collection[0].payload.doc.id;
              data.doc = collection[0].payload.doc;
              const media = new MediaItem(data);
              return media;
            })
          )
      )
    );
  }

  private async addFinish(media: MediaItem) {
    this.log.debug('Finished playing ' + media.title);
    const finishes = media.finishes ? media.finishes + 1 : 1;
    await this._addFinish(media.id, finishes);
    this.tracking.event(
      TrackingEvent.FinishPlaying,
      {
        event_category: media.categoryTitle,
        event_label: media.title
      },
      false
    );
  }

  @Offline(null, true, null, false, OfflineThread.MediaUpdates, 1000)
  private async _addFinish(id: string, finishes: number) {
    await this.db
      .collection('media')
      .doc(id)
      .update({
        finishes
      });
  }

  private async addPlay(media: MediaItem) {
    const plays = media.plays ? media.plays + 1 : 1;
    this.log.debug('Updating plays for ' + media.title + ' to ' + plays);
    await this._addPlay(media.id, plays);
    this.tracking.viewItem(media.id, media.title, media.categoryTitle, media.urlTitle, true);
    UserService.userLoaded
      .pipe(
        filter(loaded => loaded),
        take(1)
      )
      .subscribe(() => {
        User.tracking.plays = User.tracking.plays + 1;
      });
  }

  @Offline(null, true, null, false, OfflineThread.MediaUpdates, 1000)
  private async _addPlay(id: string, plays: number) {
    await this.db
      .collection('media')
      .doc(id)
      .update({
        plays
      });
  }

  private onErrorEvent(event) {
    this.log.error('Error with Shaka video player', event);
  }
}
