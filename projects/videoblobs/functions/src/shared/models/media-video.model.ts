import { I18nService } from 'nestjs-i18n';

import { AppConfig } from '../../app.config';
import { Language, MediaLicense, MediaProvider } from '../constants/enums.constant';
import { MediaBaseModel, UNKNOWN_FIELD } from './media-base.model';
import { UtilService } from '../services/util.service';

// TODO videos in catalog being added when they have 0 bitrate.. video fails to load when connecting to URL
// TODO redirect /popular/rss.xml to /all/popular/rss.xml
export interface MediaVideo {
    caption: boolean;
    category: VideoCategory;
    channel: YouTubeChannel;
    comments: number;
    definition: 'sd' | 'hd' | string;
    description: string;
    dimension: '2d' | '3d' | string;
    dislikes: number;
    duration: number;
    etag: string;
    favorites: number;
    finishes: number;
    firstSeen: number;
    id: string;
    language: Language;
    lastUpdated: number;
    license: MediaLicense;
    likeRatio: number;
    likes: number;
    media: VideoSourceMetadata;
    plays: number;
    projection: 'rectangular' | '360' | string;
    provider: MediaProvider;
    publishTime: number;
    srcLength: number;
    tags: string[];
    term: string;
    title: string;
    tracking: any;
    urlTitle: string;
    views: number;
}

interface MRSSEntry {
    category?: string;
    content: MRSSEntryContent;
    credit?: string;
    description: string;
    favorites: number;
    hash?: string;
    keywords?: string; // Seperated by ", "
    player?: string;
    plays: number;
    rating?: 'adult' | 'nonadult';
    thumbnail: MRSSEntryThumbnail;
    title: string;
}

interface MRSSEntryContent {
    url: string;
    bitrate: number;
    channels: number;
    duration: number;
    fileSize: number;
    framerate: string;
    height: number;
    lang: string;
    medium: 'video';
    samplingrate?: number;
    type: string;
    width: number;
}

interface MRSSEntryThumbnail {
    height: number;
    url: string;
    width: number;
}

export interface VideoCategory {
    id: string;
    name: string;
}

export interface VideoSourceMetadata {
    bitrate: number;
    channels: number;
    framerate: string;
    hash: string;
    height: number;
    samplingrate: number;
    width: number;
}

export interface YouTubeChannel {
    id: string;
    title: string;
}

export class MediaVideoModel extends MediaBaseModel {
    caption: boolean;
    category: VideoCategory;
    channel: YouTubeChannel;
    channelTitle: string;
    definition: 'hd' | 'sd' | string;
    dimension: '2d' | '3d' | string;
    dislikes: number;
    duration: number;
    etag: string;
    likeRatio: number;
    likes: number;
    media: VideoSourceMetadata;
    projection: 'rectangular' | '360' | string;
    publishTime: number;
    tracking: any;
    term: string;
    views: number;

    constructor(data?: any | MediaVideoModel) {
        if (!data) {
            data = {};
        }
        super(data);
        this.caption = data.caption ? data.caption : false;
        this.category = data.category && data.category.id && data.category.name ? data.category : { id: UNKNOWN_FIELD, name: UNKNOWN_FIELD };
        this.channel = data.channel && data.channel.id && data.channel.title ? data.channel : { id: UNKNOWN_FIELD, title: UNKNOWN_FIELD };
        this.definition = data.definition ? data.definition : UNKNOWN_FIELD;
        this.dimension = data.dimension ? data.dimension : UNKNOWN_FIELD;
        this.dislikes = data.dislikes ? data.dislikes : 0;
        this.duration = data.duration ? data.duration : 0;
        this.etag = data.etag ? data.etag : UNKNOWN_FIELD;
        this.likeRatio = this.getLikeRatio(data.likes, data.dislikes);
        this.likes = data.likes ? data.likes : 0;
        this.media = this.getMediaMetadata(data.media);
        this.projection = data.projection ? data.projection : UNKNOWN_FIELD;
        this.publishTime = data.publishTime ? data.publishTime : 0;
        this.term = data.term ? data.term : UNKNOWN_FIELD;
        this.views = data.views ? data.views : 0;
    }

