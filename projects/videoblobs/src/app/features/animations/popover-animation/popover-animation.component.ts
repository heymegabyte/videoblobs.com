import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';

import { PopoverAnimation } from '@base/features/animations/popover-animation/popover-animation.constant';
import { Timeout } from '@base/core/decorators/timeout.decorator';

declare const lottie;

@Component({
  selector: 'app-popover-animation',
  templateUrl: './popover-animation.component.html',
  styleUrls: ['./popover-animation.component.scss']
})
export class PopoverAnimationComponent implements OnDestroy, OnInit {
  @ViewChild('lottie', { static: true }) private lottie: ElementRef;
  @Input() type = 'heart';
  @Output() readonly close: EventEmitter<any> = new EventEmitter();
  private animation;
  private timeout;
  public complete = false;
  public loaded = false;

  constructor(private zone: NgZone) {}

  ngOnInit() {
    this.zone.runOutsideAngular(() => {
      const params = {
        container: this.lottie.nativeElement,
        renderer: 'svg',
        loop: false,
        autoplay: true,
        animationData: JSON.parse(JSON.stringify(PopoverAnimation[this.type])) // Weird bug
      };
      this.animation = lottie.loadAnimation(params);
      this.animation.addEventListener('DOMLoaded', () => {
        this.zone.run(() => {
          this.loaded = true;
        });
      });
      this.animation.addEventListener('complete', () => {
        this.zone.run(() => {
          this.complete = true;
          this.timeout = this.closeAnimation();
        });
      });
    });
  }

  @Timeout(480)
  private closeAnimation() {
    this.close.emit();
  }

  ngOnDestroy() {
    clearTimeout(this.timeout);
    if (this.animation) {
      this.animation.destroy();
    }
  }
}
