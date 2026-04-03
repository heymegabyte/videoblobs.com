import { Injectable } from '@nestjs/common';
import * as imgur from 'imgur';

import { AppLogger } from '../../shared/services/logger.service';
import { AppService } from '../../app.service';
import { CommonWords } from '../../shared/constants/common-words.constant';
import { ImgurResult } from './interfaces/imgur-result.interface';
import { MediaModel } from '../models/media-base.model';

@Injectable()
export class ImgurService {
    config: {
        commentThreshold: number;
        viewScoreRatioThreshold: number;
        viewThreshold: number;
    };
    term: string;
    constructor(
        private appService: AppService,
        private log: AppLogger
    ) { }

    public async scrape() {
        try {
            await this.init();
            let results = await this.search(this.term);
            results = results.filter(x => this.meetsThreshold(x));
            let promises = [];
            for (const result of results) {
                promises.push(this.appService.db.collection('media').doc(result.id).get());
            }
            const docs = await Promise.all(promises);
            promises = [];
            for (const [index, doc] of docs.entries()) {
                if (doc.exists) {
                    promises.push(this.appService.db.collection('media').doc(results[index].id).set(results[index], { merge: true }));
                } else {
                    promises.push(this.addMediaItem(results[index]));
                }
            }
            await Promise.all(promises);
        } catch (e) {
            this.log.error('ImgurService: scrape()', e);
        }
    }

    private async addMediaItem(item: MediaModel) {
        item.setAsNewItem();
        await this.saveAssets(item);
        await this.appService.db.collection('media').doc(item.id).set(item);
    }

    private async init() {
        try {
            const doc = await this.appService.db.collection('config').doc('imgur').get();
            const config = doc.data();
            let index = 0;
            if (config.lastTerm) {
                index = CommonWords.indexOf(config.lastTerm) + 1;
            }
            this.term = CommonWords[index];
            this.appService.db.collection('config').doc('imgur').set({
                lastTerm: this.term
            }, { merge: true });
        } catch (e) {
            this.log.error('ImgurService: init()', e);
        }
    }

    private meetsThreshold(item: MediaModel) {
        return (item.imgur.views > this.config.viewThreshold)
            && (item.imgur.comments > this.config.commentThreshold)
            && (item.imgur.views / item.imgur.score > this.config.viewScoreRatioThreshold);
    }

    private saveAssets(item: MediaModel) {

    }

    private async search(
        term: string,
        sort: 'top' | 'viral' | 'time' = 'top',
        dateRange: 'day' | 'week' | 'month' | 'year' | 'all' = 'all',
        page = 1
    ) {
        try {
            const response = await imgur.search(term, {
                dateRange,
                sort,
                page
            });
            const results: ImgurResult[] = response.data;
            const mapped: MediaModel[] = results.map(x => {
                return new MediaModel(x);
            });
            return mapped;
        } catch (e) {
            this.log.error('ImgurService: search(' + term + ')', e);
        }
    }
}
