import { Component, OnDestroy } from '@angular/core';
import { DebounceTimes, PageType } from '@base/constants';

import { ActivatedRoute } from '@angular/router';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { UserHistoryService } from '@base/pages/user/history/user-history.service';
import { UserPageBaseClass } from '@base/pages/user/user-page.base';

@Component({
  selector: 'app-user-history',
  templateUrl: 'user-history.page.html',
  styleUrls: ['user-history.page.scss']
})
@TrackPage('User - History')
export class UserHistoryPage extends UserPageBaseClass implements OnDestroy {
  public pageType = PageType.History;

  constructor(public history: UserHistoryService, public route: ActivatedRoute) {
    super(history, route);
    this.pageLiteral = 'HistoryPage';
    this.trackingKey = 'plays';
    this.willEnter$ = this.ionViewWillEnter$.subscribe(() => {
      this.reset();
      this.ionViewWillEnter();
    });
  }

  @Debounce(DebounceTimes.IonViewWillEnter)
  public ionViewWillEnter() {
    super.ionViewWillEnter();
  }

  ngOnDestroy() {}
}
