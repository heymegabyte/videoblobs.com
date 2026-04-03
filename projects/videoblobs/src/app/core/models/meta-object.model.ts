import { DataService } from '@base/core/services/data.service';
import { Location } from '@angular/common';
import { LoggerService } from '@base/core/services/logger.service';
import { ShortLink } from '@base/core/models/short-link.model';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@environment';

export interface DatabaseMetaObject {
  canonical: string;
  description: string;
  image: string;
  imagealt: string;
  keywords: string;
  path: string;
  shortdesc: string;
  shorturl: string;
  tags: string;
  title: string;
}

export class MetaObject {
  canonical: string;
  description: string;
  image: string = environment.images.share;
  imagealt: string = environment.images.sharealt;
  keywords: string;
  path: string;
  shortdesc: string;
  shorturl: any; // TODO
  title: string;

  constructor(
    public dataService: DataService,
    public location: Location,
    public log: LoggerService,
    public translate: TranslateService
  ) {}

  public async addMeta(data: DatabaseMetaObject) {
    if (!data) {
      this.log.error('Tried to addMeta with null meta');
      return;
    }
    if (data.canonical) {
      this.canonical = data.canonical;
    } else {
      this.canonical = environment.origin + this.location.path();
    }
    if (data.description) {
      this.description = data.description;
    } else {
      this.log.info('No meta description - using default');
      const description = await this.translate.get('Meta.Description').toPromise();
      this.description = description;
    }
    if (data.image) {
      this.image = data.image;
    } else {
      this.image = environment.images.share;
    }
    if (data.imagealt) {
      this.imagealt = data.imagealt;
    } else {
      this.imagealt = environment.images.sharealt;
    }
    if (data.keywords) {
      this.keywords = data.keywords;
    } else {
      this.log.info('No meta keywords - using default');
      const keywords = await this.translate.get('Meta.Keywords').toPromise();
      this.keywords = keywords;
    }
    if (data.path) {
      this.path = data.path;
    } else {
      this.path = this.location.path();
    }
    if (data.shortdesc) {
      this.shortdesc = data.shortdesc;
    } else {
      this.log.info('No short description - using default');
      const shortdesc = await this.translate.get('Meta.ShortDescription').toPromise();
      this.shortdesc = shortdesc;
    }
    if (data.title) {
      this.title = data.title;
    } else {
      this.log.info('No meta title - using default');
      const title = await this.translate.get('Meta.Title').toPromise();
      this.title = title;
    }
    if (data.shorturl) {
      this.shorturl = data.shorturl; // TODO
    } else {
      this.log.info('No short URL - acquiring new one');
      const options = {
        description: this.description,
        image: this.image,
        title: this.title,
        url: this.canonical
      };
      const link = new ShortLink(options);
      const shortlink = await this.dataService.shortLink(link);
      this.shorturl = shortlink;
    }
  }

  get removeTags() {
    // TODO
    return ['itemprop="description"', 'itemprop="image"', 'itemprop="name"'];
  }

  get socialTags() {
    let val = '';
    for (const tag of environment.twitter.tags) {
      val = val + ' #' + tag;
    }
    return val;
  }

  get tags() {
    // TODO dynamic theme color
    return [
      { itemprop: 'description', content: this.shortdesc },
      { itemprop: 'image', content: this.image },
      { itemprop: 'name', content: this.title },
      { name: 'author', content: 'TODO' },
      { name: 'description', content: this.description },
      { name: 'geography', content: 'TODO' },
      { name: 'keywords', content: this.keywords },
      { name: 'twitter:description', content: this.shortdesc + this.socialTags },
      { name: 'twitter:image', content: this.image },
      { name: 'twitter:image:alt', content: this.imagealt },
      { name: 'twitter:title', content: this.title },
      { name: 'twitter:url', content: this.canonical },
      { name: 'twitter:app:url:googleplay', content: environment.android.prefix + this.path },
      { name: 'twitter:app:url:ipad', content: 'TODO' },
      { name: 'twitter:app:url:iphone', content: 'TODO' },
      { property: 'al:android:url', content: environment.android.prefix + this.path },
      { property: 'al:ios:url', content: environment.ios.prefix + this.path },
      { property: 'al:web:url', content: this.canonical },
      { property: 'og:description', content: this.shortdesc },
      { property: 'og:image', content: this.image },
      { property: 'og:image:alt', content: this.imagealt },
      { property: 'og:title', content: this.title },
      { property: 'og:url', content: this.canonical }
    ];
  }
}
