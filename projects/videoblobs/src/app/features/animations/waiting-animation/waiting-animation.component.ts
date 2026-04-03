import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';

import { OfflineService } from '@base/core/services/offline.service';
import { Util } from '@base/core/services/util.service';
import { WaitingAnimation } from '@base/features/animations/waiting-animation/waiting-animation.constant';

declare let lottie;

@Component({
  selector: 'app-waiting-animation',
  templateUrl: './waiting-animation.component.html',
  styleUrls: ['./waiting-animation.component.scss']
})
export class WaitingAnimationComponent implements OnDestroy, OnInit {
  @ViewChild('lottie', { static: true }) private lottie: ElementRef;
  public loadTime = 0;
  public ready = false;
  public shadowSupport = false;
  private animation;
  private loadInterval;

  constructor(private zone: NgZone) {
    this.shadowSupport = Util.shadowDOMSupported;
    this.zone.runOutsideAngular(() => {
      this.loadInterval = setInterval(() => {
        this.zone.run(() => {
          this.loadTime++;
        });
      }, 1000);
    });
  }

  public get online() {
    return OfflineService.online;
  }

  ngOnInit() {
    if (this.shadowSupport && this.lottie.nativeElement) {
      this.zone.runOutsideAngular(() => {
        const params = {
          container: this.lottie.nativeElement,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: WaitingAnimation
        };
        this.animation = lottie.loadAnimation(params);
        this.animation.addEventListener('DOMLoaded', () => {
          this.zone.run(() => {
            this.ready = true;
          });
        });
      });
    }
  }

  ngOnDestroy() {
    clearInterval(this.loadInterval);
    if (this.animation) {
      this.animation.destroy();
    }
  }
}
