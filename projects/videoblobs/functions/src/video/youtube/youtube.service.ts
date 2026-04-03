import { HttpService, Injectable } from '@nestjs/common';
// import * as coconut from 'coconutjs';
import * as ffmpeg from 'fluent-ffmpeg';
import * as ffmpegStatic from 'ffmpeg-static';
import * as ffprobeStatic from 'ffprobe-static';
import * as fs from 'fs';
import * as moment from 'moment';
import { I18nService } from 'nestjs-i18n';
import * as sharp from 'sharp';
import * as YouTubeDownload from 'ytdl-core';
import * as YouTubeNode from 'youtube-node';

import { AlgoliaService } from '../../algolia/algolia.service';
import { AppConfig } from '../../app.config';
import { AppLogger } from '../../shared/services/logger.service';
import { AppService } from '../../app.service';
import { CategoryIdSlugMap, CategoryIdTitleMap } from './constants/categories.constant';
// import { CoconutService } from '../coconut/coconut.service';
import { CommonWords } from '../../shared/constants/common-words.constant';
import { FileData } from '../../shared/interfaces/file-data.interface';
import { FileType, MediaHost } from '../../shared/constants/enums.constant';
import { MetaService } from '../../meta/meta.service';
import { SearchOptions } from './interfaces/search-options.interface';
import { SocialService } from '../../social/social.service';
import { UtilService } from '../../shared/services/util.service';

sharp.cache(false);

@Injectable()
export class YouTubeService {
  private mediaRef;
  private resultCount = 14;
  private statsRef;
  private youtube: any;

  constructor(
    private algolia: AlgoliaService,
    private appService: AppService,
    // private coconutService: CoconutService,
    private http: HttpService,
    private i18n: I18nService,
    private log: AppLogger,
    private meta: MetaService,
    private social: SocialService,
    private util: UtilService
  ) {
    this.mediaRef = this.appService.db.collection('media');
    this.statsRef = this.appService.db.collection('stats');
  }

  public async processNextTerm(language = 'en') {
    try {
      const doc = await this.appService.db
        .collection('config')
        .doc('youtube')
        .get();
      const data = doc.data();
      let index = 0;
      if (data.lastTerm) {
        index = CommonWords.indexOf(data.lastTerm) + 1;
      }
      const term = CommonWords[index];
      const key = AppConfig.youtube.keys[Math.floor(Math.random() * AppConfig.youtube.keys.length)];
      const YouTube: any = YouTubeNode;
      this.youtube = new YouTube();
      this.youtube.setKey(key);
      await this.appService.db
        .collection('config')
        .doc('youtube')
        .set({ lastTerm: term }, { merge: true });
      await this.scrape(term, language);
    } catch (e) {
      this.log.error('Failed to acquire next YouTube term', e);
    }
  }

