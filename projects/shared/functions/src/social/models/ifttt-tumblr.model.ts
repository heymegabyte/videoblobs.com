import { AppConfig } from '../../app.config';
import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { UtilService } from '../../shared/services/util.service';

export class IFTTTTumblr {
    url: string;
    caption: string;
    media: string;
    tags: string;

    constructor(meta: MetaResponse, id: string, shortUrl?: string) {
        this.url = shortUrl ? shortUrl : meta.shorturl;
        this.caption = meta.description;
        this.media = 'https://' + AppConfig.storage.media + '/' + id + '.mp4';
        this.tags = UtilService.getRandomElements(meta.keywords.split(' '), 8).join(',');
    }

    public get postData() {
        return {
            value1: this.media,
            value2: this.caption + ' Link: ' + this.url,
            value3: this.tags
        };
    }
}
