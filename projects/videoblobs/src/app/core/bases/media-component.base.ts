import { DataService } from '@base/core/services/data.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { Input } from '@angular/core';
import { MediaItem } from '@base/core/models/media-item.model';
import { TranslateService } from '@ngx-translate/core';
import { Util } from '@base/core/services/util.service';

export class MediaComponent {
  @Input() media: MediaItem;

  constructor(public favorites: FavoriteService, public translate: TranslateService) {}

  public navigateToMedia(media: MediaItem) {
    this.setMedia(media);
    Util.navigate$.next('video/' + media.urlTitleDecoded);
  }

  public setMedia(media: MediaItem) {
    DataService.mediaClicked = media;
  }

  public async toggleFavorite(media: MediaItem) {
    await this.favorites.toggleFavorite(media);
  }
}
