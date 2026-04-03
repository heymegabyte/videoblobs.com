import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';

import { BearAnimation } from '@base/features/animations/bear-animation/bear-animation.constant';

declare let lottie;

@Component({
  selector: 'app-bear-animation',
  templateUrl: './bear-animation.component.html',
  styleUrls: ['./bear-animation.component.scss']
})
export class BearAnimationComponent implements OnDestroy, OnInit {
  @ViewChild('lottie', { static: true }) private lottie: ElementRef;
  public ready = false;
  private animation;

  constructor(private zone: NgZone) {}

  ngOnInit() {
    this.zone.runOutsideAngular(() => {
      const params = {
        container: this.lottie.nativeElement,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: BearAnimation
      };
      this.animation = lottie.loadAnimation(params);
      this.animation.addEventListener('DOMLoaded', () => {
        this.zone.run(() => {
          this.ready = true;
        });
      });
    });
  }

  ngOnDestroy() {
    if (this.animation) {
      this.animation.destroy();
    }
  }
}
