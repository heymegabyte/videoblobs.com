import { HttpService, Injectable, NotFoundException } from '@nestjs/common';
import * as Pinterest from 'node-pinterest';
import * as puppeteer from 'puppeteer';

import { AppConfig } from '../app.config';
import { AppLogger } from '../shared/services/logger.service';
import { AppService } from '../app.service';
import { FileData } from '../shared/interfaces/file-data.interface';
import { FileType } from '../shared/constants/enums.constant';
import { IFTTTBlogger } from './models/ifttt-blogger.model';
import { IFTTTFacebook } from './models/ifttt-facebook.model';
import { IFTTTTumblr } from './models/ifttt-tumblr.model';
import { IFTTTTwitter } from './models/ifttt-twitter.model';
import { IFTTTWordPress } from './models/ifttt-wordpress.model';
import { MetaService } from '../meta/meta.service';
import { MetaResponse } from '../meta/interfaces/meta-response.interface';
import { PinterestPost } from './models/pinterest-post.model';
import { ShortLink, ShortLinkData } from '../shared/models/short-link.model';
import { ShortLinkService } from '../shared/services/short-link.service';
import { UtilService } from '../shared/services/util.service';

@Injectable()
export class SocialService {
  private mediaRef;

  constructor(
    private appService: AppService,
    private http: HttpService,
    private log: AppLogger,
    private meta: MetaService,
    private shortLink: ShortLinkService,
    private util: UtilService
  ) {
    this.mediaRef = this.appService.db.collection('media');
  }

  public async acquireFacebookShareImage(
    id: string,
    title: string,
    views: number,
    likes: number,
    dislikes: number,
    language: string = 'en'
  ): Promise<string> {
    const url =
      AppConfig.facebook[language].shareTemplate +
      '?id=' +
      id +
      '&title=' +
      title +
      '&views=' +
      views +
      '&likes=' +
      likes +
      '&dislikes=' +
      dislikes;
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({
      width: 1200,
      height: 630
    });
    await page.goto(url);
    await new Promise(resolve =>
      setTimeout(() => {
        resolve();
      }, 3000)
    );
    const name = id + '-og.jpg';
    const path = AppConfig.tmp + name;
    await page.screenshot({ path });
    await browser.close();
    const fileData: FileData = {
      name,
      path,
      type: FileType.JPG
    };
    await this.util.uploadFile(fileData);
    return 'https://' + AppConfig.storage.image + '/' + name;
  }

  public async acquirePinterestShareImage(
    id: string,
    title: string,
    views: number,
    likes: number,
    dislikes: number,
    language: string = 'en'
  ): Promise<string> {
    let url =
      AppConfig.pinterest[language].shareTemplate +
      '?id=' +
      id +
      '&title=' +
      title +
      '&views=' +
      views +
      '&likes=' +
      likes +
      '&dislikes=' +
      dislikes;
    // Random number 1-4 since there are 4 pinterest templates
    const randomNumber = Math.ceil(Math.random() * 4);
    url = url.replace('.html', '-' + randomNumber + '.html');
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport(AppConfig.pinterest.viewports[randomNumber]);
    await page.goto(url);
    await new Promise(resolve =>
      setTimeout(() => {
        resolve();
      }, 3000)
    );
    const name = id + '-pinterest.jpg';
    const path = AppConfig.tmp + name;
    await page.screenshot({ path });
    await browser.close();
    const fileData: FileData = {
      name,
      path,
      type: FileType.JPG
    };
    await this.util.uploadFile(fileData);
    return 'https://' + AppConfig.storage.image + '/' + name;
  }

  public async dailyPost() {
    const oneDay = new Date().getTime() - 1000 * 60 * 60 * 24 * 2;
    const ref = await this.appService.db
      .collection('media')
      .where('firstSeen', '>', oneDay)
      .get();
    if (!ref.size) {
      throw new NotFoundException();
    }
    const data = ref.docs
      .map(doc => {
        return {
          id: doc.id,
          ...doc.data()
        };
      })
      .sort((a, b) => {
        return b.likeRatio - a.likeRatio;
      });
    const nominee = data[0];
    const metaOptions: any = { path: 'video/' + nominee.urlTitle };
    const meta = await this.meta.getMeta(metaOptions);
    await Promise.all([
      this.postBlogger(meta),
      this.postFacebook(meta),
      this.postTumblr(meta, nominee.id),
      this.postWordPress(meta)
    ]);
  }

