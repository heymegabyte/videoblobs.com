import { Component, EventEmitter, Input, Output, HostListener } from '@angular/core';

import { DataService } from '@base/core/services/data.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { MediaItem } from '@base/core/models/media-item.model';
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-video-listing',
  templateUrl: './video-listing.component.html',
  styleUrls: ['./video-listing.component.scss']
})
export class VideoListingComponent {
  @Input() public items: MediaItem[];
  @Input() public scrollTop = 0;
  @Output() private nextBatch: EventEmitter<any> = new EventEmitter();
  public itemSize = '349px';
  public shadowSupport = false;

  constructor(private platform: Platform) {
    DataService.mediaEnd = false;
    this.setItemSize();
    this.platform.ready().then(() => {
      this.setItemSize();
    });
  }

  @Debounce(100)
  public getNextBatch(e, items) {
    this.nextBatch.emit({
      e,
      items
    });
  }

  @HostListener('window:resize', ['$event'])
  public setItemSize() {
    const width = this.platform.width();
    if (width < 620) {
      this.itemSize = '333px';
    } else if (width < 751) {
      this.itemSize = '150px';
    } else {
      this.itemSize = '205px';
    }
  }

  public get mediaEnd() {
    return DataService.mediaEnd;
  }

  public trackByIndex(i, item) {
    return item.id;
  }
}
