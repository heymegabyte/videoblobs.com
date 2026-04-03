import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { from, Subject, zip } from 'rxjs';
import { debounceTime, map, mergeMap, scan, switchMap, tap, throttleTime } from 'rxjs/operators';

import { environment } from '@environment';
import { MediaItem } from '@base/core/models/media-item.model';

declare let require;
const algoliasearch = require('algoliasearch/dist/algoliasearchLite.min.js');

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  static mediaEnd = false;
  static totalResults = 0;
  public algolia;
  public client;
  public noResults$: Subject<string> = new Subject();
  public searchQuery$: Subject<string> = new Subject();

  constructor(private db: AngularFirestore) {
    this.client = algoliasearch(environment.algolia.id, environment.algolia.viewKey);
    this.algolia = this.client.initIndex(environment.algolia.index);
  }

  public getInfiniteList(offset, query: string) {
    const batchMap = this.getMediaBatchMap(offset, query);
    return batchMap.pipe(
      map(v => {
        const arr = Object.values(v);
        return arr;
      })
    );
  }

  private getMediaBatch(offset, query: string) {
    const search: any = this.algolia.search({
      query: query,
      offset: offset,
      length: environment.limits.search
    });
    return from(search)
      .pipe(
        switchMap(async (results: any) => {
          SearchService.totalResults = results.nbHits;
          this.noResults$.next(!SearchService.totalResults ? query : '');
          const hits = results.hits.map(item =>
            this.db
              .collection('media')
              .doc(item.objectID)
              .snapshotChanges()
          );
          return hits;
        })
      )
      .pipe(mergeMap(q => zip(...q)))
      .pipe(
        debounceTime(333),
        tap(arr => (arr.length ? null : (SearchService.mediaEnd = true))),
        map(arr => {
          return arr.reduce((acc, cur: any) => {
            const id = cur.payload.id;
            const data: any = cur.payload.data();
            data.id = id;
            const item = new MediaItem(data);
            return { ...acc, [id]: item };
          }, {});
        })
      );
  }

  private getMediaBatchMap(offset$, query: string) {
    return offset$.pipe(
      throttleTime(500),
      mergeMap(n => {
        return this.getMediaBatch(n, query);
      }),
      scan((acc, batch) => {
        return { ...acc, ...batch };
      }, {})
    );
  }

  public nextMediaBatch(offset$, items) {
    if (SearchService.mediaEnd) {
      return false;
    }
    const startAfter = items.length - 1;
    return offset$.next(startAfter);
  }
}
