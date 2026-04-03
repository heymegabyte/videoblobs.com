import { OnDestroy, OnInit, Optional, ViewChild } from '@angular/core';
import { IonSlides } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';

import { BookmarkService } from '@base/core/services/bookmark.service';
import { ComponentService } from '@base/core/services/component.service';
import { Util } from '@base/core/services/util.service';

@AutoUnsubscribe()
export class PopoverBaseClass implements OnDestroy, OnInit {
  @ViewChild('slider', { static: true }) public slider: IonSlides;
  public slideOptions = {
    touchStartPreventDefault: false,
    touchMoveStopPropagation: false,
    resistanceRatio: false
  };
  public slider$;

  constructor(
    @Optional() public bookmarks: BookmarkService,
    @Optional() public components: ComponentService,
    @Optional() public translate: TranslateService
  ) {}

  ngOnInit() {
    this.init();
  }

  private async init() {
    this.slider$ = this.slider.ionSlideDidChange.subscribe(async () => {
      const index = await this.slider.getActiveIndex();
      if (index === 0) {
        await this.lockPrev();
      } else {
        await this.lockNext();
      }
    });
    await this.lockPrev();
  }

  private async lockNext() {
    await Promise.all([this.slider.lockSwipeToNext(true), this.slider.lockSwipeToPrev(false)]);
  }

  private async lockPrev() {
    await Promise.all([this.slider.lockSwipeToPrev(true), this.slider.lockSwipeToNext(false)]);
  }

  public async nextSlide() {
    await Promise.all([this.slider.slideNext(), this.lockNext()]);
  }

  public async prevSlide() {
    await Promise.all([this.slider.slidePrev(), this.lockPrev()]);
  }

  public get isDesktop() {
    return Util.isDesktop();
  }

  ngOnDestroy() {}
}
