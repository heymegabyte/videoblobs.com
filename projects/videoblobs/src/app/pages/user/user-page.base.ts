import { take, takeUntil } from 'rxjs/operators';

import { ActivatedRoute } from '@angular/router';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { DataService } from '@base/core/services/data.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { ListingPageBaseClass } from '@base/core/bases/listing-page.base';
import { OnDestroy } from '@angular/core';
import { PublicUser } from '@base/core/services/public-user.service';
import { Subject } from 'rxjs';
import { User } from '@base/core/user.static';
import { UserHistoryService } from '@base/pages/user/history/user-history.service';
import { Util } from '@base/core/services/util.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { DebounceTimes } from '@base/constants';

@AutoUnsubscribe()
export class UserPageBaseClass extends ListingPageBaseClass implements OnDestroy {
  public dataAvailable$;
  public ionViewWillEnter$ = new Subject();
  public navigationEnd$;
  public pageLiteral = 'FavoritesPage';
  public slug: string;
  public trackingKey = 'favorites';
  public uid: string;
  public userExists = true;
  public willEnter$;

  constructor(public dataService: FavoriteService | UserHistoryService, public route: ActivatedRoute) {
    super(dataService);
    this.route.root.firstChild.firstChild.params.pipe(take(1)).subscribe(params => {
      this.slug = params.uid;
    });
    this.navigationEnd$ = Util.navigationEnd.subscribe((url: string) => {
      const parts = url.split('/');
      this.route.root.firstChild.firstChild.firstChild.url.pipe(take(1)).subscribe(segments => {
        if (segments[0] && parts[2] === segments[0].path) {
          this.ionViewWillEnter$.next();
        } else {
          this.reset();
        }
      });
    });
  }

  public get barTitle() {
    return this.otherUser ? this.pageLiteral + '.TitleOtherUser' : this.pageLiteral + '.Title';
  }

  public ionViewWillEnter() {
    PublicUser.userDataAvailable$.pipe(takeUntil(this.ionViewWillEnter$)).subscribe(data => {
      this.userExists = data && PublicUser.exists;
      if (this.userExists && !this.items.length) {
        this.infinite = this.dataService.getInfiniteList(this.offset, PublicUser.uid);
        this.subscribeToList();
      }
    });
  }

  public get noResultsDesc() {
    if (this.userExists) {
      return this.otherUser ? this.pageLiteral + '.NoResultsDescOtherUser' : this.pageLiteral + '.NoResultsDesc';
    } else if (!this.otherUser) {
      return this.pageLiteral + '.NoResultsDesc';
    } else {
      return this.pageLiteral + '.UserDoesNotExistDesc';
    }
  }

  public get noResultsTitle() {
    if (this.userExists) {
      return this.otherUser ? this.pageLiteral + '.NoResultsTitleOtherUser' : this.pageLiteral + '.NoResultsTitle';
    } else if (!this.otherUser) {
      return this.pageLiteral + '.NoResultsTitle';
    } else {
      return this.pageLiteral + '.UserDoesNotExistTitle';
    }
  }

  public get otherUser() {
    return this.slug !== User.slug;
  }

  public reset() {
    if (this.infinite$) {
      this.infinite$.unsubscribe();
    }
    this.items = [];
    this.gettingBatch = true;
    this.hasData = false;
    this.infiniteScroll = null;
    this.userExists = true;
    this.animationComplete = false;
  }

  public get showUnavailableAnimation() {
    return !this.user.tracking[this.trackingKey] && !this.items.length;
  }

  public get showWaitingAnimation() {
    return !this.animationComplete && this.user.tracking[this.trackingKey];
  }

  public get titlebarLoading() {
    return this.gettingBatch && !(!this.user.tracking[this.trackingKey] && !this.items.length);
  }

  public get titlebarHideLeaderboard() {
    return !this.user.tracking[this.trackingKey] || !this.items.length;
  }

  public get titleParams() {
    return {
      user: this.slug
    };
  }

  public get trackingCount() {
    return this.user.tracking[this.trackingKey];
  }

  public get user() {
    if (this.slug === User.username || this.slug === User.uid) {
      return User;
    } else {
      return PublicUser;
    }
  }

  ngOnDestroy() {}
}
