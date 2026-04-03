import { Directive, ElementRef, Input, OnChanges, OnDestroy } from '@angular/core';

import { FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { createTextMaskInputElement } from 'text-mask-core';
import emailMask from 'text-mask-addons/dist/emailMask';
import { take } from 'rxjs/operators';

const guides = {
  email: false,
  phone: false,
  zip: true
};

const masks = {
  email: ['(', /[1-9]/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  phone: ['(', /[1-9]/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/],
  zip: [/\d/, /\d/, /\d/, /\d/, /\d/]
};

@Directive({
  selector: '[appTextMask]'
})
export class TextMaskDirective implements OnChanges, OnDestroy {
  @Input() maskControl: FormControl;
  @Input() maskType: 'email' | 'phone' = 'email';
  private ready;
  private ready$ = new Subject();

  constructor(private el: ElementRef) {
    if (this.el && this.el.nativeElement && this.el.nativeElement.getInputElement) {
      const inputElement = this.el.nativeElement.getInputElement();
      if (inputElement) {
        this.registerTextMask(inputElement);
      }
    }
  }

  ngOnChanges() {
    if (this.maskControl) {
      this.ready$.next();
    }
  }

  private registerTextMask(inputElement: HTMLInputElement) {
    this.ready = this.ready$.pipe(take(1)).subscribe(() => {
      const maskedInput = createTextMaskInputElement({
        inputElement,
        mask: masks[this.maskType],
        guide: guides[this.maskType]
      });
      this.maskControl.valueChanges.subscribe(val => {
        maskedInput.update(val);
      });
    });
  }

  ngOnDestroy() {
    if (this.ready) {
      this.ready.unsubscribe();
    }
  }
}
