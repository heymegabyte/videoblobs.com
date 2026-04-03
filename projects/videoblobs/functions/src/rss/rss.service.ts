import { Injectable, NotFoundException } from '@nestjs/common';
import { Request } from 'express';
import { I18nService } from 'nestjs-i18n';

import { AppConfig } from '../app.config';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { CategoryArray, CategoryMap } from '../shared/constants/category.constant';
import { MediaVideoModel } from '../shared/models/media-video.model';
import { MetaService } from '../meta/meta.service';
import { ShortLink, ShortLinkData } from '../shared/models/short-link.model';
import { ShortLinkService } from '../shared/services/short-link.service';
import { UtilService } from '../shared/services/util.service';
import { Languages } from '../constants';

// Source: http://www.rssboard.org/media-rss#media-title
// Look into media:community
// TODO media:comments

// TODO Add player URL
@Injectable()
export class RSSService {
  constructor(
    private appService: AppService,
    private i18n: I18nService,
    private log: AppLogger,
    private metaService: MetaService,
    private shortLink: ShortLinkService
  ) {
    this.log.debug('Initialized RSS service');
  }

  public async getContext(req: Request) {
    const path = req.path.replace('/rss.xml', '').substring(1);
    this.log.debug('Acquiring RSS reference');
    const ref = await this.appService.db
      .collection('rss')
      .where('path', '==', path)
      .get();
    this.log.debug('Acquired RSS reference');
    if (ref.size) {
      const data = ref.docs[0].data();
      if (data.lastUpdated < new Date().getTime() - 1000 * 60 * 60 * 24) {
        this.generateContext(path);
      }
      return data.compiled;
    } else {
      const data = await this.generateContext(path);
      return data;
    }
  }

  private async generateContext(path: string) {
    const split = path.split('/');
    const language = this.isTranslated(split[0]) ? split[0] : 'en';
    const metaPath: any = { path };
    const localizeTrigger = await this.getChannelCategory(path, language);
    const context: any = await this.metaService.getMeta(metaPath);
    context.author = AppConfig.title;
    context.baseUrl = AppConfig.url;
    context.category = localizeTrigger;
    context.channelTitle = await this.getChannelTitle(path, language, context);
    context.generator = await this.i18n.translate('rss.generator', { lang: language });
    context.languageLocale = Languages[language].locale;
    context.lastBuildDate = UtilService.publishDate(new Date());
    context.managingEditor = await this.i18n.translate('rss.managing-editor', { lang: language });
    context.pinOnPinterest = await this.i18n.translate('rss.share-pinterest', { lang: language });
    context.postOnTumblr = await this.i18n.translate('rss.share-tumblr', { lang: language });
    context.rssLink = AppConfig.url + '/' + path + '/rss.xml';
    context.shareOnFacebook = await this.i18n.translate('rss.share-facebook', { lang: language });
    context.ttl = await this.getTTL(path, language);
    context.tweetOnTwitter = await this.i18n.translate('rss.share-twitter', { lang: language });
    context.watch = await this.i18n.translate('rss.watch', { lang: language });
    context.webMaster = await this.i18n.translate('rss.web-master', { lang: language });
    context.items = await this.getItems(path, language);
    return context;
  }

  private async getChannelTitle(path: string, language: string, context: any) {
    const localized = await this.localizePath(path, language);
    if (localized[0] === 'category') {
      const chart = await this.i18n.translate('title.' + localized[1], { lang: language });
      const type = await this.i18n.translate('title.' + localized[2], { lang: language });
      return type + ' ' + chart;
    } else if (localized[0] === 'all') {
      const chart = await this.i18n.translate('title.videos', { lang: language });
      const type = await this.i18n.translate('title.' + localized[1], { lang: language });
      return type + ' ' + chart;
    } else if (localized[0] === 'user') {
      return context.title;
    } else if (localized[0] === 'search') {
      // TODO
    }
  }

