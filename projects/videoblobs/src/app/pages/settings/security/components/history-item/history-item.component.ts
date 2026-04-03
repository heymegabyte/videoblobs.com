import { Component, Input } from '@angular/core';

import { HistoryItem } from '@base/pages/settings/security/components/history-item/history-item.model';
import { Util } from '@base/core/services/util.service';

@Component({
  selector: 'app-history-item',
  templateUrl: './history-item.component.html',
  styleUrls: ['./history-item.component.scss']
})
export class HistoryItemComponent {
  @Input() public item: HistoryItem;

  constructor(private utils: Util) {}

  public goToPage(event: MouseEvent, item: HistoryItem) {
    this.utils.goToPage(event, item.url); // TODO Fails for /video/XYZ links with error Error: Cannot match any routes. URL Segment: 'l-anthem-jana-gana-mana-shayan-italia-desh-bhakti-songs-2019-YNpqyL3Z_6A'
  }

  public isSameYear(time: number): boolean {
    return Util.isSameYear(time);
  }

  public isToday(time: number): boolean {
    return Util.isToday(time);
  }

  public isYesterday(time: number): boolean {
    return Util.isYesterday(time);
  }
}
