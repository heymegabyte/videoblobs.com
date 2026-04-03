import { Util } from '@base/core/services/util.service';

export interface BookmarkOptions {
  contentType: string;
  image: string;
  itemId: string;
  path: string;
  title: string;
  url: string;
}

export class Bookmark {
  contentType: string;
  image: string;
  itemId: string;
  path: string;
  title: string;
  url: string;

  constructor(data: BookmarkOptions) {
    this.contentType = data.contentType;
    this.image = data.image;
    this.itemId = data.itemId;
    this.path = data.path;
    this.title = data.title;
    this.url = data.url;
  }
}
