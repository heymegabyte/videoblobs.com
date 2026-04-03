import { trigger, animate, state, transition, style } from '@angular/animations';
import { AfterViewInit, Component, Input, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { FavoriteService } from '@base/core/services/favorite.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { MediaComponent } from '@base/core/bases/media-component.base';
import { Timeout } from '@base/core/decorators/timeout.decorator';

@Component({
  selector: 'app-video-description',
  templateUrl: './video-description.component.html',
  styleUrls: ['./video-description.component.scss'],
  animations: [
    trigger('expand', [
      state(
        'true',
        style({
          height: '*'
        })
      ),
      state(
        'false',
        style({
          height: '68px'
        })
      ),
      transition('true <=> false', animate('500ms ease-in-out'))
    ])
  ]
})
export class VideoDescriptionComponent extends MediaComponent implements AfterViewInit {
  @ViewChild('descriptionParagraph', { static: true }) descriptionParagraph;
  @Input() media: MediaItem;
  public descriptionOpen = false;
  public descriptionHeight = 0;
  public hideReadMore = false;

  constructor(public favorites: FavoriteService, public translate: TranslateService) {
    super(favorites, translate);
  }

  @Timeout(200)
  ngAfterViewInit() {
    this.descriptionHeight = this.descriptionParagraph.nativeElement.scrollHeight;
    if (this.descriptionHeight < 69) {
      this.descriptionOpen = true;
      this.hideReadMore = true;
    }
  }
}
