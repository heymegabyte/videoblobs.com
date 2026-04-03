import {
  Component,
  ComponentFactoryResolver,
  ComponentRef,
  Directive,
  ElementRef,
  HostListener,
  Input,
  TemplateRef,
  OnDestroy,
  ViewContainerRef
} from '@angular/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { BehaviorSubject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { Timeout } from '@base/core/decorators/timeout.decorator';

@AutoUnsubscribe()
@Component({
  selector: 'app-peekaboo-container',
  template: `
    <style>
      .wrapper {
        display: inline-block;
        position: relative;
        vertical-align: bottom;
      }

      .content-container {
        position: relative;
        z-index: 1;
      }

      .animation-container {
        position: absolute;
        height: 140px;
        width: 214px;
        bottom: 0;
        left: 50%;
        bottom: 5px;
        transform: translate(-50%, 0%);
        overflow: hidden;
      }
    </style>
    <div class="wrapper">
      <div class="content-container">
        <ng-container *ngTemplateOutlet="template"></ng-container>
      </div>
      <div *ngIf="active" class="animation-container">
        <app-bear-animation
          class="peekaboo animated"
          [class.bounceInUp]="open"
          [class.slideOutDown]="!open"
        ></app-bear-animation>
      </div>
    </div>
  `
})
export class BearAnimationPeekabooContainerComponent implements OnDestroy {
  @Input() public template: TemplateRef<any>;
  public active = false;
  private activeTimeout;
  private _hovering = false;
  public get hovering() {
    return this._hovering;
  }
  public set hovering(val: boolean) {
    this._hovering = val;
    this.open$.next(this._hovering);
  }
  public open = false;
  public openSub;
  private open$: BehaviorSubject<boolean> = new BehaviorSubject(false);

  constructor(private el: ElementRef) {
    this.openSub = this.open$.pipe(debounceTime(240)).subscribe(open => {
      this.open = open;
      if (open) {
        clearTimeout(this.activeTimeout);
        this.active = true;
      } else {
        this.activeTimeout = this.deactivate();
      }
    });
  }

  @HostListener('mouseenter', ['$event'])
  public onEnter(event: MouseEvent) {
    this.hovering = true;
  }

  @HostListener('mouseleave', ['$event'])
  public onLeave(event: MouseEvent) {
    this.hovering = false;
  }

  @Timeout(240)
  private deactivate() {
    this.active = false;
  }

  ngOnDestroy(): void {}
}

@Directive({
  selector: '[appBearPeekaboo]'
})
export class BearAnimationPeekabooDirective {
  private wrapperContainer: ComponentRef<BearAnimationPeekabooContainerComponent>;

  constructor(
    private factoryResolver: ComponentFactoryResolver,
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {
    const containerFactory = this.factoryResolver.resolveComponentFactory(BearAnimationPeekabooContainerComponent);
    this.wrapperContainer = this.viewContainer.createComponent(containerFactory);
    this.wrapperContainer.instance.template = this.templateRef;
  }
}
