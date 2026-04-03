import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { UtilService } from '../../shared/services/util.service';

export class IFTTTFacebook {
    url: string;
    message: string;

    constructor(meta: MetaResponse, shortUrl?: string) {
        this.message = meta.shortdesc;
        const hashtags = '#' + UtilService.getRandomElements(meta.keywords.split(' '), 2).join(' #');
        this.url = shortUrl ? shortUrl : meta.shorturl;
        this.message = meta.shortdesc + ' ' + this.url + ' ' + hashtags;
    }

    public get postData() {
        return {
            value1: this.url,
            value2: this.message
        };
    }
}
