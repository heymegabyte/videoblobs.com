import { DebounceTimes, UserPlayDTO } from '@base/constants';
import { DisableMethodLogger, Service } from '@base/core/decorators/service.decorator';
import { Subject, combineLatest, zip } from 'rxjs';
import { debounceTime, flatMap, map, mergeMap, scan, tap, throttleTime } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { MustLogIn } from '@base/core/decorators/must-log-in.decorator';
import { PublicUser } from '@base/core/services/public-user.service';
import { User } from '@base/core/user.static';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class UserHistoryService {
  static mediaEnd = false;

  constructor(private db: AngularFirestore, private log: LoggerService) {
    this.log.init('UserHistoryService initialized');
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

  public getMediaBatch(offset, uid: string) {
    return this.db
      .collection('users')
      .doc(uid)
      .collection('plays', ref =>
        ref
          .orderBy('time', 'desc')
          .startAfter(offset)
          .limit(environment.limits.media)
      )
      .valueChanges()
      .pipe(
        flatMap((x: UserPlayDTO[]) => {
          const mapped = x.map(z =>
            this.db
              .collection('media')
              .doc(z.media_id)
              .snapshotChanges()
          );
          return combineLatest(mapped).pipe(
            debounceTime(333),
            tap(arr => (arr.length ? null : (UserHistoryService.mediaEnd = true))),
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
    if (UserHistoryService.mediaEnd) {
      return false;
    }
    const startAfter = items[items.length - 1].doc;
    return offset$.next(startAfter);
  }
}
