import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, OnDestroy } from '@angular/core';
import { DelayedShareOptions, ShareService } from '@base/core/services/share.service';

import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { DataService } from '@base/core/services/data.service';
import { FavoriteService } from '@base/core/services/favorite.service';
import { ImageService } from '@base/core/services/image.service';
import { MediaComponent } from '@base/core/bases/media-component.base';
import { MediaItem } from '@base/core/models/media-item.model';
import { Platform } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { debounceTime } from 'rxjs/operators';

@AutoUnsubscribe()
@Component({
  selector: 'app-video-result',
  templateUrl: './video-result.component.html',
  styleUrls: ['./video-result.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VideoResultComponent extends MediaComponent implements OnDestroy {
  public loadImage = false;
  public favorite$;
  public isMobile = false;
  public tabindex = 0;

  constructor(
    private cd: ChangeDetectorRef,
    public favorites: FavoriteService,
    public image: ImageService,
    private platform: Platform,
    private share: ShareService,
    public translate: TranslateService
  ) {
    super(favorites, translate);
    // TODO: Master change detection
    this.favorite$ = User.favorites$.pipe(debounceTime(0)).subscribe(() => {
      if (User.favorites[this.media.id]) {
        this.cd.detectChanges();
      }
    });
    this.setIsMobile();
  }

  // TODO: On increment data on media (e.g. add 1 favorite), handle failure case where data is out of sync or limit hit
  public async showShareMenu(event: any) {
    const options: DelayedShareOptions = {
      itemId: this.media.title + ' listing result',
      title: this.media.title,
      urlTitle: this.media.urlTitle
    };
    await this.share.openShareDelayed(event, options);
  }

  @HostListener('window:resize')
  private setIsMobile() {
    this.isMobile = this.platform.width() < 620;
    this.cd.markForCheck();
  }

  ngOnDestroy() {}
}