  public async scrape(
    term: string,
    language: string,
    order = 'viewCount',
    videoLicense: 'any' | 'creativeCommon' | 'youtube' = 'creativeCommon'
  ) {
    try {
      this.log.log('Scraping YouTube for the term "' + term + '"');
      const options: SearchOptions = {
        order,
        videoLicense,
        relevanceLanguage: language,
        type: 'video'
      };
      const results = await this.search(term, options);
      const promises = [];
      for (const result of results) {
        promises.push(this.getVideoData(result.id.videoId));
      }
      const videoList = await Promise.all(promises);
      const configDoc = await this.appService.db
        .collection('config')
        .doc('youtube')
        .get();
      const config = configDoc.data();
      const winners = [];
      for (const video of videoList) {
        if (this.meetsThresholds(config, video) && this.videoIsLanguage(video, language)) {
          this.log.log(
            'meetsThresholds likeCount: ' +
              video.statistics.likeCount +
              ' dislikeCount: ' +
              video.statistics.dislikeCount +
              ' videoId: ' +
              video.id
          );
          if (this.videoIsLong(video) || videoLicense !== 'creativeCommon') {
            const doc = await this.mediaRef.doc(video.id).get();
            const data = doc.data();
            video.firstSeen = data && data.firstSeen ? data.firstSeen : new Date().getTime();
            video.favorites = data && data.favorites ? data.favorites : 0;
            video.finishes = data && data.finishes ? data.finishes : 0;
            video.plays = data && data.plays ? data.plays : 0;
            await this.saveVideoToDatabase(video, null, language, term, 'youtube', videoLicense);
          } else {
            const doc = await this.mediaRef.doc(video.id).get();
            if (doc.exists) {
              const data = doc.data();
              if (data.etag !== video.etag) {
                video.firstSeen = data.firstSeen ? data.firstSeen : new Date().getTime();
                video.favorites = data.favorites ? data.favorites : 0;
                video.finishes = data.finishes ? data.finishes : 0;
                video.plays = data.plays ? data.plays : 0;
                winners.push(video);
              }
            } else {
              video.firstSeen = new Date().getTime();
              video.favorites = 0;
              video.finishes = 0;
              video.plays = 0;
              winners.push(video);
            }
          }
        }
      }
      const stats: any = {};
      if (winners.length) {
        const statsDocs = await Promise.all([this.statsRef.doc('all').get(), this.statsRef.doc(language).get()]);
        stats.all = statsDocs[0].exists ? statsDocs[0].data() : {};
        stats[language] = statsDocs[1].exists ? statsDocs[1].data() : {};
      }
      for (const video of winners) {
        try {
          const metadata = await this.acquireVideo(video);
          await Promise.all([
            this.acquireThumbnails(video),
            // this.coconutService.addJob(video.id),
            this.saveTotalInformation(language, stats, video)
          ]);
          const updates = await this.saveVideoToDatabase(video, metadata, language, term);
          await this.algolia.addItem(updates);
          await this.sitemapLastModified(video.snippet.categoryId, language);
          const metaOptions: any = { path: 'video/' + updates.urlTitle };
          const meta = await this.meta.getMeta(metaOptions);
          const shareImages = await Promise.all([
            this.social.acquirePinterestShareImage(
              updates.id,
              updates.title,
              updates.views,
              updates.likes,
              updates.dislikes
            ),
            this.social.acquireFacebookShareImage(
              updates.id,
              updates.title,
              updates.views,
              updates.likes,
              updates.dislikes
            )
          ]);
          await Promise.all([
            this.social.postPinterest(meta, shareImages[0], updates.id, language),
            this.social.postTwitter(meta, updates.id)
          ]);
          this.log.log('Successfully added YouTube video ID "' + video.id + '"');
        } catch (e) {
          this.log.error('Failed to acquire/save YouTube video ID ' + video.id, e);
        }
      }
    } catch (e) {
      this.log.error('Scraping YouTube for ' + term + ' failed', e);
    }
  }

  private async acquireThumbnails(video: any) {
    let maxSize = 0;
    let src;
    const thumbnails = video.snippet.thumbnails;
    for (const key of Object.keys(thumbnails)) {
      const jpg = await this.downloadImage(thumbnails[key].url, key);
      const metadata = await sharp(jpg.path).metadata();
      if (metadata.width > maxSize) {
        if (src) {
          await this.util.deleteFile(src.path);
        }
        src = jpg;
        maxSize = metadata.width;
      }
    }
    await sharp(src.path)
      .resize(AppConfig.imageSizes.thumbnail.width, AppConfig.imageSizes.thumbnail.width, {
        fit: sharp.fit.cover,
        position: sharp.strategy.entropy
      })
      .toFile(AppConfig.tmp + video.id + '-thumbnail.jpg');
    const thumbnail = {
      name: video.id + '-thumbnail.jpg',
      path: AppConfig.tmp + video.id + '-thumbnail.jpg',
      type: FileType.JPG
    };
    const webpThumbnail = await this.convertToWebp(thumbnail);
    await sharp(src.path)
      .resize(AppConfig.imageSizes.cover.width, AppConfig.imageSizes.cover.height, {
        fit: sharp.fit.cover,
        position: sharp.strategy.entropy
      })
      .toFile(AppConfig.tmp + video.id + '.jpg');
    const fullSize = {
      name: video.id + '.jpg',
      path: AppConfig.tmp + video.id + '.jpg',
      type: FileType.JPG
    };
    const webpFullSize = await this.convertToWebp(fullSize);
    await sharp(src.path).toFile(AppConfig.tmp + video.id + '-original.jpg');
    const original = {
      name: video.id + '.jpg',
      path: AppConfig.tmp + video.id + '-original.jpg',
      type: FileType.JPG
    };

    const webp = await this.convertToWebp(original);
    await Promise.all([
      this.util.uploadFile(original),
      this.util.uploadFile(webp),
      this.util.uploadFile(thumbnail),
      this.util.uploadFile(webpThumbnail),
      this.util.uploadFile(fullSize),
      this.util.uploadFile(webpFullSize)
    ]);
    await Promise.all([
      this.util.deleteFile(original.path),
      this.util.deleteFile(webp.path),
      this.util.deleteFile(thumbnail.path),
      this.util.deleteFile(webpThumbnail.path),
      this.util.deleteFile(fullSize.path),
      this.util.deleteFile(webpFullSize.path)
    ]);
  }

