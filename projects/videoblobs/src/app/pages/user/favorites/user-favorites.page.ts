import { Component, DoCheck, OnDestroy } from '@angular/core';
import { DebounceTimes, PageType } from '@base/constants';

import { ActivatedRoute } from '@angular/router';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { FavoriteService } from '@base/core/services/favorite.service';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { UserPageBaseClass } from '@base/pages/user/user-page.base';

@AutoUnsubscribe()
@Component({
  selector: 'app-user-favorites',
  templateUrl: 'user-favorites.page.html',
  styleUrls: ['user-favorites.page.scss']
})
@TrackPage('User - Favorites')
export class UserFavoritesPage extends UserPageBaseClass implements OnDestroy, DoCheck {
  public pageType = PageType.Favorites;

  constructor(public favorites: FavoriteService, public route: ActivatedRoute) {
    super(favorites, route);
    this.willEnter$ = this.ionViewWillEnter$.subscribe(() => {
      this.reset();
      this.ionViewWillEnter();
    });
  }

  @Debounce(DebounceTimes.IonViewWillEnter)
  public ionViewWillEnter() {
    super.ionViewWillEnter();
  }

  ngDoCheck() {
    // console.log(this.items);
  }

  ngOnDestroy() {}
}
