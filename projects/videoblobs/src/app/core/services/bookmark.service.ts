import { AddToTopic } from '@base/core/decorators/add-to-topic.decorator';
import { BookmarkOptions } from '@base/core/models/bookmark.model';
import { BookmarkProvider } from '@base/constants';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Service } from '@base/core/decorators/service.decorator';
import { TrackingService } from './tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { Util } from '@base/core/services/util.service';
import { ServiceClass } from '@base/core/bases/service.base';

@Service()
@Injectable({
  providedIn: 'root'
})
export class BookmarkService extends ServiceClass {
  constructor(private log: LoggerService, private track: TrackingService, private translate: TranslateService) {
    super();
    this.log.init('BookmarkService initialized');
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-addthis')
  public addThis(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.AddThis, options.path);
    Util.openPopup('https://www.addthis.com/bookmark.php?url=' + encodeURIComponent(options.url));
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-evernote')
  public evernote(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.Evernote, options.path);
    Util.openPopup(
      'https://www.evernote.com/clip.action?url=' +
        encodeURIComponent(options.url) +
        '&title=' +
        encodeURIComponent(options.title)
    );
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-flipboard')
  public flipBoard(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.FlipBoard, options.path);
    Util.openPopup(
      'https://share.flipboard.com/bookmarklet/popout?v=2&title=' +
        encodeURIComponent(options.title) +
        '&url=' +
        encodeURIComponent(options.url) +
        '&lang=' +
        encodeURIComponent(this.translate.currentLang)
    );
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-instapaper')
  public instapaper(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.Instapaper, options.path);
    Util.openPopup(
      'https://share.flipboard.com/bookmarklet/popout?v=2&title=' +
        encodeURIComponent(options.title) +
        '&url=' +
        encodeURIComponent(options.url) +
        '&lang=' +
        encodeURIComponent(this.translate.currentLang)
    );
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-pinterest')
  public pinterest(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.Pinterest, options.path);
    Util.openPopup('https://pinterest.com/pin/create/link/?url=' + encodeURIComponent(options.url));
  }

  @Offline('Bookmark.Disconnected')
  @AddToTopic('share-pocket')
  public pocket(options: BookmarkOptions) {
    this.track.share(options.contentType, options.itemId, BookmarkProvider.Pocket, options.path);
    Util.openPopup('https://getpocket.com/edit?url=' + encodeURIComponent(options.url));
  }
}
