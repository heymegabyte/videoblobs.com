import * as firebase from 'firebase-admin';
import * as fs from 'fs';
import * as request from 'bhttp';
import * as moment from 'moment';
import * as sharp from 'sharp';
import * as SolidBucket from 'solid-bucket';
import * as YouTube from 'youtube-node';
import * as YouTubeDownload from 'ytdl-core';

import { WordList } from './word-list';

class YouTubeScraper {
    app;
    db;
    language = 'en';
    order = 'viewCount';
    resultCount = 14;
    storage;
    tmp;
    wasabi;
    youtube;

    constructor(youtubeKey?: string, tmpDir?: string, wasabiAccessKeyId?: string, wasabiSecretAccessKey?: string) {
        this.youtube = new YouTube();
        this.youtube.setKey(youtubeKey);
        if (tmpDir) {
            this.tmp = tmpDir;
        } else {
            this.tmp = '/tmp/';
        }
        if (wasabiAccessKeyId && wasabiSecretAccessKey) {
            this.wasabi = new SolidBucket('wasabi', {
                accessKeyId: wasabiAccessKeyId,
                secretAccessKey: wasabiSecretAccessKey
            });
        }
        this.app = firebase.initializeApp();
        this.db = firebase.firestore();
        this.db.settings({ timestampsInSnapshots: true });
        this.storage = this.app.storage();
    }

    public convertDurationToSeconds(duration) {
        return moment.duration(duration, moment.ISO_8601).asSeconds();
    }

    private convertToWebp(fileData) {
        let fileParts = fileData.location.split('.');
        fileParts = fileParts[fileParts.length - 2].split('/');
        const fileName = fileParts[fileParts.length - 1];
        return new Promise((resolve, reject) => {
            sharp(fileData.location)
                .webp()
                .toFile(this.tmp + fileName + '.webp', (error) => {
                    if (error) {
                        console.error('Error converting file in ' + fileData.location + ' to a .webp image', error);
                        reject();
                    } else {
                        resolve({
                            type: fileData.type + '-webp',
                            location: this.tmp + fileName + '.webp',
                            fileName: fileName + '.webp',
                            isWebp: true
                        });
                    }
                });
        });
    }

    private async downloadAssets(data) {
        const id = data.id;
        const thumbnails = data.snippet.thumbnails;
        const promises = [];
        promises.push(this.getVideo(id));
        for (const key of Object.keys(thumbnails)) {
            promises.push(this.getImage(thumbnails[key].url, key));
        }
        const files = await Promise.all(promises);
        const webpPromises = [];
        for (const file of files) {
            const fileParts = file.location.split('.');
            if (fileParts[fileParts.length - 1] !== 'mp4') {
                webpPromises.push(this.convertToWebp(file));
            }
        }
        const webpFiles = await Promise.all(webpPromises);
        return files.concat(webpFiles);
    }

    public getCategoryName(categoryId) {
        const categories = {
            '1': 'Film & Animation',
            '2': 'Autos & Vehicles',
            '10': 'Music',
            '15': 'Pets & Animals',
            '17': 'Sports',
            '18': 'Short Movies',
            '19': 'Travel & Events',
            '20': 'Gaming',
            '21': 'Video Blogging',
            '22': 'People & Blogs',
            '23': 'Comedy',
            '24': 'Entertainment',
            '25': 'News & Politics',
            '26': 'How-To & Style',
            '27': 'Education',
            '28': 'Science & Technology',
            '29': 'Non-Profits & Activism',
            '30': 'Movies',
            '31': 'Anime/Animation',
            '32': 'Action/Adventure',
            '33': 'Classics',
            '34': 'Comedy',
            '35': 'Documentary',
            '36': 'Drama',
            '37': 'Family',
            '38': 'Foreign',
            '39': 'Horror',
            '40': 'Sci-Fi/Fantasy',
            '41': 'Thriller',
            '42': 'Shorts',
            '43': 'Shows',
            '44': 'Trailers'
        };

        if (categories[categoryId]) {
            return categories[categoryId];
        } else {
            console.error('Unknown category ID ' + categoryId);
            return 'Unknown';
        }
    }

