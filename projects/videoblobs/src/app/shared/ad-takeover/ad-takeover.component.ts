import { Component, ElementRef, Input } from '@angular/core';

import { AdService } from '@base/core/services/ad.service';
import { Util } from '@base/core/services/util.service';

@Component({
  selector: 'app-ad-takeover',
  templateUrl: './ad-takeover.component.html',
  styleUrls: ['./ad-takeover.component.scss']
})
export class AdTakeoverComponent {
  @Input() isList: boolean;
  @Input() scrollTop = 0;

  constructor(public adService: AdService, private el: ElementRef) {}

  public get top() {
    const top = 82 - this.scrollTop;
    return (top < 10 ? 10 : top) + 'px';
  }

  public get width() {
    return 'calc(100% - ' + Util.scrollbarWidth + 'px)';
  }
}
