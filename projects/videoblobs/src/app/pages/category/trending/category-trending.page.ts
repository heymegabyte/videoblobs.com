import { Component, OnInit } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { CategoryTabsPage } from '@base/pages/category/category-tabs/category-tabs.page';
import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { LoggerService } from '@base/core/services/logger.service';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-category-trending',
  templateUrl: 'category-trending.page.html',
  styleUrls: ['category-trending.page.scss']
})
export class CategoryTrendingPage extends CategoryTabsPage implements OnInit {
  constructor(
    public dataService: DataService,
    public logger: LoggerService,
    public route: ActivatedRoute,
    public track: TrackingService,
    public translate: TranslateService
  ) {
    super(dataService, logger, route, track, translate);
  }

  ngOnInit() {
    this.initCategory(DataSort.Trending);
  }
}
