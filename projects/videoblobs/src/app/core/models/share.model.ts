import { Util } from '@base/core/services/util.service';

export interface ShareOptions {
  canonical: string;
  contentType: string;
  dialogTitle: string;
  image: string;
  itemId: string;
  path: string;
  text: string;
  tags: string;
  title: string;
  url: string;
}

export class ShareData {
  canonical: string;
  contentType: string;
  dialogTitle: string;
  image: string;
  itemId: string;
  path: string;
  text: string;
  tags: string;
  title: string;
  url: string;

  constructor(data: ShareOptions) {
    this.canonical = data.canonical;
    this.contentType = data.contentType;
    this.dialogTitle = data.dialogTitle;
    this.image = data.image;
    this.itemId = data.itemId;
    this.path = data.path;
    this.text = data.text;
    this.tags = data.tags;
    this.title = data.title;
    this.url = data.url;
  }
}