  private async acquireVideo(video: any) {
    const file: FileData = await this.downloadVideo(video.id);
    const metadata: any = fs.statSync(file.path);
    const fileMeta = await this.ffmpegProbe(file.path);
    metadata.mediaMetadata = fileMeta;
    metadata.mediaMetadata.hash = UtilService.getFileHash(file.path);
    await this.util.uploadFile(file, MediaHost.Wasabi);
    await this.util.deleteFile(file.path);
    return metadata;
  }

  private convertDurationToSeconds(duration) {
    return moment.duration(duration).asSeconds();
  }

  private async convertToWebp(file: FileData) {
    try {
      const split = file.name.split('.');
      const name = split[split.length - 2] + '.webp';
      const path = AppConfig.tmp + name;
      await sharp(file.path)
        .webp()
        .toFile(AppConfig.tmp + name);
      return {
        name,
        path,
        type: FileType.WEBP
      };
    } catch (e) {
      this.log.error('Failed to convert ' + file.name + ' to webp', e);
      throw Error(e);
    }
  }

  private downloadImage(url: string, key: string): Promise<FileData> {
    return new Promise(async (resolve, reject) => {
      try {
        const parts = url.split('/');
        const extensionSplit = parts[parts.length - 1].split('.');
        const extension = extensionSplit[extensionSplit.length - 1];
        const fileName = parts[parts.length - 2] + '-' + key + '.' + extension;
        const downloadedFile = AppConfig.tmp + 'original-' + fileName;
        const response = await this.http.get(url, { responseType: 'stream' }).toPromise();
        response.data
          .pipe(fs.createWriteStream(downloadedFile))
          .on('finish', async () => {
            const name = parts[parts.length - 2] + '-' + key + '.jpg';
            const path = AppConfig.tmp + parts[parts.length - 2] + '-' + key + '.jpg';
            await sharp(downloadedFile)
              .jpeg()
              .toFile(path);
            await this.util.deleteFile(downloadedFile);
            resolve({
              name,
              path,
              type: FileType.JPG
            });
          })
          .on('error', e => {
            this.log.error('Error downloading ' + url, e);
            reject(e);
          });
      } catch (e) {
        this.log.error('Error downloading ' + url, e);
        reject(e);
      }
    });
  }

  private downloadVideo(id: string): Promise<FileData> {
    return new Promise((resolve, reject) => {
      const path = AppConfig.tmp + id + '.mp4';
      const video = YouTubeDownload(id, { filter: format => format.container === 'mp4' }).pipe(
        fs.createWriteStream(path)
      );
      video.on('finish', () => {
        resolve({
          path,
          name: id + '.mp4',
          type: FileType.MP4
        });
      });
      video.on('error', e => {
        this.log.error('Failed to download video ID ' + id, e);
        reject(e);
      });
    });
  }