    public getDataById(id) {
        return new Promise((resolve, reject) => {
            this.youtube.getById(id, (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.items[0]);
                }
            });
        });
    }

    private getImage(url, key) {
        return new Promise(async (resolve, reject) => {
            const urlParts = url.split('/');
            let type = urlParts[urlParts.length - 1];
            type = type.split('.');
            const fileExtension = type[type.length - 1];
            const fileName = urlParts[urlParts.length - 2] + '-' + key + '.' + fileExtension;
            const saveName = urlParts[urlParts.length - 2] + '-' + key + '.jpg';
            const image = await request.get(url, { stream: true });
            image.pipe(fs.createWriteStream(this.tmp + 'original-' + fileName))
                .on('finish', async () => {
                    await sharp(this.tmp + 'original-' + fileName)
                        .jpeg()
                        .toFile(saveName);
                    resolve({
                        type: key,
                        location: saveName,
                        fileName: fileName
                    });

                })
                .on('error', (e) => {
                    console.error('Error with getImage() for URL ' + url, e);
                    reject();
                });
        });
    }

    private getVideo(videoId) {
        return new Promise((resolve, reject) => {
            const video = YouTubeDownload(
                videoId,
                { filter: (format) => format.container === 'mp4' }
            ).pipe(fs.createWriteStream(this.tmp + videoId + '.mp4'));
            video.on('finish', () => {
                resolve({
                    type: 'mp4',
                    location: this.tmp + videoId + '.mp4',
                    fileName: videoId + '.mp4'
                });
            });
            video.on('error', (e) => {
                console.error('Error with getVideo() for YouTube video with ID ' + videoId, e);
                reject();
            });
        });
    }

    async processNextTerm() {
        try {
            const doc = await this.db.collection('config').doc('youtube').get();
            const data = doc.data();
            let index = 0;
            if (data.lastTerm) {
                index = WordList.indexOf(data.lastTerm) + 1;
            }
            const term = WordList[index];
            await this.scrapeYouTube(term);
            await this.db.collection('config').doc('youtube').update({ lastTerm: term });
        } catch (e) {
            console.error('Error with processNextTerm() in YouTube class', e);
        }
    }

    private async saveToDatabase(videoDatas) {
        for (const videoData of videoDatas) {
            const updates: any = {};
            updates.id = videoData.id;
            updates.etag = videoData.etag;
            const snippet: any = videoData.snippet;
            if (snippet.publishedAt) {
                updates.publishedAt = new Date(snippet.publishedAt);
            }
            if (snippet.title) {
                updates.title = snippet.title;
            }
            if (snippet.description) {
                updates.description = snippet.description;
            }
            if (snippet.localized) {
                updates.localized = snippet.localized;
            }
            if (snippet.channelId) {
                updates.channelId = snippet.channelId;
            }
            if (snippet.channelTitle) {
                updates.channelTitle = snippet.channelTitle;
            }
            if (snippet.tags) {
                updates.tags = snippet.tags;
            }
            if (snippet.categoryId) {
                updates.categoryId = snippet.categoryId;
            }
            if (snippet.categoryId) {
                updates.categoryName = this.getCategoryName(snippet.categoryId);
            }
            const statistics = snippet.statistics;
            if (statistics) {
                if (statistics.viewCount) {
                    updates.viewCount = parseInt(statistics.viewCount, 10);
                }
                if (statistics.likeCount) {
                    updates.likeCount = parseInt(statistics.likeCount, 10);
                }
                if (statistics.dislikeCount) {
                    updates.dislikeCount = parseInt(statistics.dislikeCount, 10);
                }
                if (statistics.favoriteCount) {
                    updates.favoriteCount = parseInt(statistics.favoriteCount, 10);
                }
                if (statistics.commentCount) {
                    updates.commentCount = parseInt(statistics.commentCount, 10);
                }
            }
            const contentDetails = snippet.contentDetails;
            if (contentDetails) {
                updates.captions = contentDetails.caption !== 'false';
                updates.duration = this.convertDurationToSeconds(contentDetails.duration);
                updates.dimension = contentDetails.dimension;
                updates.definition = contentDetails.definition;
                updates.projection = contentDetails.projection;
            }
            const docRef = this.db.collection('video-' + this.language).doc(updates.id);
            updates.lastUpdated = new Date();
            if (videoData.exists) {
                await docRef.update(updates);
                await docRef.collection('history').doc(new Date().getTime().toString()).set(videoData);
            } else {
                updates.firstAdded = new Date();
                await docRef.set(updates);
                await docRef.collection('history').doc(new Date().getTime().toString()).set(videoData);
            }
        }
    }

    public async scrapeYouTube(searchTerm) {
        const ytOptions: any = {
            type: 'video',
            videoLicense: 'creativeCommon'
        };
        ytOptions.relevanceLanguage = this.language;
        ytOptions.order = this.order;
        try {
            const searchResults = await this.search(searchTerm, ytOptions);
            try {
                let promises = [];
                for (const result of searchResults) {
                    promises.push(this.getDataById(result.id.videoId));
                }
                const videoDatas = await Promise.all(promises);
                const videoDatasFiltered = [];
                const youtubeConfigDoc = await this.db.collection('config').doc('youtube').get();
                const youtubeConfig = youtubeConfigDoc.data();
                for (const videoData of videoDatas) {
                    if (
                        videoData.id &&
                        videoData.etag &&
                        videoData.snippet &&
                        videoData.snippet.statistics &&
                        videoData.snippet.statistics.viewCount &&
                        videoData.snippet.statistics.likeCount &&
                        typeof videoData.snippet.statistics.dislikeCount === 'number'
                    ) {
                        const id = videoData.id;
                        const etag = videoData.etag;
                        const statistics = videoData.snippet.statistics;
                        const viewCount = statistics.viewCount;
                        const likeCount = statistics.likeCount;
                        const dislikeCount = statistics.dislikeCount;
                        let likeRatio;
                        if (dislikeCount === 0) {
                            likeRatio = 1;
                        } else {
                            likeRatio = likeCount / dislikeCount;
                        }

                        if (viewCount > youtubeConfig.viewCount && likeRatio > youtubeConfig.likeRatio) {
                            const videoDoc = await this.db.collection('video-' + this.language).doc(id).get();
                            if (videoDoc.exists) {
                                const data = videoDoc.data();
                                if (data.etag !== etag) {
                                    videoData.exists = true;
                                    videoDatasFiltered.push(videoData);
                                }
                            } else {
                                videoData.exists = false;
                                videoDatasFiltered.push(videoData);
                            }
                        }
                    }
                }
                try {
                    promises = [];
                    for (const videoData of videoDatasFiltered) {
                        promises.push(this.downloadAssets(videoData));
                    }
                    const fileNames = await Promise.all(promises);
                    try {
                        await this.uploadFiles(fileNames);
                        try {
                            await this.saveToDatabase(videoDatas);
                        } catch (e) {
                            console.error('Failed to saveToDatabase()', e);
                        }
                    } catch (e) {
                        console.error('Failed to upload files with uploadFiles()', e);
                    }
                } catch (e) {
                    console.error('Error acquiring file names of the downloaded assets for search term "' + searchTerm + '"', e);
                }
            } catch (e) {
                console.error('Error with Promise.all() when acquiring datas by ID for search term "' + searchTerm + '"', e);
            }
        } catch (e) {
            console.error('Error acquiring search results for term "' + searchTerm + '"', e);
        }
    }

    public search(searchTerm, searchOptions): Promise<any[]> {
        return new Promise((resolve, reject) => {
            this.youtube.search(searchTerm, this.resultCount, searchOptions, (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.items);
                }
            });
        });
    }

    private async uploadFiles(fileCollections) {
        for (const fileCollection of fileCollections) {
            for (const file of fileCollection) {
                if (file.type === 'mp4') {
                    try {
                        const upload = await this.wasabi.uploadFile('video-' + this.language, file.location);
                        if (upload.status !== 200) {
                            console.error('Warning: Wasabi upload for ' + file.location + ' did not return a 200 status');
                        }
                    } catch (e) {
                        console.error('Failed to upload ' + file.location + ' to the Wasabi bucket "video-' + this.language + '"', e);
                    }
                } else {
                    try {
                        await this.storage
                            .bucket('images.videohonk.com')
                            .upload(file.location, {
                                gzip: true,
                                resumable: false,
                                public: false,
                                metadata: {
                                    cacheControl: 'public, max-age=31536000',
                                    contentType: file.isWebp ? 'image/webp' : 'image/jpeg'
                                }
                            });
                    } catch (e) {
                        console.error('Error uploading ' + file.location + ' to the image bucket on GCS', e);
                    }
                }
            }
        }
    }

}

module.exports.YouTube = YouTubeScraper;
