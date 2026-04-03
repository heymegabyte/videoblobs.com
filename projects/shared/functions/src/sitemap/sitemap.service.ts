import { Injectable, NotFoundException } from '@nestjs/common';
import { Request } from 'express';
import { I18nService } from 'nestjs-i18n';

import { AppConfig } from '../app.config';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { CategoryArray, CategoryMap } from '../shared/constants/category.constant';
import { MainSitemap } from './constants/sitemap.constant';
import { MetaService } from '../meta/meta.service';
import { Sitemaps } from './constants/sitemap.constant';
import { UtilService } from '../shared/services/util.service';

export interface SiteMapEntry {
  url: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
  image?: SiteMapEntryImage[];
  video?: SiteMapEntryVideo[];
}

export interface SiteMapEntryImage {
  caption?: string;
  loc: string;
  title?: string;
}

export interface SiteMapEntryVideo {
  creditName: string;
  creditUrl: string;
  description: string;
  thumbnail: string;
  title: string;
  content: string;
  player?: string; // Embed URL for video widget
  duration?: number; // Recommended value in seconds
  rating?: string; // Value from 0.0 to 5.0
  views?: number;
  publishDate?: string; // In ISO format
  familyFriendly?: 'yes' | 'no'; // no if the video should be available only with SafeSearch off.
  requiresSubscription?: 'yes' | 'no';
  live?: 'yes' | 'no';
  category?: string;
}

export interface SiteMapIndexEntry {
  loc: string;
  lastmod?: string;
}

@Injectable()
export class SitemapService {
  constructor(
    private appService: AppService,
    private i18n: I18nService,
    private log: AppLogger,
    private meta: MetaService
  ) {}

  public async getContext(req: Request) {
    const path = req.url
      .replace('-sitemap.xml', '')
      .substring(1)
      .replace('.xml', '');
    const split = path.split('/');
    const isTranslation = split[0].length === 2;
    const language = isTranslation ? split[0] : 'en';
    const key = isTranslation ? split[1] : split[0];
    if (isTranslation) {
      if (split.length > 2) {
        throw new NotFoundException();
      }
    } else {
      if (split.length > 1) {
        throw new NotFoundException();
      }
    }
    if (key === 'sitemap') {
      return this.mainPages(language);
    }
    const userPages = [];
    for (const lang of AppConfig.languages) {
      userPages.push(await this.i18n.translate('slug.users', { lang }));
    }
    const userPageTranslations = await Promise.all(userPages);
    for (const translation of userPageTranslations) {
      if (translation === key) {
        return this.userPages(language);
      }
    }
    const categoryPages = [];
    for (const lang of AppConfig.languages) {
      for (const slug of CategoryArray) {
        categoryPages.push(await this.i18n.translate('slug.' + slug, { lang }));
      }
    }
    const categoryPageTranslations = await Promise.all(categoryPages);
    for (const translation of categoryPageTranslations) {
      if (translation === key) {
        return this.categoryPages(key, language);
      }
    }
    // Nothing returned, so throw not found exception
    throw new NotFoundException();
  }

  public async getIndexContext(req: Request) {
    const context = {
      sitemaps: []
    };
    const doc = await this.appService.db
      .collection('sitemaps')
      .doc('lastModified')
      .get();
    const lastModified = doc.exists ? doc.data() : {};
    for (const sitemap of Sitemaps) {
      for (const language of AppConfig.languages) {
        const translation = await this.i18n.translate('slug.' + sitemap, { lang: language });
        const map: SiteMapIndexEntry = {
          loc:
            AppConfig.url +
            '/' +
            (language === 'en' ? '' : language + '/') +
            (sitemap === 'sitemap' ? 'sitemap.xml' : translation + '-sitemap.xml')
        };
        if (lastModified[translation]) {
          map.lastmod = new Date(lastModified[translation]).toISOString();
        } else if (sitemap === 'sitemap' && lastModified[language]) {
          // TODO Add lastmod for language
          map.lastmod = new Date(lastModified[language]).toISOString();
        }
        context.sitemaps.push(map);
      }
    }
    return context;
  }

