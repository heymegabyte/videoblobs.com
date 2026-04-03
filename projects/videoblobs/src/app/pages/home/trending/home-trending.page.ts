import { Component, OnInit } from '@angular/core';

import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { HomeTabsPage } from '@base/pages/home/home-tabs/home-tabs.page';
import { TrackPage } from '@base/core/decorators/tracking.decorator';

@Component({
  selector: 'app-home-trending',
  templateUrl: 'home-trending.page.html',
  styleUrls: ['home-trending.page.scss']
})
@TrackPage('Home - Trending')
export class HomeTrendingPage extends HomeTabsPage implements OnInit {
  constructor(public dataService: DataService) {
    super(dataService);
  }

  ngOnInit() {
    this.initList(DataSort.Trending);
  }
}
