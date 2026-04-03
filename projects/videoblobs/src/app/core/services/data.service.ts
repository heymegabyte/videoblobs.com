import { DataSort, IPInfo, PublicUserData } from '@base/constants';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, NgZone } from '@angular/core';
import { debounceTime, map, mergeMap, scan, take, tap, throttleTime } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { BehaviorSubject } from 'rxjs';
import { DatabaseMetaObject } from '@base/core/models/meta-object.model';
import { LoggerService } from '@base/core/services/logger.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { Memoize } from '@base/core/decorators/memoize.decorator';
import { PublicUserModel } from '@base/core/models/public-user.model';
import { Service } from '@base/core/decorators/service.decorator';
import { ShortLink } from '@base/core/models/short-link.model';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

const START_AFTER = 999999999;

@Service()
@Injectable({
  providedIn: 'root'
})
export class DataService {
  static mediaClicked: MediaItem;
  static mediaEnd = false;

  constructor(
    private db: AngularFirestore,
    private http: HttpClient,
    private log: LoggerService,
    private zone: NgZone
  ) {
    this.log.init('DataService initialized');
  }

  public post(...args: any) {
    // TODO Add typing
    const http: any = this.http;
    return http.post(...args);
  }

  public getInfiniteList(
    offset$,
    orderBy: DataSort = DataSort.Popular,
    category = '',
    limit = environment.limits.media
  ) {
    const batchMap = this.getMediaBatchMap(offset$, orderBy, category, limit);
    return batchMap.pipe(
      map(v => {
        const arr = Object.values(v);
        return arr;
      })
    );
  }

  public getList(
    orderBy: DataSort = DataSort.Popular,
    category = '',
    limit = environment.limits.grid
  ): Promise<MediaItem[]> {
    const defaultOffset$ = new BehaviorSubject(START_AFTER);
    return new Promise((resolve, reject) => {
      this.getInfiniteList(defaultOffset$, orderBy, category, limit)
        .pipe(take(1))
        .subscribe(
          (data: MediaItem[]) => {
            resolve(data);
          },
          error => {
            reject(error);
          }
        );
    });
  }

  private getMediaBatch(offset, orderBy: DataSort, category: string, limit: number) {
    return this.db
      .collection('media', ref => {
        let query = ref
          .orderBy(orderBy, 'desc')
          .startAfter(offset)
          .limit(limit);
        if (category) {
          query = query.where('category.name', '==', category);
        }
        return query;
      })
      .snapshotChanges()
      .pipe(
        debounceTime(333),
        // tap(arr => (arr.length ? null : (DataService.mediaEnd = true))),
        tap(arr => (arr.length < limit ? (DataService.mediaEnd = true) : null)),
        map(arr => {
          return arr.reduce((acc, cur) => {
            const id = cur.payload.doc.id;
            const data: any = cur.payload.doc.data();
            data.doc = cur.payload.doc;
            data.id = id;
            const item = new MediaItem(data);
            return { ...acc, [id]: item };
          }, {});
        })
      );
  }

  private getMediaBatchMap(offset$, orderBy: DataSort, category: string, limit: number) {
    return offset$.pipe(
      throttleTime(500),
      mergeMap(n => {
        return this.getMediaBatch(n, orderBy, category, limit);
      }),
      scan((acc, batch) => {
        return { ...acc, ...batch };
      }, {})
    );
  }

  public async getMeta(path: string): Promise<DatabaseMetaObject> {
    return await this.http
      .get<DatabaseMetaObject>(environment.endpoint.meta + '/' + Util.normalizeUrl(path))
      .toPromise();
  }

  public async getPublicUser(uid: string): Promise<PublicUserData> {
    const doc = await this.db
      .collection('users-public')
      .doc(uid)
      .ref.get();
    if (doc.exists) {
      const data: any = doc.data();
      return data;
    } else {
      const data: any = new PublicUserModel();
      return data;
    }
  }

  public getPublicUserBySlug(slug: string) {
    return this.db.collection('users-public', ref => ref.where('username', '==', slug).limit(1)).valueChanges();
  }

  @Memoize({ promise: true })
  public async locationDetails(): Promise<IPInfo> {
    try {
      if (environment.production) {
        return await this.http.get<IPInfo>(environment.endpoint.ipinfo).toPromise();
      } else {
        return {};
      }
    } catch (e) {
      return {};
    }
  }

  public async saveTokenData(token, data) {
    await this.db
      .collection('tokens')
      .doc(token)
      .set(data, { merge: true });
  }

  public async saveTokenUser(uid, token, data) {
    await this.db
      .collection('users')
      .doc(uid)
      .collection('tokens')
      .doc(token)
      .set(data, { merge: true });
  }

  public saveRecord(location: string, data: any, merge = true, uid?: string) {}

  public nextMediaBatch(offset$, items) {
    if (DataService.mediaEnd) {
      return false;
    }
    const startAfter = items[items.length - 1].doc;
    return offset$.next(startAfter);
  }

  public async shortLink(data: ShortLink) {
    try {
      const options = { headers: new HttpHeaders().set('Content-Type', 'application/json') };
      const response: any = await this.http
        .post(environment.endpoint.dynamicLink + environment.firebase.apiKey, data.parameters, options)
        .toPromise();
      this.log.info('Acquired short link:', response);
      return response.shortLink;
    } catch (e) {
      this.log.error('Failed to get short link', e, data);
    }
  }
}
