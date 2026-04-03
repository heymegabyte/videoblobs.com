import { Component, OnDestroy } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ListingPageBaseClass } from '@base/core/bases/listing-page.base';
import { PageType } from '@base/constants';
import { SearchService } from '@base/pages/search/search.service';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { debounceTime } from 'rxjs/operators';

@AutoUnsubscribe()
@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss']
})
@TrackPage('Search')
export class SearchPage extends ListingPageBaseClass implements OnDestroy {
  public noResults = '';
  public noResults$;
  public routeParams$;
  public pageType = PageType.Search;
  public search$;
  public query = '';

  constructor(private route: ActivatedRoute, public search: SearchService) {
    super(search);
    this.offset.next(0);
    this.routeParams$ = this.route.params.subscribe(data => {
      this.query = data.query;
      this.search.searchQuery$.next(this.query);
    });
    this.search$ = this.search.searchQuery$.pipe(debounceTime(1000)).subscribe(query => {
      this.query = query;
      this.gettingBatch = true;
      this.hasData = false;
      this.animationComplete = false;
      this.infinite = this.search.getInfiniteList(this.offset, query);
      if (this.infinite$) {
        this.infinite$.unsubscribe();
        this.offset.next(0);
        this.items = [];
      }
      this.subscribeToList();
    });
    this.noResults$ = this.search.noResults$.subscribe((query: string) => {
      this.hasData = true;
      this.completeSearchAnimation(query);
    });
  }

  public get hideLeaderboard() {
    return !this.items.length;
  }

  public get noResultsParams() {
    return {
      query: this.query
    };
  }

  @Timeout(300)
  private completeSearchAnimation(query) {
    this.animationComplete = true;
    this.noResults = query;
  }

  ngOnDestroy() {}
}
