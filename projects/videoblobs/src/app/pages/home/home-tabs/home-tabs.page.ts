import { Component } from '@angular/core';
import { DataService } from '@base/core/services/data.service';
import { ListingPageBaseClass } from '@base/core/bases/listing-page.base';
import { PageType } from '@base/constants';

@Component({
  selector: 'app-home-tabs',
  templateUrl: 'home-tabs.page.html',
  styleUrls: ['home-tabs.page.scss']
})
export class HomeTabsPage extends ListingPageBaseClass {
  public pageType = PageType.Category;

  constructor(public dataService: DataService) {
    super(dataService);
  }
}