  private async categoryPages(key: string, language: string) {
    const video = await this.i18n.translate('slug.video', { lang: language });
    const context = {
      pages: []
    };
    const docs = await this.appService.db
      .collection('media')
      .where('language', '==', language)
      .where('category.name', '==', CategoryMap[key])
      .get();
    for (const doc of docs.docs) {
      const data = doc.data();
      if (data.urlTitle) {
        const metaOptions: any = { path: 'video/' + data.urlTitle };
        const meta = await this.meta.getMeta(metaOptions);
        // TODO Add player embed link here
        const update: SiteMapEntry = {
          changefreq: 'monthly',
          priority: '0.5',
          url: AppConfig.url + (language === 'en' ? '' : '/' + language) + '/' + video + '/' + data.urlTitle,
          image: [],
          video: [
            {
              content: 'https://' + AppConfig.storage.media + '/' + data.id + '.mp4',
              creditName: data.channel && data.channel.title ? data.channel.title : AppConfig.title,
              creditUrl:
                data.channel && data.channel.id ? 'https://www.youtube.com/channel/' + data.channel.id : AppConfig.url,
              description: meta.description,
              duration: data.duration,
              rating: UtilService.getRating(data),
              thumbnail: 'https://' + AppConfig.storage.image + '/' + data.id + '.jpg',
              title: meta.title,
              views: data.plays,
              publishDate: new Date(data.publishTime).toISOString(),
              familyFriendly: 'yes',
              requiresSubscription: 'no',
              live: 'no',
              category: CategoryMap[key]
            }
          ]
        };
        for (const imageType of AppConfig.imageTypes) {
          update.image.push({
            loc: 'https://' + AppConfig.storage.image + '/' + data.id + imageType
          });
        }
        // TODO: Change lastUpdated when meta changes
        if (data.lastUpdated) {
          update.lastmod = new Date(data.lastUpdated).toISOString();
        }
        context.pages.push(update);
      } else {
        this.log.error('Document with missing urlTitle: ' + doc.id, null);
      }
    }
    return context;
  }

  // TODO lastmod for popular/trending/other pages
  private async mainPages(language: string) {
    const doc = await this.appService.db
      .collection('sitemaps')
      .doc('lastModified')
      .get();
    const lastModified = doc.exists ? doc.data() : {};
    const context = {
      pages: []
    };
    for (const sitemap of MainSitemap) {
      let url = AppConfig.url + (language === 'en' ? '' : '/' + language);
      let latestPage;
      let prevId;
      let prevSlug;
      if (sitemap.rss) {
        for (const id of sitemap.id) {
          const translation = await this.i18n.translate('slug.' + id, { lang: language });
          url = url + '/' + translation;
          if (id === 'latest') {
            latestPage = prevSlug;
          }
          prevId = id;
          prevSlug = translation;
        }
        url = url + '/rss.xml';
      } else {
        for (const id of sitemap.id) {
          const translation = await this.i18n.translate('slug.' + id, { lang: language });
          url = url + '/' + translation;
          if (id === 'latest') {
            latestPage = prevSlug;
          }
          prevId = id;
          prevSlug = translation;
        }
      }
      const update: SiteMapEntry = {
        url,
        changefreq: sitemap.changefreq,
        priority: sitemap.priority
      };
      if (latestPage && lastModified[latestPage]) {
        update.lastmod = new Date(lastModified[latestPage]).toISOString();
      } else if (prevId === 'latest' && lastModified[language]) {
        update.lastmod = new Date(lastModified[language]).toISOString();
      }
      context.pages.push(update);
    }
    return context;
  }

  // TODO User pages
  private async userPages(language: string) {
    const user = await this.i18n.translate('slug.user', { lang: language });
    const favorites = await this.i18n.translate('slug.favorites', { lang: language });
    const history = await this.i18n.translate('slug.history', { lang: language });
    const context = {
      pages: []
    };
    const docs = await this.appService.db.collection('users').get();
    for (const doc of docs.docs) {
      const data = doc.data();
      if (data.username || data.uid) {
        const update: any = {
          changefreq: 'monthly',
          priority: '0.5',
          url:
            AppConfig.url +
            (language === 'en' ? '' : '/' + language) +
            '/' +
            user +
            '/' +
            (data.username ? data.username : data.uid) +
            '/' +
            favorites
        };
        // TODO: Add lastFavorited
        if (data.lastFavorited) {
          update.lastmod = new Date(data.lastFavorited).toISOString();
        }
        context.pages.push(update);
        if (data.features && data.features.publicHistory) {
          const historyUpdate: any = {
            changefreq: 'monthly',
            priority: '0.4',
            url:
              AppConfig.url +
              (language === 'en' ? '' : '/' + language) +
              '/' +
              user +
              '/' +
              (data.username ? data.username : data.uid) +
              '/' +
              history
          };
          // TODO: Add lastPlayed
          if (data.lastPlayed) {
            historyUpdate.lastmod = new Date(data.lastPlayed).toISOString();
          }
          context.pages.push(historyUpdate);
        }
      }
    }
    return context;
  }
}
