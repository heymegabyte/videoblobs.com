import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import * as fs from 'fs';
import * as md5 from 'md5';
import * as md5File from 'md5-file';
import * as path from 'path';
import * as UrlSafeString from 'url-safe-string';

import { AppConfig } from '../../app.config';
import { AppLogger } from './logger.service';
import { AppService } from '../../app.service';
import { FileData } from '../interfaces/file-data.interface';
import { FileType, MediaHost } from '../constants/enums.constant';

@Injectable()
export class UtilService {

    public static addDigitPadding(n: any, width: number, z?: any) {
        z = z || '0';
        n = n + '';
        return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
    }

    public static calculateFrameRate(rate: string) {
        const split = rate.split('/');
        return parseInt(split[0], 10) / parseInt(split[1], 10);
    }

    public static getFileHash(location: string) {
        return md5File.sync(location);
    }

    public static getRandomElements(arr, n) {
        const result = new Array(n);
        let len = arr.length;
        const taken = new Array(len);
        if (n > len) {
            return arr;
        }
        while (n--) {
            const x = Math.floor(Math.random() * len);
            result[n] = arr[x in taken ? taken[x] : x];
            taken[x] = --len in taken ? taken[len] : len;
        }
        return result;
    }

    public static getUniqueId(): string {
        return new Date().getTime() + '-' + this.addDigitPadding(Math.floor((Math.random() * 100) + 1), 3);
    }

    // TODO Type media and make better rating system
    public static getRating(media: any) {
        return ((media.likes / (media.dislikes + media.likes)) * 5).toFixed(1);
    }

    public static publishDate(date) {
        const pieces = date.toString().split(' ');
        const offsetTime = pieces[5].match(/[-+]\d{4}/);
        const offset = offsetTime ? offsetTime : pieces[5];
        const parts = [
            pieces[0] + ',',
            pieces[2],
            pieces[1],
            pieces[3],
            pieces[4],
            offset
        ];
        return parts.join(' ');
    }

    public static safeUrl(url: string): string {
        const tagGenerator = new UrlSafeString({
            maxLen: 100,
            lowercaseOnly: true,
            regexRemovePattern: /((?!([a-zA-Z0-9])).)/gi,
            joinString: '-',
            trimWhitespace: true
        });
        return tagGenerator.generate(url);
    }

    private wasabi: AWS.S3;

    constructor(
        private appService: AppService,
        private log: AppLogger
    ) {
        const endpoint: any = new AWS.Endpoint('s3.wasabisys.com');
        this.wasabi = new AWS.S3({
            endpoint,
            accessKeyId: AppConfig.wasabi.accessKey,
            secretAccessKey: AppConfig.wasabi.secretKey
        });
    }

    public deleteFile(location: string) {
        try {
            if (fs.existsSync(location)) {
                fs.unlinkSync(location);
            }
        } catch (e) {
            this.log.error('Failed to delete ' + location, e);
        }
    }

    public deleteFiles(files: string[]) {
        for (const file of files) {
            this.deleteFile(file);
        }
    }

    public getHash(value: string) {
        return md5(value);
    }

    public async uploadFile(file: FileData, host = MediaHost.Google) {
        try {
            const bucket = file.type === FileType.MP4 ? AppConfig.storage.media : AppConfig.storage.image;
            if (host === MediaHost.Google) {
                await this.appService.storage.bucket(bucket).upload(file.path, {
                    gzip: false,
                    metadata: {
                        cacheControl: 'public, max-age=31536000',
                        contentType: file.type
                    },
                    public: true,
                    resumable: false
                });
            } else if (host === MediaHost.Wasabi) {
                await this.wasabiUpload(file, bucket);
            }
        } catch (e) {
            this.log.error('Failed to upload ' + file.name, e);
            throw Error(e);
        }
    }

    private wasabiUpload(file: FileData, Bucket: string) {
        return new Promise((resolve, reject) => {
            const params = {
                Bucket,
                Key: path.basename(file.path),
                Body: fs.createReadStream(file.path)
            };
            this.wasabi.upload(params, AppConfig.wasabi.options, (error, data) => {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });
    }

}
