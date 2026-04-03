import { Component, ElementRef, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';

import { UnavailableAnimation } from '@base/features/animations/unavailable-animation/unavailable-animation.constant';

declare let lottie;

@Component({
  selector: 'app-unavailable-animation',
  templateUrl: './unavailable-animation.component.html',
  styleUrls: ['./unavailable-animation.component.scss']
})
export class UnavailableAnimationComponent implements OnDestroy, OnInit {
  @ViewChild('lottie', { static: true }) private lottie: ElementRef;
  @Input() public description: string;
  @Input() public title: string;
  private animation;
  public loaded = false;

  constructor(private zone: NgZone) {}

  ngOnInit() {
    this.zone.runOutsideAngular(() => {
      const params = {
        container: this.lottie.nativeElement,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: UnavailableAnimation
      };
      this.animation = lottie.loadAnimation(params);
      this.animation.addEventListener('DOMLoaded', () => {
        this.zone.run(() => {
          this.loaded = true;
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