  private async getChannelCategory(path: string, language: string) {
    const localized = await this.localizePath(path, language);
    if (localized[0] === 'category') {
      return await this.i18n.translate('title.' + localized[1], { lang: language });
    } else if (localized[0] === 'all') {
      return await this.i18n.translate('rss.all-videos-category', { lang: language });
    } else if (localized[0] === 'user') {
      return await this.i18n.translate('rss.user-' + localized[2] + '-category', { lang: language });
    } else if (localized[0] === 'search') {
      // TODO
    }
  }

  private async getItems(path: string, language: string) {
    const localized = await this.localizePath(path, language);
    if (localized[0] === 'category') {
      if (localized[2] === 'popular') {
        // TODO better algorithm for popular
        const ref = await this.appService.db
          .collection('media')
          .where('category.name', '==', CategoryMap[localized[1]])
          .orderBy('views')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      } else if (localized[2] === 'latest') {
        const ref = await this.appService.db
          .collection('media')
          .where('category.name', '==', CategoryMap[localized[1]])
          .orderBy('lastUpdated')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      } else if (localized[2] === 'trending') {
        // TODO make an algorithm for trending
        const ref = await this.appService.db
          .collection('media')
          .where('category.name', '==', CategoryMap[localized[1]])
          .orderBy('likes')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      }
    } else if (localized[0] === 'all') {
      if (localized[1] === 'popular') {
        const ref = await this.appService.db
          .collection('media')
          .orderBy('views')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      } else if (localized[1] === 'latest') {
        const ref = await this.appService.db
          .collection('media')
          .orderBy('lastUpdated')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      } else if (localized[1] === 'trending') {
        const ref = await this.appService.db
          .collection('media')
          .orderBy('likes')
          .limit(20)
          .get();
        return await this.mapFirestoreCollection(ref.docs, language);
      }
    } else if (localized[0] === 'user') {
      if (localized[2] === 'favorites') {
        // TODO
      } else if (localized[2] === 'history') {
        // TODO
      } else if (localized[2] === 'playlists') {
        // TODO
      }
    } else if (localized[0] === 'search') {
      const term = decodeURIComponent(localized[1]);
      // TODO
    }
  }

  private async getTTL(path: string, language: string) {
    const localized = await this.localizePath(path, language);
    const minutes = Math.floor(AppConfig.ttl[localized[0]] / 60 / 1000);
    return minutes;
  }

  private isTranslated(param: string) {
    return param.length === 2 && AppConfig.languages.indexOf(param) !== -1;
  }

  private async localizePath(path: string, language: string) {
    const split = path.split('/');
    if (split[0].length === 2) {
      split.shift();
    }
    const localized = [];
    for (const part of split) {
      const param = await this.i18n.translate('slug.' + part, { lang: language });
      localized.push(param);
    }
    if (localized[0] === 'category') {
      if (localized.length !== 3) {
        throw new NotFoundException();
      } else if (localized[2] !== 'popular' && localized[2] !== 'latest' && localized[2] !== 'trending') {
        throw new NotFoundException();
      } else if (CategoryArray.indexOf(localized[1]) === -1) {
        throw new NotFoundException();
      }
    } else if (localized[0] === 'all') {
      if (localized.length !== 2) {
        throw new NotFoundException();
      } else if (localized[1] !== 'popular' && localized[1] !== 'latest' && localized[1] !== 'trending') {
        throw new NotFoundException();
      }
    } else if (localized[0] === 'user') {
      if (localized.length !== 3) {
        throw new NotFoundException();
      } else if (localized[2] !== 'favorites' && localized[2] !== 'history' && localized[2] !== 'playlists') {
        throw new NotFoundException();
      }
    } else if (localized[0] === 'search') {
      if (localized.length !== 2) {
        throw new NotFoundException();
      }
    } else {
      throw new NotFoundException();
    }
    return localized;
  }

  private async mapFirestoreCollection(docs: any[], language: string) {
    return Promise.all(
      docs.map(async doc => {
        const data = doc.data();
        const media = new MediaVideoModel(data);
        await media.init(language, this.i18n);
        await media.acquireMeta(this.metaService);
        await media.acquireShortUrl('RSS', this.shortLink);
        return media.RSSItem;
      })
    );
  }
}
