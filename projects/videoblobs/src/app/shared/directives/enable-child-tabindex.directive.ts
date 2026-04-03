import { Directive, ElementRef, OnDestroy } from '@angular/core';

@Directive({
  selector: '[appEnableChildTabIndex]'
})
export class EnableChildTabIndexDirective implements OnDestroy {
  private changes: MutationObserver;
  private config: MutationObserverInit = {
    childList: true,
    subtree: true,
    characterData: true
  };
  private node: Node | any;

  constructor(private el: ElementRef) {
    this.el.nativeElement.removeAttribute('tabindex');
    this.changes = new MutationObserver((mutations: MutationRecord[]) => {
      mutations.forEach((mutation: MutationRecord) => {
        this.node = mutation.addedNodes[0];
        this.node.tabIndex = 0;
      });
    });
    this.changes.observe(this.el.nativeElement.shadowRoot, this.config);
  }

  ngOnDestroy() {
    this.changes.disconnect();
  }
}
