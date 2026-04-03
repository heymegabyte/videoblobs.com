import { Component, Input } from '@angular/core';
import { DelayedShareOptions, ShareService } from '@base/core/services/share.service';

import { ComponentService } from '@base/core/services/component.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { Location } from '@angular/common';
import { MediaComponent } from '@base/core/bases/media-component.base';
import { MediaItem } from '@base/core/models/media-item.model';
import { TranslateService } from '@ngx-translate/core';
import { VideoPopoverComponent } from '@base/shared/popovers/video-popover/video-popover.component';

@Component({
  selector: 'app-video-buttons',
  templateUrl: './video-buttons.component.html',
  styleUrls: ['./video-buttons.component.scss']
})
export class VideoButtonsComponent extends MediaComponent {
  @Input() media: MediaItem;

  constructor(
    private components: ComponentService,
    public favorites: FavoriteService,
    private location: Location,
    private share: ShareService,
    public translate: TranslateService
  ) {
    super(favorites, translate);
  }

  public async openVideoMoreMenu(event) {
    await this.components.popover(event, VideoPopoverComponent, 'video-popover', {
      mediaItem: this.media
    });
  }

  public get showMoreMenu() {
    return false;
  }

  public async showShareMenu(event: any) {
    const options: DelayedShareOptions = {
      itemId: 'Media share buttons on ' + this.location.path(),
      title: this.media.title,
      urlTitle: this.media.urlTitle
    };
    await this.share.openShareDelayed(event, options);
  }
}
