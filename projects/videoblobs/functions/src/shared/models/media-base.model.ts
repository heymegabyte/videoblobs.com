import { I18nService } from 'nestjs-i18n';

import { AppConfig } from '../../app.config';
import { Language, LanguageLookup, MediaLicense, MediaProvider, MediaProviderLookup } from '../constants/enums.constant';
import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { MetaService } from '../../meta/meta.service';
import { ShortLink, ShortLinkData } from './short-link.model';
import { ShortLinkService } from '../services/short-link.service';
import { UtilService } from '../services/util.service';

export const UNKNOWN_FIELD = 'UNKNOWN';

export class MediaBaseModel {
  comments: number;
  description: string;
  favorites: number;
  finishes: number;
  firstSeen: number;
  id: string;
  language: Language;
  lastUpdated = new Date().getTime();
  license: MediaLicense;
  link: string;
  meta: MetaResponse;
  path: string;
  plays: number;
  provider: MediaProvider;
  shortUrl: string;
  srcLength: number;
  tags: string[];
  title: string;
  tracking: any;
  urlTitle: string;

  constructor(data: any) {
    this.comments = data.comments ? data.comments : 0;
    this.description = data.description ? data.description : 'No description';
    this.favorites = data.favorites ? data.favorites : 0;
    this.finishes = data.finishes ? data.finishes : 0;
    this.firstSeen = data.firstSeen ? data.firstSeen : 0;
    this.id = data.id ? data.id : UNKNOWN_FIELD;
    this.language = data.language ? LanguageLookup[data.language] : Language.Unknown;
    this.plays = data.plays ? data.plays : 0;
    this.provider = data.provider ? MediaProviderLookup[data.provider] : MediaProvider.Unknown;
    this.srcLength = data.srcLength ? data.srcLength : 0;
    this.tags = data.tags && data.tags.length ? data.tags : [];
    this.title = data.title ? data.title : UNKNOWN_FIELD;
    this.tracking = data.tracking ? data.tracking : {};
    this.urlTitle = data.urlTitle ? data.urlTitle : UNKNOWN_FIELD;
  }

  public get baseMediaObject() {
    return {
      comments: this.comments,
      description: this.description,
      favorites: this.favorites,
      finishes: this.finishes,
      firstSeen: this.firstSeen,
      id: this.id,
      language: this.language,
      plays: this.plays,
      provider: this.provider,
      srcLength: this.srcLength,
      tags: this.tags,
      title: this.title,
      tracking: this.tracking,
      urlTitle: this.urlTitle
    };
  }

  public get socialTags() {
    const tags = UtilService.getRandomElements(this.meta.keywords.split(' '), 2);
    tags.push('blobs');
    return tags;

  }

  public async acquireMeta(metaService: MetaService, path?: string) {
    path = path ? path : this.path;
    const metaPath: any = { path };
    const meta: any = await metaService.getMeta(metaPath);
    this.addMeta(meta);
  }

  public async acquireShortUrl(source: string, shortLink: ShortLinkService, path?: string) {
    path = path ? path : this.path;
    this.shortUrl = await shortLink.generate(this.generateShortLinkParams(path, source));
  }

  public async initBase(language: string, i18n: I18nService) {
    const mediaSlug = await i18n.translate(AppConfig.media.slug, { lang: language });
    this.path = (language === 'en' ? '' : (language + '/')) + mediaSlug + '/' + this.urlTitle;
  }

  private addMeta(data: MetaResponse) {
    this.meta = {
      author: data.author ? data.author : UNKNOWN_FIELD,
      canonical: data.canonical ? data.canonical : UNKNOWN_FIELD,
      description: data.description ? data.description : UNKNOWN_FIELD,
      image: data.image ? data.image : UNKNOWN_FIELD,
      imagealt: data.imagealt ? data.imagealt : UNKNOWN_FIELD,
      keywords: data.keywords ? data.keywords : UNKNOWN_FIELD,
      path: data.path ? data.path : UNKNOWN_FIELD,
      shortdesc: data.shortdesc ? data.shortdesc : UNKNOWN_FIELD,
      shorturl: data.shorturl ? data.shorturl : UNKNOWN_FIELD,
      title: data.title ? data.title : UNKNOWN_FIELD
    };
  }

  private generateShortLinkParams(path: string, source: string): ShortLink {
    if (this.meta) {
      const shortLinkParams: ShortLinkData = {
        source,
        description: this.meta.shortdesc,
        image: this.meta.image,
        title: this.meta.title,
        url: AppConfig.url + '/' + path
      };
      return new ShortLink(shortLinkParams);
    } else {
      throw Error('Must addMeta() before generating short link parameters');
    }
  }
}
