import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { DataService } from '@base/core/services/data.service';
import { DataSort } from '@base/constants';
import { MediaItem } from '@base/core/models/media-item.model';
import { Util } from '@base/core/services/util.service';

@Component({
  selector: 'app-video-grid',
  templateUrl: './video-grid.component.html',
  styleUrls: ['./video-grid.component.scss']
})
export class VideoGridComponent implements OnInit {
  @Input() public referenceGrid = false;
  @Input() public sort: DataSort;
  @Output() public readonly hasFocus: EventEmitter<null> = new EventEmitter();
  @Output() public readonly referenceElement: EventEmitter<ElementRef> = new EventEmitter();
  public items: MediaItem[];

  constructor(private cd: ChangeDetectorRef, private dataService: DataService) {
    Util.resize$.subscribe(() => this.cd.markForCheck());
  }

  ngOnInit() {
    this.init();
  }

  /**
   * Relays focus event from child to parent. Emits true if the slider should go
   * to the next slide and false if the slider should go to the previous slide
   *
   * @a11y @todo
   */
  public onFocus(index: number) {
    this.hasFocus.emit();
  }

  /**
   * Determines whether or not the <app-video-grid> element should show
   *
   * @remarks
   * This function hides grid items that are hidden by overflow: hidden so that
   * a user who is using Tab to navigate does not navigate to an item that should
   * be hidden.
   *
   * The index < n indicates that there should be n elements in the grid for that
   * particular screen size.
   *
   * There probably is a pure CSS way of handling the entire grid but it's unknown at the time of
   * development. This strategy was chosen to slim down the DOM when possible.
   *
   * @param index - The index of the element in the list
   * @returns A boolean, true if the element should be rendered
   *
   * @a11y
   */
  public shouldShow(index: number): boolean {
    const width = Util.width;
    if (width < 360) {
      return index < 5;
    } else if (width < 648) {
      return index < 10;
    } else if (width < 864) {
      return index < 9;
    } else if (width < 1512) {
      return index < 12;
    } else if (width < 1728) {
      return index < 12;
    } else {
      return true;
    }
  }

  /**
   * Acquires an array of MediaItem based on the sort @Input()
   */
  private async init() {
    this.items = await this.dataService.getList(this.sort);
  }
}