  private async ffmpegProbe(path: string) {
    return new Promise((resolve, reject) => {
      ffmpeg.setFfmpegPath(ffmpegStatic.path);
      ffmpeg.setFfprobePath(ffprobeStatic.path);
      ffmpeg.ffprobe(path, (error, metadata) => {
        if (error) {
          reject(error);
        } else {
          /*
        {
  streams: [
    {
      index: 0,
      codec_name: 'h264',
      codec_long_name: 'H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10',
      profile: 'Main',
      codec_type: 'video',
      codec_time_base: '40929013/1962630000',
      codec_tag_string: 'avc1',
      codec_tag: '0x31637661',
      width: 1280,
      height: 720,
      coded_width: 1280,
      coded_height: 720,
      has_b_frames: 1,
      sample_aspect_ratio: '1:1',
      display_aspect_ratio: '16:9',
      pix_fmt: 'yuv420p',
      level: 31,
      color_range: 'tv',
      color_space: 'bt709',
      color_transfer: 'bt709',
      color_primaries: 'bt709',
      chroma_location: 'left',
      field_order: 'unknown',
      timecode: 'N/A',
      refs: 1,
      is_avc: 'true',
      nal_length_size: 4,
      id: 'N/A',
      r_frame_rate: '24000/1001',
      avg_frame_rate: '981315000/40929013',
      time_base: '1/90000',
      start_pts: 0,
      start_time: 0,
      duration_ts: 81858026,
      duration: 909.533622,
      bit_rate: 335925,
      max_bit_rate: 'N/A',
      bits_per_raw_sample: 8,
      nb_frames: 21807,
      nb_read_frames: 'N/A',
      nb_read_packets: 'N/A',
      tags: [Object],
      disposition: [Object]
    },
    {
      index: 1,
      codec_name: 'aac',
      codec_long_name: 'AAC (Advanced Audio Coding)',
      profile: 'LC',
      codec_type: 'audio',
      codec_time_base: '1/44100',
      codec_tag_string: 'mp4a',
      codec_tag: '0x6134706d',
      sample_fmt: 'fltp',
      sample_rate: 44100,
      channels: 2,
      channel_layout: 'stereo',
      bits_per_sample: 0,
      id: 'N/A',
      r_frame_rate: '0/0',
      avg_frame_rate: '0/0',
      time_base: '1/44100',
      start_pts: 0,
      start_time: 0,
      duration_ts: 40111104,
      duration: 909.548844,
      bit_rate: 125588,
      max_bit_rate: 'N/A',
      bits_per_raw_sample: 'N/A',
      nb_frames: 39171,
      nb_read_frames: 'N/A',
      nb_read_packets: 'N/A',
      tags: [Object],
      disposition: [Object]
    }
  ],
  format: {
    filename: '/tmp/1PV7Hy_8fhA.mp4',
    nb_streams: 2,
    nb_programs: 0,
    format_name: 'mov,mp4,m4a,3gp,3g2,mj2',
    format_long_name: 'QuickTime / MOV',
    start_time: 0,
    duration: 909.548833,
    size: 52970511,
    bit_rate: 465905,
    probe_score: 100,
    tags: {
      major_brand: 'mp42',
      minor_version: '0',
      compatible_brands: 'isommp42',
      creation_time: '2018-10-19T21:35:53.000000Z'
    }
  },
  chapters: []
}*/
          const video = metadata.streams.filter(x => x.codec_type === 'video')[0];
          const audio = metadata.streams.filter(x => x.codec_type === 'audio')[0];
          resolve({
            bitrate: metadata.format.bit_rate,
            channels: audio.channels,
            framerate: video.r_frame_rate,
            height: video.height,
            samplingrate: audio.sample_rate,
            width: video.width
          });
        }
      });
    });
  }

  private getVideoData(id: string) {
    return new Promise((resolve, reject) => {
      this.youtube.getById(id, (error, result) => {
        if (error) {
          reject(error);
        } else {
          if (result.items.length > 1) {
            this.log.error('More items than expected for ID ' + id, result.items);
          }
          resolve(result.items[0]);
        }
      });
    });
  }

  private meetsThresholds(config: any, video: any) {
    const viewCount = parseInt(video.statistics.viewCount, 10);
    const likeCount = parseInt(video.statistics.likeCount, 10);
    const dislikeCount = parseInt(video.statistics.dislikeCount, 10);
    const likeRatio = dislikeCount === 0 || likeCount === 0 ? 1 : likeCount / dislikeCount;
    return viewCount > config.viewCount && likeRatio > config.likeRatio;
  }

  private async saveTotalInformation(language: string, stats: any, video: any) {
    const slug = CategoryIdSlugMap[video.snippet.categoryId];
    const all = stats.all;
    const lang = stats[language];
    all.total = (typeof all.total === 'number' && !isNaN(all.total) ? all.total : 0) + 1;
    all[slug] = (typeof all[slug] === 'number' && !isNaN(all[slug]) ? all[slug] : 0) + 1;
    lang.total = (typeof lang.total === 'number' && !isNaN(lang.total) ? lang.total : 0) + 1;
    lang[slug] = (typeof lang[slug] === 'number' && !isNaN(lang[slug]) ? lang[slug] : 0) + 1;
    return await Promise.all([this.statsRef.doc('all').set(all), this.statsRef.doc(language).set(lang)]);
  }

