import { DisableMethodLogger, Service } from '@base/core/decorators/service.decorator';
import { Subject, zip, combineLatest } from 'rxjs';
import { debounceTime, map, mergeMap, scan, tap, throttleTime } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { DebounceTimes } from '@base/constants';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { MustLogIn } from '@base/core/decorators/must-log-in.decorator';
import { Offline } from '../decorators/offline.decorator';
import { PublicUser } from '@base/core/services/public-user.service';
import { User } from '@base/core/user.static';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  public static heartAnimation = new Subject();
  static mediaEnd = false;

  constructor(private db: AngularFirestore, private log: LoggerService) {
    this.log.init('FavoriteService initialized');
  }

  @DisableMethodLogger()
  public isFavorite(id: string) {
    return User.favorites[id] && User.favorites[id].status;
  }

  public getInfiniteList(offset, uid: string) {
    const batchMap = this.getMediaBatchMap(offset, uid);
    return batchMap.pipe(
      map(v => {
        const arr = Object.values(v);
        return arr;
      })
    );
  }

  private getMediaBatch(offset, uid: string) {
    const favorites = PublicUser.favorites;
    const sorted = Object.keys(favorites)
      .filter(key => favorites[key].status)
      .sort((a, b) => {
        return favorites[a].sort - favorites[b].sort;
      });
    const indexOf = sorted.indexOf(offset);
    const index = indexOf === -1 ? 0 : indexOf;
    const batch = sorted.slice(index, index + environment.limits.media).map(key => {
      return this.db
        .collection('media')
        .doc(key)
        .snapshotChanges();
    });
    return combineLatest(batch).pipe(
      debounceTime(333),
      tap(arr => (arr.length ? null : (FavoriteService.mediaEnd = true))),
      map(arr => {
        return arr.reduce((acc, cur) => {
          const id = cur.payload.id;
          const data: any = cur.payload.data();
          data.id = id;
          const item = new MediaItem(data);
          return { ...acc, [id]: item };
        }, {});
      })
    );
  }

  private getMediaBatchMap(offset$, uid: string) {
    return offset$.pipe(
      throttleTime(500),
      mergeMap(n => {
        return this.getMediaBatch(n, uid);
      }),
      scan((acc, batch) => {
        return { ...acc, ...batch };
      }, {})
    );
  }

  public nextMediaBatch(offset$, items) {
    if (FavoriteService.mediaEnd) {
      return false;
    }
    const startAfter = items[items.length - 1].doc;
    return offset$.next(startAfter);
  }

  @MustLogIn('FavoritesPage.MustBeLoggedIn')
  public async toggleFavorite(media: MediaItem) {
    if (!media.id) {
      return;
    }
    let favorites = media.favorites ? media.favorites : 0;
    let maxSort = Math.max.apply(
      Math,
      Object.keys(User.favorites).map(key => User.favorites[key].sort)
    );
    if (!isFinite(maxSort)) {
      maxSort = 0;
    }
    if (this.isFavorite(media.id)) {
      User.favorites[media.id] = {
        status: false,
        sort: User.favorites[media.id] && User.favorites[media.id].sort ? User.favorites[media.id].sort : maxSort + 1
      };
      User.tracking.favorites--;
      media.favorites--;
      if (favorites > 0) {
        favorites--;
      }
    } else {
      FavoriteService.heartAnimation.next();
      User.favorites[media.id] = {
        status: true,
        sort: maxSort + 1
      };
      User.tracking.favorites++;
      media.favorites++;
      favorites++;
    }
    await this._toggleFavorite(media.id, media.favorites);
  }

  @Offline(null, true)
  private async _toggleFavorite(id: string, favorites: number) {
    await this.updateFavorites(id, favorites);
  }

  @Debounce(DebounceTimes.MediaFavoriteCountUpdate)
  private async updateFavorites(id: string, favorites: number) {
    try {
      await this.db
        .collection('media')
        .doc(id)
        .update({
          favorites
        });
    } catch (e) {
      this.log.error('Failed to add to favorites count of media:', e);
    }
  }
}
