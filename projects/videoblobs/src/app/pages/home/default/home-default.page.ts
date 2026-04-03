import { Component, HostListener, ViewChild } from '@angular/core';
import { IonContent, IonSlides } from '@ionic/angular';

import { AuthService } from '@base/core/services/auth.service';
import { ComponentService } from '@base/core/services/component.service';
import { FeedbackModalComponent } from '@base/shared/modals/feedback-modal/feedback-modal.component';
import { Languages } from '@base/constants';
// import Parallax from 'parallax-js';
import { SliderOptions } from '@base/pages/home/default/home-default.slider.options';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

// TODO Add autounsubscribe to home/category pages
@Component({
  selector: 'app-home-default',
  templateUrl: 'home-default.page.html',
  styleUrls: ['home-default.page.scss']
})
@TrackPage('Homepage')
export class HomeDefaultPage {
  @ViewChild(IonContent, { static: true }) public content: IonContent;
  @ViewChild(IonSlides, { static: true }) public slides: IonSlides;
  @ViewChild('community', { static: true }) public community;
  @ViewChild('introduction', { static: true }) public introduction;
  @ViewChild('slide0', { static: true }) public slide0;
  @ViewChild('slide1', { static: true }) public slide1;
  @ViewChild('slide2', { static: true }) public slide2;
  public activeSlide = 0;
  public buttonSize = 'large';
  public languageData = Languages;
  public sliderOptions = SliderOptions;
  public supportedLanguages = environment.languages.supported;
  public user = User;
  // private parallaxes: Parallax[] = [];
  // TODO Create dynamic component string loader for translations with ion-icons etc
  constructor(private authService: AuthService, private components: ComponentService) {
    this.setButtonSize();
  }

  /*ngOnInit() {
    this.zone.runOutsideAngular(() => {
      for (const slide of [this.slide0.nativeElement, this.slide1.nativeElement, this.slide2.nativeElement]) {
        const parallax = new Parallax(slide);
        this.parallaxes.push(parallax);
      }
    });
  }*/

  /*ionViewWillEnter() {
    this.zone.runOutsideAngular(() => {
      for (const parallax of this.parallaxes) {
        parallax.enable();
      }
    });
  }*/

  public async exploreCommunity() {
    const y = this.community.nativeElement.offsetTop;
    this.content.scrollToPoint(0, y, 1111);
  }

  public async learnMore() {
    const y = this.introduction.nativeElement.offsetTop;
    this.content.scrollToPoint(0, y, 414);
  }

  public async leaveReview() {
    await this.components.modal(FeedbackModalComponent);
  }

  public async nextSlide() {
    await this.slides.slideNext();
  }

  public async prevSlide() {
    await this.slides.slidePrev();
  }

  public async signUp() {
    await this.authService.mediatedCredentialLogin();
  }

  public async slideChange(event: any) {
    this.activeSlide = await this.slides.getActiveIndex();
  }

  @HostListener('window:resize', ['$event'])
  private setButtonSize() {
    this.buttonSize = Util.width ? 'large' : 'default';
  }

  /*ionViewDidLeave() {
    this.zone.runOutsideAngular(() => {
      for (const parallax of this.parallaxes) {
        parallax.disable();
      }
    });
  }*/

  /*ngOnDestroy() {
    this.zone.runOutsideAngular(() => {
      for (const parallax of this.parallaxes) {
        parallax.destroy();
      }
    });
  }*/
}
