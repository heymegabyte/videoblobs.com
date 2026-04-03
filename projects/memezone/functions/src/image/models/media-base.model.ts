import { ImgurImage, ImgurResult, ImgurTag } from '../imgur/interfaces/imgur-result.interface';
import { MediaBaseModel } from '../../shared/models/media-base.model';

export interface ImageItem {
    description: string;
    height: number;
    id: string;
    link: string;
    srcLength?: number;
    type: string;
    width: number;
}

export class MediaModel extends MediaBaseModel {
    images: ImageItem[];
    imgur: {
        comments: number;
        dislikes: number;
        favorites: number;
        likes: number;
        points: number;
        score: number;
        views: number;
    };
    nsfw: boolean;
    publishTime: number;
    viral: boolean;

    constructor(result: ImgurResult) {
        super();
        this.description = result.description;
        this.id = result.id;
        this.images = this.getImages(result.images);
        this.imgur.comments = result.comment_count;
        this.imgur.dislikes = result.downs;
        this.imgur.favorites = result.favorite_count;
        this.imgur.likes = result.ups;
        this.imgur.points = result.points;
        this.imgur.score = result.score;
        this.imgur.views = result.views;
        this.language = 'en';
        this.link = result.link;
        this.nsfw = result.nsfw;
        this.provider = 'megabyte-imgur';
        this.publishTime = new Date(parseInt(result.datetime, 10) * 1000).getTime();
        this.tags = this.getTags(result.tags);
        this.title = result.title;
        this.urlTitle = encodeURIComponent(result.title + '-' + result.id);
        this.viral = !!result.in_most_viral;
    }

    public setAsNewItem() {
        this.setInitialState();
        this.firstSeen = new Date().getTime();
    }

    private getImages(imgurImages: ImgurImage[]): ImageItem[] {
        const images = [];
        for (const imgurImage of imgurImages) {
            images.push({
                description: imgurImage.description,
                height: imgurImage.height,
                id: imgurImage.id,
                link: imgurImage.link,
                type: imgurImage.type,
                width: imgurImage.width
            });
        }
        return images;
    }

    private getTags(imgurTags: ImgurTag[]): string[] {
        const tags = [];
        for (const imgurTag of imgurTags) {
            tags.push(imgurTag.name);
        }
        return tags;
    }
}