  private async getVideoData(path: string) {
    const split = path.split('/');
    if (split[0].length === 2) {
      split.shift();
    }
    split.shift();
    const ref = await this.appService.db
      .collection('media')
      .where('urlTitle', '==', split[0])
      .get();
    if (!ref.size) {
      this.log.log('Unable to find match for path: ' + path);
    }
    const doc = ref.docs[0];
    return doc.data();
  }

  public async postPinterest(meta: MetaResponse, image: string, id: string, language = 'en') {
    try {
      const pinterestAPI = Pinterest.init(AppConfig.pinterest[language].key);
      const shortLinkParams: ShortLinkData = {
        campaign: 'Pinterest Poster',
        description: meta.shortdesc,
        image: meta.image,
        source: 'Pinterest',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const video = await this.getVideoData(meta.path);
      const boards = await pinterestAPI.api('me/boards');
      const board = boards.data.find(o => o.name === video.category.name.replace('People & Blogs', 'People/Blogs'));
      const pinterest = new PinterestPost(meta, shortUrl, board.id, image);
      await pinterestAPI.api('pins', {
        method: 'POST',
        body: pinterest.postData
      });
      await this.mediaRef.doc(id).set(
        {
          tracking: {
            pinterest: true,
            pinterestTime: new Date().getTime()
          }
        },
        { merge: true }
      );
    } catch (e) {
      this.log.error('Failed to post to Pinterest', e);
    }
  }

  public async postBlogger(meta: MetaResponse) {
    try {
      const shortLinkParams: ShortLinkData = {
        campaign: 'Daily Blogger Post',
        description: meta.shortdesc,
        image: meta.image,
        source: 'Blogger',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const blogger = new IFTTTBlogger(meta, shortUrl);
      await this.http.post(AppConfig.ifttt.blogger, blogger.postData).toPromise();
    } catch (e) {
      this.log.error('Failed to post to Blogger', e);
    }
  }

  public async postFacebook(meta: MetaResponse) {
    try {
      const shortLinkParams: ShortLinkData = {
        campaign: 'Daily Facebook Post',
        description: meta.shortdesc,
        image: meta.image,
        source: 'Facebook',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const facebook = new IFTTTFacebook(meta, shortUrl);
      await this.http.post(AppConfig.ifttt.facebook, facebook.postData).toPromise();
    } catch (e) {
      this.log.error('Failed to post to Facebook', e);
    }
  }

  public async postTumblr(meta: MetaResponse, id: string) {
    try {
      const shortLinkParams: ShortLinkData = {
        campaign: 'Daily Tumblr Post',
        description: meta.shortdesc,
        image: meta.image,
        source: 'Tumblr',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const tumblr = new IFTTTTumblr(meta, id, shortUrl);
      await this.http.post(AppConfig.ifttt.tumblr, tumblr.postData).toPromise();
    } catch (e) {
      this.log.error('Failed to post to Tumblr', e);
    }
  }

  public async postTwitter(meta: MetaResponse, id: string, campaign = 'Item Acquired') {
    try {
      const shortLinkParams: ShortLinkData = {
        campaign,
        description: meta.shortdesc,
        image: meta.image,
        source: 'Twitter',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const twitter = new IFTTTTwitter(meta, shortUrl);
      await this.http.post(AppConfig.ifttt.twitter, twitter.postData).toPromise();
      await this.mediaRef.doc(id).set(
        {
          tracking: {
            twitter: true,
            twitterTime: new Date().getTime()
          }
        },
        { merge: true }
      );
    } catch (e) {
      this.log.error('Failed to post to Twitter', e);
    }
  }

  public async postWordPress(meta: MetaResponse) {
    try {
      const shortLinkParams: ShortLinkData = {
        campaign: 'Daily WordPress Post',
        description: meta.shortdesc,
        image: meta.image,
        source: 'WordPress',
        title: meta.title,
        url: meta.canonical
      };
      const shortLink = new ShortLink(shortLinkParams);
      const shortUrl = await this.shortLink.generate(shortLink);
      const wordpress = new IFTTTWordPress(meta, shortUrl);
      await this.http.post(AppConfig.ifttt.wordpress, wordpress.postData).toPromise();
    } catch (e) {
      this.log.error('Failed to post to WordPress', e);
    }
  }
}
