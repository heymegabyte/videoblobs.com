import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import * as SpinFactory from 'string-content-spinner';

import { AppConfig } from '../app.config';
import { AppStatusCode } from '../shared/constants/enums.constant';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { UserRequest } from '../shared/interfaces/user-request.interface';
import { MetaResponse } from './interfaces/meta-response.interface';
import { MediaVideo, MediaVideoModel } from '../shared/models/media-video.model';
import { ShortLink } from '../shared/models/short-link.model';
import { UtilService } from '../shared/services/util.service';
import { ShortLinkService } from '../shared/services/short-link.service';

@Injectable()
export class MetaService {
  private spinner;

  constructor(
    private appService: AppService,
    private i18n: I18nService,
    private log: AppLogger,
    private shortLink: ShortLinkService,
    private util: UtilService
  ) {
    const spinFactory = SpinFactory.factory;
    this.spinner = spinFactory('[[', ']]', '::');
  }

  public async getMeta(req: UserRequest): Promise<MetaResponse> {
    try {
      this.log.log('Meta requested for path: ' + req.path);
      const path = req.path.replace('/api/meta/', '');
      const id = this.util.getHash(path);
      const data = await this.appService.db
        .collection('meta')
        .doc(id)
        .get();
      let response;
      if (data.exists) {
        response = data.data();
        if (response.lastUpdated < new Date().getTime() - 1000 * 60 * 60 * 240) {
          this.acquireMeta(id, path);
        }
        return response;
      } else {
        response = await this.acquireMeta(id, path);
        return response;
      }
    } catch (e) {
      this.appService.badRequest('Unable to handle metadata GET for ' + req.path, AppStatusCode.MetadataFailure, e);
    }
  }

  /*public async getPageMeta(req: UserRequest) {
        try {
            const meta = await this.getMeta(req);
            const context = Object.assign(MetaDefault, {});
            context.android.alternate = context.android.alternate + '/' + meta.path;
            context.android.url = context.android.url + '/' + meta.path;
            context.canonical = meta.canonical;
            context.description = meta.description;
            context.ios.url = context.ios.url + '/' + meta.path;
            context.keywords = meta.keywords;
            const split = path.split('/');
            const isTranslation = this.isTranslated(split[0].toLowerCase());
            context.language = isTranslation ? split[1].toLowerCase() : 'en';
            context.microsoft.task.one = await this.i18n.translate(context.language, 'microsoft-task-one-description');
            context.microsoft.task.two = await this.i18n.translate(context.language, 'microsoft-task-two-description');
            context.microsoft.task.three = await this.i18n.translate(context.language, 'microsoft-task-three-description');
            context.microsoft.task.four = await this.i18n.translate(context.language, 'microsoft-task-three-description');
        } catch (e) {
            this.appService.badRequest('Unable to generate page meta for ' + req.path, 'page-metadata-failure', e);
        }
    }*/

