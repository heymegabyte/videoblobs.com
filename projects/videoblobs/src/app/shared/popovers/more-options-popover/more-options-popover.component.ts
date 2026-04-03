import { Component, Inject, Input } from '@angular/core';

import { Bookmark } from '@base/core/models/bookmark.model';
import { BookmarkService } from '@base/core/services/bookmark.service';
import { ComponentService } from '@base/core/services/component.service';
import { DOCUMENT } from '@angular/common';
import { FeedbackModalComponent } from '@base/shared/modals/feedback-modal/feedback-modal.component';
import { PopoverBaseClass } from '@base/core/bases/popover.base';
import { ShareService } from '@base/core/services/share.service';

declare let window: any;

@Component({
  selector: 'app-more-options-popover',
  templateUrl: './more-options-popover.component.html',
  styleUrls: ['./more-options-popover.component.scss']
})
export class MoreOptionsPopoverComponent extends PopoverBaseClass {
  @Input() bookmarkData: Bookmark;
  slideActive = 'bookmark';

  constructor(
    public bookmark: BookmarkService,
    public components: ComponentService,
    @Inject(DOCUMENT) private readonly document: Document,
    public share: ShareService
  ) {
    super(null, null, null);
  }

  public async bookmarkPage() {
    this.slideActive = 'bookmark';
    await this.nextSlide();
    if (window && window.sidebar && window.sidebar.addPanel) {
      // Firefox <23
      window.sidebar.addPanel(this.document.title, window.location.href, '');
    } else if (window && window.external && 'AddFavorite' in window.external) {
      // Internet Explorer
      window.external.AddFavorite(location.href, this.document.title);
    } else if (this.isDesktop) {
      const key = navigator.userAgent.toLowerCase().indexOf('mac') !== -1 ? 'Command/CMD' : 'CTRL';
      await this.components.toast('Popovers.BookmarkTip', { key: key });
    }
  }

  public async followUs() {
    this.slideActive = 'follow';
    await this.nextSlide();
  }

  public async submitFeedback() {
    await Promise.all([this.components.dismissPopover(), this.components.modal(FeedbackModalComponent)]);
  }
}
