import { HttpService, Injectable } from '@nestjs/common';

import { AppConfig } from '../../app.config';
import { AppLogger } from './logger.service';
import { ShortLink } from '../models/short-link.model';

@Injectable()
export class ShortLinkService {

    constructor(
        private http: HttpService,
        private log: AppLogger
    ) { }

    public async generate(data: ShortLink) {
        this.log.debug('Generating short link with data: ' + JSON.stringify(data));
        try {
            const response = await this.http.post(
                'https://firebasedynamiclinks.googleapis.com/v1/shortLinks?key=' + AppConfig.firebase.app.apiKey, data.parameters
            ).toPromise();
            return response.data.shortLink;
        } catch (e) {
            this.log.error('Failed to get short link', JSON.stringify(e));
        }
    }
}