  private async acquireMeta(id: string, path: string) {
    const split = path.split('/');
    const isTranslation = this.isTranslated(split[0].toLowerCase());
    const type = await this.i18n.translate('slug.' + (isTranslation ? split[1] : split[0]).toLowerCase(), {
      lang: 'en'
    });
    const language = (isTranslation ? split[0] : 'en').toLowerCase();
    if (type !== 'user' && type !== 'search' && type !== 'video') {
      for (let i = 0; i < split.length; i++) {
        split[i] = split[i].toLowerCase();
      }
    }
    let meta;
    this.log.debug('Page type is: ' + type);
    if (type === 'welcome') {
      meta = await this.getWelcomeMeta(language, path);
    } else if (type === 'category') {
      const category = await this.i18n.translate('slug.' + (isTranslation ? split[2] : split[1]), { lang: 'en' });
      this.log.debug('Category is: ' + category);
      const chart = await this.i18n.translate('slug.' + (isTranslation ? split[3] : split[2]), { lang: 'en' });
      this.log.debug('Chart is: ' + chart);
      meta = await this.getCategoryMeta(language, category, chart, path);
    } else if (type === 'all') {
      const chart = await this.i18n.translate('slug.' + (isTranslation ? split[2] : split[1]), { lang: 'en' });
      this.log.debug('Chart is: ' + chart);
      meta = await this.getHomeMeta(language, chart, path);
    } else if (type === 'privacy' || type === 'terms') {
      meta = await this.getLegalMeta(language, type, path);
    } else if (type === 'search') {
      const query = isTranslation ? split[2] : split[1];
      this.log.debug('Search query is: ' + query);
      meta = await this.getSearchMeta(language, query, path);
    } else if (type === 'settings') {
      const section = await this.i18n.translate('slug.' + (isTranslation ? split[2] : split[1]), { lang: 'en' });
      this.log.debug('Settings section is: ' + section);
      meta = await this.getSettingsMeta(language, section, path);
    } else if (type === 'user') {
      const user = isTranslation ? split[2] : split[1];
      const page = await this.i18n.translate('slug.' + (isTranslation ? split[3] : split[2]), { lang: 'en' });
      meta = await this.getUserMeta(language, user, page, path);
    } else if (type === 'video' || type === 'audio') {
      const urlTitle = isTranslation ? split[2] : split[1];
      meta = await this.getMediaMeta(language, urlTitle, path);
    }
    if (meta) {
      this.saveMeta(id, meta);
      return meta;
    } else {
      throw new NotFoundException();
    }
  }

  private doesNotExist(values: string[]) {
    for (const value of values) {
      if (
        value.substring(0, 'translation'.length) === 'translation' &&
        value.substring(value.length - 'doesn\'t exist.'.length) === 'doesn\'t exist.'
      ) {
        return true;
      }
    }
    return false;
  }

  private async generateMeta(
    language: string,
    key: string,
    params: any,
    path: string,
    type?: string,
    mediaData?: MediaVideo
  ): Promise<MetaResponse> {
    const canonical = AppConfig.url + '/' + path;
    this.log.debug('Generating meta with language: ' + language + '. And key: ' + key);
    const description = await this.getMetaString(language, key + '-desc', params);
    // TODO add other cases
    let author = AppConfig.meta.author;
    let image = AppConfig.url + '/assets/images/share/' + path + '.jpg';
    if (type === 'search') {
      image = AppConfig.url + '/assets/images/share/search.jpg';
    } else if (type === 'video') {
      const split = path.split('/');
      if (split[0].length === 2) {
        split.shift();
      }
      image = 'https://' + AppConfig.storage.image + '/' + mediaData.id + '-og.jpg';
    } else if (type === 'favorites') {
      image = AppConfig.url + '/assets/images/share/user/favorites-' + language + '.jpg';
    } else if (type === 'history') {
      image = AppConfig.url + '/assets/images/share/user/history-' + language + '.jpg';
    } else if (type === 'playlists') {
      image = AppConfig.url + '/assets/images/share/user/playlists-' + language + '.jpg';
    } else if (type === 'followers') {
      image = AppConfig.url + '/assets/images/share/user/followers-' + language + '.jpg';
    } else if (type === 'following') {
      image = AppConfig.url + '/assets/images/share/user/following-' + language + '.jpg';
    } else if (type === 'terms') {
      image = AppConfig.url + '/assets/images/share/legal/terms-' + language + '.jpg';
    } else if (type === 'privacy') {
      image = AppConfig.url + '/assets/images/share/legal/privacy-' + language + '.jpg';
    } else if (type === 'home') {
      const split = path.split('/');
      if (split[0].length === 2) {
        split.shift();
      }
      image = AppConfig.url + '/assets/images/share/home/' + split[1] + '-' + language + '.jpg';
    } else if (type === 'welcome') {
      image = AppConfig.url + '/assets/images/share/default-' + language + '.jpg';
    } else if (type === 'infringement') {
      image = AppConfig.url + '/assets/images/share/legal/infringement-' + language + '.jpg';
    }
    const imagealt = await this.getMetaString(language, key + '-alt', params);
    let keywords = await this.getKeywords(language, key + '-keywords');
    if (type === 'video') {
      author = mediaData.channel.title;
      if (mediaData.tags) {
        const tags = mediaData.tags
          .filter(tag => {
            return tag.length < 15;
          })
          .map(tag => tag.trim());
        keywords = keywords + ' ' + tags.join(' ');
      }
    }
    const shortdesc = await this.getMetaString(language, key + '-short', params);
    const title = await this.getMetaString(language, key + '-title', params);
    const shortParams = new ShortLink({
      image,
      title,
      description: shortdesc,
      url: canonical
    });
    this.log.debug('Acquiring short link.');
    const shorturl = await this.getShortURL(shortParams);
    this.log.debug('Short link: ' + JSON.stringify(shorturl));
    if (this.doesNotExist([description, imagealt, keywords, shortdesc, title])) {
      throw new BadRequestException();
    }
    return {
      author,
      canonical,
      description,
      image,
      imagealt,
      keywords,
      path,
      shortdesc,
      shorturl,
      title
    };
  }

