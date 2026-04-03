import { formatPercent } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { FavoriteService } from '@base/core/services/favorite.service';
import { MediaItem } from '@base/core/models/media-item.model';
import { NumberSuffixPipe } from '@base/features/video/number-suffix.pipe';
import { MediaComponent } from '@base/core/bases/media-component.base';

@Component({
  selector: 'app-video-stats',
  templateUrl: './video-stats.component.html',
  styleUrls: ['./video-stats.component.scss'],
  providers: [NumberSuffixPipe]
})
export class VideoStatsComponent extends MediaComponent {
  @Input() public media: MediaItem;
  @Input() public videoPage = false;

  constructor(
    public favorites: FavoriteService,
    private numberSuffixPipe: NumberSuffixPipe,
    public translate: TranslateService
  ) {
    super(favorites, translate);
  }

  public get favoriteParams() {
    const favorites = this.media.favorites
      ? this.numberSuffixPipe.transform(this.media.favorites, [2, this.translate.currentLang])
      : 0;
    return {
      favorites
    };
  }

  public get likeRatioParams() {
    const percentage = this.media.likeRatio
      ? formatPercent(this.media.likeRatio, this.translate.currentLang, '1.2-2')
      : '0%';
    return {
      percentage
    };
  }

  public get playParams() {
    const plays = this.media.plays
      ? this.numberSuffixPipe.transform(this.media.plays, [2, this.translate.currentLang])
      : 0;
    return {
      plays
    };
  }

  public get viewsParams() {
    const views = this.media.views
      ? this.numberSuffixPipe.transform(this.media.views, [2, this.translate.currentLang])
      : 0;
    return {
      views
    };
  }
}
