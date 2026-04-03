import { CategoryIcons, CategoryIdSlugs, CategoryIdMap } from '@base/constants';
import { environment } from '@environment';
import { Util } from '@base/core/services/util.service';

export interface MediaItemDoc {
  caption: boolean;
  category: {
    id: string;
    name: string;
  };
  channel: {
    id: string;
    title: string;
  };
  comments: number;
  definition: string;
  description: string;
  dimension: string;
  dislikes: number;
  duration: number;
  etag: string;
  favorites: number;
  finishes: number;
  firstSeen: number;
  id: string;
  language: string;
  lastUpdated: number;
  license: string;
  likes: number;
  plays: number;
  projection: string;
  provider: string;
  publishTime: number;
  tags: string[];
  term: string;
  title: string;
  urlTitle: string;
  views: number;
}

interface MediaItemData extends MediaItemDoc {
  doc: any;
}

export class MediaItem {
  public categoryId: string;
  public categorySlug: string;
  public categoryTitle: string;
  public channelId: string;
  public channelTitle: string;
  public description: string;
  public dislikes = 0;
  public doc;
  public favorites = 0;
  public finishes = 0;
  public hashtags = [];
  public icon: string;
  public id: string;
  public license: string;
  public likeRatio = 0;
  public likes = 0;
  public offline;
  public plays = 0;
  public publishTime: Date;
  public strippedTags = [];
  public supportsDash = false;
  public tags = [];
  public title: string;
  public truncatedDescription: string;
  public truncatedTitle: string;
  public urlTitle: string;
  public urlTitleDecoded: string;
  public valid = true;
  public views = 0;

  constructor(public data: MediaItemData) {
    try {
      this.categoryId = data.category && data.category.id ? data.category.id : 'Unknown category'; // TODO
      this.categorySlug = data.category && data.category.id ? CategoryIdSlugs[data.category.id] : '1';
      this.categoryTitle = data.category && data.category.id ? CategoryIdMap[data.category.id] : 'Unknown category';
      this.channelId = data.channel && data.channel.id ? data.channel.id : 'Unknown channel ID';
      this.channelTitle = data.channel && data.channel.title ? data.channel.title : 'Unknown channel';
      this.description = data.description ? data.description : 'No description.';
      this.dislikes = data.dislikes ? data.dislikes : 0;
      this.doc = data.doc;
      this.favorites = data.favorites ? data.favorites : 0;
      this.finishes = data.finishes ? data.finishes : 0;
      this.icon = data.category && data.category.id ? CategoryIcons[CategoryIdSlugs[data.category.id]] : 'bug';
      this.id = data.id;
      this.license = data.license ? data.license : 'Unknown license';
      this.likeRatio = data.likes && data.dislikes ? 1 - data.dislikes / (data.likes + data.dislikes) : 0;
      this.likes = data.likes ? data.likes : 0;
      this.plays = data.plays ? data.plays : 0;
      this.publishTime = data.publishTime ? new Date(data.publishTime) : new Date();
      this.strippedTags = data.tags ? this.stripTags(data.tags) : [];
      if (Util.hashtagMap[this.id]) {
        this.hashtags = Util.hashtagMap[this.id];
      } else {
        this.hashtags = Util.getRandomElements(this.strippedTags, environment.limits.listResultTags);
        Util.hashtagMap[this.id] = this.hashtags;
      }
      this.tags = data.tags ? data.tags : [];
      this.title = data.title ? data.title : 'Untitled Video';
      this.truncatedDescription =
        data.description && data.description.length > 124
          ? data.description.substring(0, 124) + '...'
          : data.description;
      this.truncatedTitle = data.title.length > 78 ? data.title.substring(0, 78) + '...' : data.title;
      this.urlTitle = data.urlTitle ? data.urlTitle : 'UnknownURL';
      this.urlTitleDecoded = decodeURIComponent(this.urlTitle);
      this.views = data.views ? data.views : 0;
    } catch (e) {
      this.valid = false;
      if (!environment.production) {
        console.error('Error processing media item', e);
      }
    }
  }

  private stripTags(tags: string[]) {
    const strippedTags = [];
    tags.forEach(tag => {
      const stripped = tag.replace(/ /g, '');
      if (stripped.length < 14) {
        strippedTags.push({
          tag,
          stripped
        });
      }
    });
    return strippedTags;
  }
}
