import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';

import { DataSort } from '@base/constants';
import { IonSlides } from '@ionic/angular';
import { SliderOptions } from '@base/features/video/components/video-grid-slider/video-grid-slider-options.constant';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { Util } from '@base/core/services/util.service';

@Component({
  selector: 'app-video-grid-slider',
  templateUrl: './video-grid-slider.component.html',
  styleUrls: ['./video-grid-slider.component.scss']
})
export class VideoGridSliderComponent {
  @ViewChild(IonSlides, { static: true }) public slides: IonSlides;
  public activeSlide = 0;
  public DataSort = DataSort;
  public referenceElement: ElementRef;
  public sliderOptions = SliderOptions;
  public slidesHeight = 0;

  constructor() {}

  @HostListener('window:resize', ['$event'])
  public onResize() {
    this.saveReferenceElement(this.referenceElement);
  }

  public get gridHeight() {
    return this.slidesHeight + 'px';
  }

  public async nextSlide() {
    await this.slides.slideNext();
  }

  public async prevSlide() {
    await this.slides.slidePrev();
  }

  @Timeout()
  public async saveReferenceElement(el: ElementRef | any) {
    if (el) {
      this.referenceElement = el;
      const height = el.nativeElement.offsetHeight;
      this.setSliderHeight(height);
    }
  }

  public async slideChange(event: any) {
    this.activeSlide = await this.slides.getActiveIndex();
  }

  /**
   * Transitions to the specified slide
   *
   * @param index - The slide index
   */
  public async slideTo(index: number) {
    await this.slides.slideTo(index);
  }

  private setSliderHeight(referenceHeight: number) {
    const width = Util.width;
    if (width > 1439) {
      this.slidesHeight = referenceHeight * 2;
    } else if (width > 719) {
      this.slidesHeight = referenceHeight * 3;
    } else {
      this.slidesHeight = referenceHeight * 5;
    }
  }
}
