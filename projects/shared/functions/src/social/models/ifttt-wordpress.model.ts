import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { UtilService } from '../../shared/services/util.service';

export class IFTTTWordPress {
    title: string;
    body: string;
    labels: string;

    constructor(meta: MetaResponse, shortUrl: string) {
        this.title = meta.title;
        this.body = meta.description;
        this.labels = UtilService.getRandomElements(meta.keywords.split(' '), 10).join(',');
        if (shortUrl) {
            // TODO formatted post -- and more WP sites -- and WP API for post image as well
            this.body = this.body + ' <a href="' + shortUrl + '">Check out the original post</a>';
        }
    }

    public get postData() {
        return {
            value1: this.title,
            value2: this.body,
            value3: this.labels
        };
    }
}