  private async saveVideoToDatabase(
    video: any,
    metadata: any,
    language: string,
    term: string,
    provider = 'megabyte-youtube',
    license = 'CC'
  ) {
    const snippet = video.snippet;
    const statistics = video.statistics;
    const details = video.contentDetails;
    const favorites = video.favorites;
    const firstSeen = video.firstSeen;
    const finishes = video.finishes;
    const plays = video.plays;
    const likeRatio =
      statistics.likeCount && statistics.dislikeCount
        ? 1 - statistics.dislikeCount / (statistics.likeCount + statistics.dislikeCount)
        : 0;
    if (!CategoryIdTitleMap[snippet.categoryId]) {
      throw Error(snippet.categoryId + ' is an unrecognized category ID');
    }
    const updates = Object.assign(
      {
        favorites,
        finishes,
        firstSeen,
        language,
        license,
        likeRatio,
        plays,
        provider,
        term,
        id: video.id,
        etag: video.etag
      },
      !!snippet.publishedAt && { publishTime: new Date(snippet.publishedAt).getTime() },
      !!snippet.title && { title: snippet.title },
      !!snippet.title && { urlTitle: encodeURIComponent(UtilService.safeUrl(snippet.title) + '-' + video.id) },
      !!snippet.description && { description: snippet.description },
      !!snippet.channelId &&
        !!snippet.channelTitle && { channel: { id: snippet.channelId, title: snippet.channelTitle } },
      !!snippet.tags && snippet.tags.length && { tags: snippet.tags },
      !!snippet.categoryId && { category: { id: snippet.categoryId, name: CategoryIdTitleMap[snippet.categoryId] } },
      !!snippet.definition && { definition: snippet.definition },
      !!statistics.viewCount && { views: parseInt(statistics.viewCount, 10) },
      !!statistics.likeCount && { likes: parseInt(statistics.likeCount, 10) },
      !!(statistics.dislikeCount || statistics.dislikeCount === 0) && {
        dislikes: parseInt(statistics.dislikeCount, 10)
      },
      !!(statistics.commentCount || statistics.commentCount === 0) && {
        comments: parseInt(statistics.commentCount, 10)
      },
      !!details.caption && { caption: !!details.caption },
      !!details.duration && { duration: this.convertDurationToSeconds(details.duration) },
      !!details.dimension && { dimension: details.dimension },
      !!details.definition && { definition: details.definition },
      !!details.projection && { projection: details.projection },
      !!(metadata && metadata.size) && { srcLength: metadata.size },
      !!(metadata && metadata.mediaMetadata) && { media: metadata.mediaMetadata },
      { lastUpdated: new Date().getTime() }
    );
    const ref = this.mediaRef.doc(video.id);
    await ref.set(updates, { merge: true });
    await ref
      .collection('history')
      .doc(new Date().getTime().toString())
      .set(updates);
    return updates;
  }

  private search(term: string, options: SearchOptions): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.youtube.search(term, this.resultCount, options, (error, result) => {
        if (error) {
          this.log.error('Failed to search YouTube', error);
          reject(error);
        } else {
          resolve(result.items);
        }
      });
    });
  }

  private async sitemapLastModified(id: string, language: string) {
    const slug = await this.i18n.translate('slug.' + CategoryIdSlugMap[id], { lang: language });
    const time = new Date().getTime();
    await this.appService.db
      .collection('sitemaps')
      .doc('lastModified')
      .set(
        {
          main: time,
          [slug]: time
        },
        { merge: true }
      );
  }

  private videoIsLanguage(video: any, language: string) {
    const appLanguage = language.substring(0, 2).toLowerCase();
    const defaultLanguage = video.snippet.defaultLanguage;
    const defaultAudioLanguage = video.snippet.defaultAudioLanguage;
    if (defaultLanguage) {
      const lang = defaultLanguage.substring(0, 2).toLowerCase();
      if (lang !== appLanguage) {
        return false;
      }
    }
    if (defaultAudioLanguage) {
      const lang = defaultAudioLanguage.substring(0, 2).toLowerCase();
      if (lang !== appLanguage) {
        return false;
      }
    }
    return true;
  }

  private videoIsLong(video: any) {
    const seconds = this.convertDurationToSeconds(video.contentDetails.duration);
    return seconds > 3600;
  }
}
