import { AfterViewChecked, Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appMatchHeight]'
})
export class MatchHeightDirective implements AfterViewChecked {
  @Input() elementToMatch: HTMLElement;

  constructor(private el: ElementRef) {}

  ngAfterViewChecked() {
    this.matchHeight();
  }

  @HostListener('window:resize')
  public onResize() {
    this.matchHeight();
  }

  private matchHeight() {
    if (this.el && this.el.nativeElement && this.elementToMatch) {
      this.el.nativeElement.style.height = this.elementToMatch.offsetHeight + 'px';
    }
  }
}
