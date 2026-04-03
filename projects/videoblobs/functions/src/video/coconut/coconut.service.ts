/*import { Injectable } from '@nestjs/common';
import * as coconut from 'coconutjs';

import { AppService } from '../../app.service';
import { AppConfig } from '../../app.config';

@Injectable()
export class CoconutService {
    constructor(
        private appService: AppService
    ) { }

    public addJob(id: string, source?: string) {
        return new Promise(async (resolve, reject) => {
            if (!source) {
                source = 'https://' + AppConfig.storage.media + '/' + id + '.mp4';
            }
            coconut.createJob({
                source,
                api_key: AppConfig.coconut.key,
                webhook: AppConfig.coconut.webhook + id,
                outputs: {
                    'jpg:350x': this.getStorageAddress(id + '/thumbs/thumb_%2d.jpg, every 14'),
                    'storyboard:350x': this.getStorageAddress(id + '/storyboard.png'),
                    'httpstream': this.getStorageAddress(id) + ', dash+hlsfmp4=/, playlist_name=master'
                }
            }, async job => {
                if (job.status !== 'ok') {
                    resolve();
                } else {
                    await this.appService.db.collection('coconut').doc(id).set(job);
                    reject();
                }
            });
        });
    }

    private getStorageAddress(location: string) {
        return 's3://' + AppConfig.digitalOcean.space.key
            + ':' + AppConfig.digitalOcean.space.secret + '@'
            + AppConfig.digitalOcean.space.name + '/' + location
            + '?host=' + AppConfig.digitalOcean.space.host;
    }
}
*/
