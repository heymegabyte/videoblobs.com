import { AfterViewInit, Component, ElementRef, HostListener, Input } from '@angular/core';
import { TrackingCategory, TrackingEvent } from '@base/constants';

import { AdService } from '@base/core/services/ad.service';
import { Platform } from '@ionic/angular';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { TrackingService } from '@base/core/services/tracking.service';
import { environment } from '@environment';

@Component({
  selector: 'app-ad',
  templateUrl: './ad.component.html',
  styleUrls: ['./ad.component.scss']
})
export class AdComponent implements AfterViewInit {
  @Input() scrollTop: number;
  @Input() type: string;
  @Input() listing: boolean;
  hasTracked = false;
  adType: string;

  constructor(
    public adService: AdService,
    private el: ElementRef,
    private platform: Platform,
    private track: TrackingService
  ) {
    this.platform.ready().then(() => {
      this.setAdType();
    });
  }

  @Timeout(0)
  ngAfterViewInit() {
    this.setAdType();
  }

  public get iframeSrc() {
    return environment.url.advertisement + '/' + this.adType + '.html';
  }

  public get leaderboardType() {
    return this.type === 'leaderboard';
  }

  @HostListener('window:resize', ['$event'])
  public setAdType() {
    const width = this.listing ? this.platform.width() : this.el.nativeElement.offsetWidth;
    if (this.type === 'leaderboard') {
      if (width > 749) {
        this.adType = 'leaderboard';
      } else if (width > 487) {
        this.adType = 'full-banner';
      } else if (width > 339) {
        this.adType = 'mobile-inline';
      } else if (width > 157) {
        this.adType = 'button';
      }
    } else if (this.type === 'rectangle') {
      this.adType = 'rectangle';
    } else if (this.type.includes('skyscraper')) {
      if (width > 159) {
        this.adType = 'wide-skyscraper';
      } else if (width > 119) {
        this.adType = 'skyscraper';
      }
    } else if (this.type === 'layer') {
      if (width > 799) {
        this.adType = 'layer';
      } else if (width > 599) {
        this.adType = 'mid-layer';
      } else if (width > 487) {
        this.adType = 'full-banner';
      } else if (width > 339) {
        this.adType = 'mobile-inline';
      } else if (width > 157) {
        this.adType = 'button';
      }
    }
  }
}