    public get data(): MediaVideo {
        return Object.assign(this.baseMediaObject, {
            caption: this.caption,
            category: {
                id: this.category.id,
                name: this.category.name
            },
            channel: {
                id: this.channel.id,
                title: this.channel.title
            },
            definition: this.definition,
            dimension: this.dimension,
            dislikes: this.dislikes,
            duration: this.duration,
            etag: this.etag,
            lastUpdated: this.lastUpdated,
            license: this.license,
            likeRatio: this.likeRatio,
            likes: this.likes,
            media: {
                bitrate: this.media.bitrate,
                channels: this.media.channels,
                framerate: this.media.framerate,
                hash: this.media.hash,
                height: this.media.height,
                samplingrate: this.media.samplingrate,
                width: this.media.width
            },
            projection: this.projection,
            publishTime: this.publishTime,
            term: this.term,
            views: this.views
        });
    }

    public get RSSItem() {
        return {
            alt: this.meta.imagealt,
            art: this.meta.image,
            author: this.channel.title,
            channels: [
                this.channelTitle
            ],
            description: this.description,
            encodedShortUrl: encodeURIComponent(this.shortUrl),
            encodedTitle: encodeURIComponent(this.title),
            firstSeen: UtilService.publishDate(new Date(this.firstSeen)),
            mimeType: AppConfig.media.defaultMimeType,
            mRSS: this.mRSSEntry,
            source: 'https://www.youtube.com/channel/' + this.channel.id,
            shareDescription: this.meta.shortdesc,
            src: 'https://' + AppConfig.storage.media + '/' + this.id + '.mp4',
            srclength: this.srcLength,
            tags: this.socialTags,
            title: this.title,
            url: AppConfig.url + '/' + this.path + '?utm_source=rss&utm_medium=longlink',
        };
    }

    public get mRSSContent(): MRSSEntryContent {
        return {
            bitrate: this.media.bitrate,
            channels: this.media.channels,
            duration: this.duration,
            fileSize: this.srcLength,
            framerate: this.media.framerate,
            height: this.media.height,
            lang: this.language,
            medium: 'video',
            samplingrate: this.media.samplingrate,
            type: AppConfig.media.defaultMimeType,
            url: 'https://' + AppConfig.storage.media + '/' + this.id + '.mp4',
            width: this.media.width
        };
    }

    public get mRSSEntry(): MRSSEntry {
        return {
            category: this.category.name,
            content: this.mRSSContent,
            credit: this.channel.title,
            description: this.meta.description,
            favorites: this.favorites,
            hash: this.media.hash,
            keywords: this.meta.keywords.replace(' ', ', '),
            plays: this.plays,
            rating: 'nonadult',
            thumbnail: {
                height: AppConfig.imageSizes.cover.height,
                url: 'https://' + AppConfig.storage.image + '/' + this.id + '.jpg',
                width: AppConfig.imageSizes.cover.width
            },
            title: this.title
        };
    }

    public async init(language: string, i18n: I18nService) {
        this.channelTitle = await i18n.translate('id.' + this.category.id, { lang: language });
        await this.initBase(language, i18n);
    }

    private getLikeRatio(likes, dislikes) {
        if (typeof likes === 'number' && typeof dislikes === 'number') {
            return likes / dislikes;
        } else {
            return 0;
        }
    }

    private getMediaMetadata(media: any | VideoSourceMetadata): VideoSourceMetadata {
        if (!media) {
            media = {};
        }
        return {
            bitrate: media.bitrate ? media.bitrate : 0,
            channels: media.channels ? media.channels : 0,
            framerate: media.framerate ? media.framerate : UNKNOWN_FIELD,
            hash: media.hash ? media.hash : UNKNOWN_FIELD,
            height: media.height ? media.height : 0,
            samplingrate: media.samplingrate ? media.samplingrate : 0,
            width: media.width ? media.width : 0
        };
    }
}
