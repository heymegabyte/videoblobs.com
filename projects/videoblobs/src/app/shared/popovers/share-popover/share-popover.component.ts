import { AfterViewInit, Component, Input, ViewChild } from '@angular/core';

import { DelayedShareOptions } from '@base/core/services/share.service';
import { IonButton } from '@ionic/angular';
import { ShareData } from '@base/core/models/share.model';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { Util } from '@base/core/services/util.service';

@Component({
  selector: 'app-share-popover',
  templateUrl: './share-popover.component.html',
  styleUrls: ['./share-popover.component.scss']
})
export class SharePopoverComponent implements AfterViewInit {
  @ViewChild('tabIndex', { static: true }) private tabIndex: IonButton | any;
  @ViewChild('tabEnd', { static: true }) private tabEnd: IonButton | any;
  @Input() delayed = false;
  @Input() share: any; // ShareService -- circular dependency
  @Input() shareData: ShareData | DelayedShareOptions;
  private firstElement;
  private lastElement;

  constructor() {}

  ngAfterViewInit() {
    this.firstElement = Util.shadowDOMSupported ? this.tabIndex.el.shadowRoot : this.tabIndex.el;
    this.lastElement = Util.shadowDOMSupported ? this.tabEnd.el.shadowRoot : this.tabEnd.el;
    this.focusOnIndex();
    this.registerEventHandlers();
  }

  @Timeout(0)
  private focusOnIndex() {
    this.firstElement.querySelector('button').focus();
  }

  @Timeout(0)
  private focusOnEnd() {
    this.lastElement.querySelector('button').focus();
  }

  @Timeout(0)
  private registerEventHandlers() {
    this.firstElement.querySelector('button').addEventListener('keydown', e => {
      if (e.key === 'Tab' || e.keyCode === 9) {
        if (e.shiftKey) {
          this.focusOnEnd();
          e.preventDefault();
        }
      }
    });
    this.lastElement.querySelector('button').addEventListener('keydown', e => {
      if (e.key === 'Tab' || e.keyCode === 9) {
        if (!e.shiftKey) {
          this.focusOnIndex();
          e.preventDefault();
        }
      }
    });
  }
}
