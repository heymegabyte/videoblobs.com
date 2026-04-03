import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { UtilService } from '../../shared/services/util.service';

export class IFTTTTwitter {
    message;

    constructor(meta: MetaResponse, shortUrl?: string) {
        const hashtags = '#' + UtilService.getRandomElements(meta.keywords.split(' '), 2).join(' #');
        const url = shortUrl ? shortUrl : meta.shorturl;
        this.message = meta.shortdesc + ' ' + url + ' ' + hashtags;
    }

    public get postData() {
        return {
            value1: this.message
        };
    }
}
