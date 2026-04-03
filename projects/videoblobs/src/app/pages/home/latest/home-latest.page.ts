import { Component, OnInit } from '@angular/core';

import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { HomeTabsPage } from '@base/pages/home/home-tabs/home-tabs.page';
import { LifecycleLog } from '@base/core/decorators/log.decorator';
import { TrackPage } from '@base/core/decorators/tracking.decorator';

@Component({
  selector: 'app-home-latest',
  templateUrl: 'home-latest.page.html',
  styleUrls: ['home-latest.page.scss']
})
@TrackPage('Home - Latest')
@LifecycleLog()
export class HomeLatestPage extends HomeTabsPage implements OnInit {
  constructor(public dataService: DataService) {
    super(dataService);
  }

  ngOnInit() {
    this.initList(DataSort.Latest);
  }
}
