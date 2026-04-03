import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { CategoryIdMap } from '@base/constants';
import { DateService } from '@base/core/services/date.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { MediaComponent } from '@base/core/bases/media-component.base';

@Component({
  selector: 'app-video-meta',
  templateUrl: './video-meta.component.html',
  styleUrls: ['./video-meta.component.scss']
})
export class VideoMetaComponent extends MediaComponent {
  constructor(private date: DateService, public favorites: FavoriteService, public translate: TranslateService) {
    super(favorites, translate);
  }

  public get category() {
    return CategoryIdMap[this.media.categoryId];
  }

  public get publishDate() {
    return this.date.literalDate(this.media.publishTime);
  }
}