  private async getCategoryMeta(language: string, category: string, chart: string, path: string) {
    const key = 'category-' + chart;
    const translatedCategory = await this.i18n.translate('title.' + category, { lang: language });
    const doc = await this.appService.db
      .collection('stats')
      .doc(language)
      .get();
    const counts = doc.data();
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params: any = [
      { id: 0, category: translatedCategory },
      { id: 1, count: doc.exists && counts[category] ? counts[category] : 0 },
      { id: 2, site: AppConfig.title },
      { id: 3, language: lang }
    ];
    this.log.debug('Generating meta for chart.');
    return await this.generateMeta(language, key, params, path, 'category');
  }

  private async getHomeMeta(language: string, chart: string, path: string) {
    const key = 'home-' + chart;
    const doc = await this.appService.db
      .collection('stats')
      .doc(language)
      .get();
    const counts = doc.data();
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params = [
      { id: 0, count: doc.exists && counts.all ? counts.all : 0 },
      { id: 1, site: AppConfig.title },
      { id: 2, language: lang }
    ];
    return await this.generateMeta(language, key, params, path, 'home');
  }

  private async getKeywords(language: string, key: string) {
    const translation = await this.i18n.translate('meta.' + key, { lang: language });
    const shuffled = translation.split(', ').sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 14);
    return selected.join(' ');
  }

  private async getLegalMeta(language: string, page: string, path: string) {
    const key = 'legal-' + page;
    return await this.generateMeta(language, key, [], path);
  }

  private async getMetaString(language: string, key: string, params: any) {
    const translation = await this.i18n.translate('meta.' + key, { lang: language, args: params });
    return this.spinner(translation);
  }

  private async getSearchMeta(language: string, query: string, path: string) {
    const key = 'search' + (query ? '-term' : '');
    const doc = await this.appService.db
      .collection('stats')
      .doc(language)
      .get();
    const counts = doc.data();
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params = [
      { id: 0, count: doc.exists && counts.all ? counts.all : 0 },
      { id: 1, language: lang },
      { id: 2, term: decodeURIComponent(query) },
      { id: 3, site: AppConfig.title }
    ];
    return await this.generateMeta(language, key, params, path, 'search');
  }

  private async getSettingsMeta(language: string, section: string, path: string) {
    const key = 'settings-' + section;
    return await this.generateMeta(language, key, [], path);
  }

  private async getShortURL(params: ShortLink) {
    return await this.shortLink.generate(params);
  }

  private async getUserData(user: string) {
    if (this.isUserSlug(user)) {
      const ref = await this.appService.db
        .collection('users')
        .where('username', '==', user)
        .get();
      this.log.debug('Matches found for slug "' + user + '": ' + ref.size);
      if (ref.size === 1) {
        const data = ref.docs[0].data();
        this.log.debug('User data acquired: ' + JSON.stringify(data));
        return data;
      } else if (ref.size === 0) {
        throw new NotFoundException();
      } else {
        this.log.error('Multiple matches for the same username', null);
        throw new ConflictException();
      }
    } else {
      const ref = await this.appService.db
        .collection('users')
        .doc(user)
        .get();
      if (ref.exists) {
        return ref.data();
      } else {
        throw new NotFoundException();
      }
    }
  }

  private async getUserMeta(language: string, user: string, page: string, path: string) {
    let key = 'user-' + page;
    const userData = await this.getUserData(user);
    const favorites = userData.tracking && userData.tracking.favorites ? userData.tracking.favorites : 0;
    const followers = userData.tracking && userData.tracking.followers ? userData.tracking.followers : 0;
    const following = userData.tracking && userData.tracking.following ? userData.tracking.following : 0;
    const playlists = userData.tracking && userData.tracking.playlists ? userData.tracking.playlists : 0;
    const plays = userData.tracking && userData.tracking.plays ? userData.tracking.plays : 0;
    const privateHistory = userData.features && userData.features.publicHistory ? true : false;
    const site = AppConfig.title;
    const username = this.isUserSlug(user) ? user : await this.i18n.translate('misc.unknown-user', { lang: language });
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params = [
      { id: 0, favorites },
      { id: 1, followers },
      { id: 2, following },
      { id: 3, playlists },
      { id: 4, plays },
      { id: 5, site },
      { id: 6, username },
      { id: 7, language: lang }
    ];
    this.log.debug('User params: ' + JSON.stringify(params));
    if (privateHistory && page === 'history') {
      key = key + '-private';
    } else if (
      (page === 'history' && !plays) ||
      (page === 'favorites' && !favorites) ||
      (page === 'followers' && !followers) ||
      (page === 'following' && !following) ||
      (page === 'playlists' && !playlists)
    ) {
      key = key + '-none';
    }
    return await this.generateMeta(language, key, params, path, page);
  }

  private async getMediaData(urlTitle: string): Promise<MediaVideo> {
    const ref = await this.appService.db
      .collection('media')
      .where('urlTitle', '==', urlTitle)
      .get();
    if (ref.size === 1) {
      return new MediaVideoModel(ref.docs[0].data()).data;
    } else if (ref.size === 0) {
      throw new NotFoundException();
    } else {
      this.log.error('Multiple matches for the urlTitle: ' + urlTitle, null);
      throw new ConflictException();
    }
  }

  private async getMediaMeta(language: string, urlTitle: string, path: string) {
    const media = await this.getMediaData(urlTitle);
    const percentage = parseInt((parseFloat(media.likeRatio.toString()) * 100).toString(), 10);
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params = [
      { id: 0, comments: media.comments },
      { id: 1, dislikes: media.dislikes },
      { id: 2, favorites: media.favorites },
      { id: 3, likes: media.likes },
      { id: 4, plays: media.plays },
      { id: 5, site: AppConfig.title },
      { id: 6, views: media.views },
      { id: 7, language: lang },
      { id: 8, percentage },
      { id: 9, category: media.category.name },
      { id: 10, title: media.title }
    ];
    return await this.generateMeta(language, 'video', params, path, 'video', media);
  }

  private async getWelcomeMeta(language: string, path: string) {
    const key = 'welcome';
    const doc = await this.appService.db
      .collection('stats')
      .doc(language)
      .get();
    const counts = doc.data();
    const lang = await this.i18n.translate('language.' + language, { lang: language });
    const params = [
      { id: 0, count: doc.exists && counts.all ? counts.all : 0 },
      { id: 1, site: AppConfig.title },
      { id: 2, language: lang }
    ];
    return await this.generateMeta(language, key, params, path, 'welcome');
  }

  private isTranslated(param: string) {
    return param.length === 2 && AppConfig.languages.indexOf(param) !== -1;
  }

  private isUserSlug(slug: string) {
    return slug.length !== 28;
  }

  private async saveMeta(id: string, meta: MetaResponse) {
    meta.lastUpdated = new Date().getTime();
    await this.appService.db
      .collection('meta')
      .doc(id)
      .set(meta);
  }
}
