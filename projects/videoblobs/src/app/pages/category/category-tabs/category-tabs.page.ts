import { CategoryIcons, CategoryMap, DataSort, PageType } from '@base/constants';

import { ActivatedRoute } from '@angular/router';
import { Component } from '@angular/core';
import { DataService } from '@base/core/services/data.service';
import { ListingPageBaseClass } from '@base/core/bases/listing-page.base';
import { LoggerService } from '@base/core/services/logger.service';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-category-tabs',
  templateUrl: 'category-tabs.page.html',
  styleUrls: ['category-tabs.page.scss']
})
export class CategoryTabsPage extends ListingPageBaseClass {
  public category: string;
  public iconName: string;
  public pageType = PageType.Category;
  public title: string;

  constructor(
    public dataService: DataService,
    public logger: LoggerService,
    public route: ActivatedRoute,
    public track: TrackingService,
    public translate: TranslateService
  ) {
    super(dataService);
  }

  public initCategory(type: DataSort) {
    this.route.root.firstChild.firstChild.params.pipe(take(1)).subscribe(async params => {
      this.category = params.topic;
      this.iconName = CategoryIcons[this.category];
      this.title = await this.translate.get('CategoryTitles.' + this.category).toPromise();
      this.initList(type, this.title);
    });
  }

  ionViewDidEnter() {
    if (this.category) {
      const pageName = 'Category - ' + CategoryMap[this.category];
      this.track.page(pageName);
    }
  }

  ionViewDidLeave() {
    // TODO
    // this.track.pageLeave();
  }
}
