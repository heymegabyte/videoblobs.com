import { BehaviorSubject, Subject } from 'rxjs';

// TODO Add livereload for symlinked
import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { FavoriteService } from '@base/core/services/favorite.service';
import { SearchService } from '@base/pages/search/search.service';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { UserHistoryService } from '@base/pages/user/history/user-history.service';

export class ListingPageBaseClass {
  public animationComplete = false;
  public endNextBatchAnimation$ = new Subject();
  public gettingBatch = true;
  public hasData = false;
  public infinite;
  public infinite$;
  public infiniteScroll;
  public items = [];
  public offset = new BehaviorSubject(9999999999999999999999);
  public scrollTop = 0;

  constructor(public dataService: DataService | FavoriteService | SearchService | UserHistoryService) {}

  public initList(type: DataSort, category?: string) {
    if (category) {
      this.infinite = this.dataService.getInfiniteList(this.offset, type, category);
    } else {
      this.infinite = this.dataService.getInfiniteList(this.offset, type);
    }
    this.subscribeToList();
  }

  public ionScroll(event: any) {
    this.scrollTop = event.detail.scrollTop;
  }

  public nextBatch(e, items) {
    this.infiniteScroll = e;
    const newBatch = this.dataService.nextMediaBatch(this.offset, items);
    if (newBatch) {
      this.gettingBatch = true;
    }
  }

  public subscribeToList() {
    this.infinite$ = this.infinite.subscribe(async data => {
      this.hasData = !!data.length;
      // 240ms is the fadeOut transition time for the loader
      this.completeAnimation(data);
      this.gettingBatch = false;
      this.populateList(data);
    });
  }

  public trackByIndex(i) {
    return i;
  }

  @Timeout(240)
  private completeAnimation(data) {
    this.animationComplete = !!data.length;
  }

  @Timeout()
  private populateList(data) {
    this.items = data;
    if (this.infiniteScroll) {
      this.infiniteScroll.target.complete();
      this.infiniteScroll = null;
    }
  }
}
