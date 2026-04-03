import { MetaResponse } from '../../meta/interfaces/meta-response.interface';
import { UtilService } from '../../shared/services/util.service';

export class PinterestPost {
    private board: string;
    private image: string;
    private link: string;
    private note: string;

    constructor(meta: MetaResponse, shortUrl: string, board: string, image: string) {
        const hashtags = '#' + UtilService.getRandomElements(meta.keywords.split(' '), 14).join(' #');
        this.note = meta.shortdesc + ' ' + hashtags;
        this.link = shortUrl;
        this.image = image;
        this.board = board;
    }

    public get postData() {
        return {
            board: this.board,
            note: this.note,
            link: this.link,
            image_url: this.image
        };
    }
}
