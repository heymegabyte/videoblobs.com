import { Component, OnInit } from '@angular/core';

import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { HomeTabsPage } from '@base/pages/home/home-tabs/home-tabs.page';
import { TrackPage } from '@base/core/decorators/tracking.decorator';

@Component({
  selector: 'app-home-popular',
  templateUrl: 'home-popular.page.html',
  styleUrls: ['home-popular.page.scss']
})
@TrackPage('Home - Popular')
export class HomePopularPage extends HomeTabsPage implements OnInit {
  constructor(public dataService: DataService) {
    super(dataService);
  }

  ngOnInit() {
    this.initList(DataSort.Popular);
  }
}
