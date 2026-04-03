import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';

import { Debounce } from '@base/core/decorators/debounce.decorator';
import { FavoriteService } from '@base/core/services/favorite.service';
import { ImageService } from '@base/core/services/image.service';
import { MediaComponent } from '@base/core/bases/media-component.base';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-video-block',
  templateUrl: './video-block.component.html',
  styleUrls: ['./video-block.component.scss']
})
export class VideoBlockComponent extends MediaComponent implements AfterViewInit {
  @Input() public rank;
  @Input() public referenceBlock = false;
  @Output() private readonly hasFocus: EventEmitter<null> = new EventEmitter();
  @Output() private readonly referenceElement: EventEmitter<ElementRef> = new EventEmitter();
  public loadImage = false; // TODO test this feature

  constructor(
    private el: ElementRef,
    public favorites: FavoriteService,
    public image: ImageService,
    public translate: TranslateService
  ) {
    super(favorites, translate);
  }

  ngAfterViewInit() {
    if (this.referenceBlock) {
      this.emitReferenceElement();
    }
  }

  /**
   * Navigates to media item currently in focus.
   *
   * @a11y
   */
  public onEnterKey() {
    this.navigateToMedia(this.media);
  }

  /**
   * Triggered when the focusable element has :focus
   * Used to notify parent slider to switch slides when the next/previous slide has focus
   *
   * @a11y
   */
  public onFocus() {
    this.hasFocus.emit();
  }

  @Debounce(50)
  private emitReferenceElement() {
    if (this.el && this.el.nativeElement) {
      this.referenceElement.emit(this.el);
    } else {
      this.emitReferenceElement();
    }
  }
}
