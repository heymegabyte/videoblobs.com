"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : new P(function (resolve) { resolve(result.value); }).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
//import * as firebase from "firebase-admin";
var fs = require("fs");
var request = require("bhttp");
var sharp = require("sharp");
var YouTube = require("youtube-node");
var YouTubeDownload = require("ytdl-core");
var SolidBucket = require("solid-bucket");
var tmpDir = './';
//const app = firebase.initializeApp();
//const db = firebase.firestore();
//db.settings({ timestampsInSnapshots: true });
//const storage = app.storage();
var bucketProvider = new SolidBucket('wasabi', {
    accessKeyId: process.env.WASABI_CLIENT_ID,
    secretAccessKey: process.env.WASABI_CLIENT_SECRET
});
var youtube = new YouTube();
youtube.setKey(process.env.YOUTUBE_API_KEY);
function search(searchTerm, resultCount, searchOptions) {
    return new Promise(function (resolve, reject) {
        youtube.search(searchTerm, resultCount, searchOptions, function (error, result) {
            if (error) {
                reject(error);
            }
            else {
                resolve(result.items);
            }
        });
    });
}
function getVideo(videoId) {
    return new Promise(function (resolve, reject) {
        var video = YouTubeDownload(videoId, { filter: function (format) { return format.container === 'mp4'; } }).pipe(fs.createWriteStream(tmpDir + videoId + '.mp4'));
        video.on('finish', function () {
            resolve({
                type: 'mp4',
                location: tmpDir + videoId + '.mp4',
                fileName: videoId + '.mp4'
            });
        });
        video.on('error', function (e) {
            console.error('Error with getVideo() for YouTube video with ID ' + videoId, e);
            reject();
        });
    });
}
function getImage(url) {
    var _this = this;
    return new Promise(function (resolve, reject) { return __awaiter(_this, void 0, void 0, function () {
        var urlParts, type, fileExtension, imagePostfix, fileName, saveName, image;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    urlParts = url.split('/');
                    type = urlParts[urlParts.length - 1];
                    type = type.split('.');
                    fileExtension = type[type.length - 1];
                    type = type[type.length - 2];
                    if (type === 'default') {
                        imagePostfix = 'mini';
                    }
                    else if (type === 'mqdefault') {
                        imagePostfix = 'thumb';
                    }
                    else if (type === 'maxresdefault') {
                        imagePostfix = 'full';
                    }
                    else if (type === 'sddefault') {
                        imagePostfix = 'standard';
                    }
                    else if (type === 'hqdefault') {
                        imagePostfix = 'standard-medium';
                    }
                    else {
                        imagePostfix = 'unknown';
                    }
                    fileName = urlParts[urlParts.length - 2] + '-' + imagePostfix + '.' + fileExtension;
                    saveName = urlParts[urlParts.length - 2] + '-' + imagePostfix + '.jpg';
                    return [4 /*yield*/, request.get(url, { stream: true })];
                case 1:
                    image = _a.sent();
                    image.pipe(fs.createWriteStream(tmpDir + 'original-' + fileName))
                        .on('finish', function () { return __awaiter(_this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, sharp(tmpDir + 'original-' + fileName)
                                        .jpeg()
                                        .toFile(saveName)];
                                case 1:
                                    _a.sent();
                                    resolve({
                                        type: imagePostfix,
                                        location: saveName,
                                        fileName: fileName
                                    });
                                    return [2 /*return*/];
                            }
                        });
                    }); })
                        .on('error', function (e) {
                        console.error('Error with getImage() for URL ' + url, e);
                        reject();
                    });
                    return [2 /*return*/];
            }
        });
    }); });
}
function convertToWebp(fileData) {
    var fileParts = fileData.location.split('.');
    fileParts = fileParts[fileParts.length - 2].split('/');
    var fileName = fileParts[fileParts.length - 1];
    return new Promise(function (resolve, reject) {
        sharp(fileData.location)
            .webp()
            .toFile(tmpDir + fileName + '.webp', function (error) {
            if (error) {
                console.error('Error converting file in ' + fileData.location + ' to a .webp image', error);
                reject();
            }
            else {
                resolve({
                    type: fileData.type + '-webp',
                    location: tmpDir + fileName + '.webp',
                    fileName: fileName + '.webp',
                    isWebp: true
                });
            }
        });
    });
}
function getDataById(id) {
    return new Promise(function (resolve, reject) {
        youtube.getById(id, function (error, result) {
            if (error) {
                reject(error);
            }
            else {
                resolve(result.items[0]);
            }
        });
    });
}
function downloadAssets(data) {
    return __awaiter(this, void 0, void 0, function () {
        var id, thumbnails, promises, _i, _a, key, files, webpPromises, _b, files_1, file, fileParts, webpFiles;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    id = data.id;
                    thumbnails = data.snippet.thumbnails;
                    promises = [];
                    promises.push(getVideo(id));
                    for (_i = 0, _a = Object.keys(thumbnails); _i < _a.length; _i++) {
                        key = _a[_i];
                        promises.push(getImage(thumbnails[key].url));
                    }
                    return [4 /*yield*/, Promise.all(promises)];
                case 1:
                    files = _c.sent();
                    webpPromises = [];
                    for (_b = 0, files_1 = files; _b < files_1.length; _b++) {
                        file = files_1[_b];
                        fileParts = file.location.split('.');
                        if (fileParts[fileParts.length - 1] !== 'mp4') {
                            webpPromises.push(convertToWebp(file));
                        }
                    }
                    return [4 /*yield*/, Promise.all(webpPromises)];
                case 2:
                    webpFiles = _c.sent();
                    return [2 /*return*/, files.concat(webpFiles)];
            }
        });
    });
}
/*async function uploadFiles(fileCollections, language) {
    for (const fileCollection of fileCollections) {
        for (const file of fileCollection) {
            if (file.type === 'mp4') {
                try {
                    const upload = await bucketProvider.uploadFile('video-' + language, file.location);
                    if (upload.status !== 200) {
                        console.error('Warning: Wasabi upload for ' + file.location + ' did not return a 200 status');
                    }
                } catch (e) {
                    console.error('Failed to upload ' + file.location + ' to the Wasabi bucket "video-' + language + '"', e);
                }
            } else {
                try {
                    await storage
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
}*/
function saveToDatabase(videoDatas, fileNames) {
    return __awaiter(this, void 0, void 0, function () {
        var _i, _a, _b, index, videoData, updates;
        return __generator(this, function (_c) {
            for (_i = 0, _a = videoDatas.entries(); _i < _a.length; _i++) {
                _b = _a[_i], index = _b[0], videoData = _b[1];
                updates = {};
            }
            return [2 /*return*/];
        });
    });
}
function scrapeYouTube(searchTerm, resultCount, language, order) {
    if (resultCount === void 0) { resultCount = 3; }
    if (language === void 0) { language = 'en'; }
    if (order === void 0) { order = 'viewCount'; }
    return __awaiter(this, void 0, void 0, function () {
        var ytOptions, searchResults, promises, _i, searchResults_1, result, videoDatas, _a, videoDatas_1, videoData, fileNames, e_1, e_2, e_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    ytOptions = {
                        type: 'video',
                        videoLicense: 'creativeCommon'
                    };
                    ytOptions.relevanceLanguage = language;
                    ytOptions.order = order;
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 11, , 12]);
                    return [4 /*yield*/, search(searchTerm, resultCount, ytOptions)];
                case 2:
                    searchResults = _b.sent();
                    _b.label = 3;
                case 3:
                    _b.trys.push([3, 9, , 10]);
                    promises = [];
                    for (_i = 0, searchResults_1 = searchResults; _i < searchResults_1.length; _i++) {
                        result = searchResults_1[_i];
                        promises.push(getDataById(result.id.videoId));
                    }
                    return [4 /*yield*/, Promise.all(promises)];
                case 4:
                    videoDatas = _b.sent();
                    console.log(JSON.stringify(videoDatas));
                    _b.label = 5;
                case 5:
                    _b.trys.push([5, 7, , 8]);
                    promises = [];
                    for (_a = 0, videoDatas_1 = videoDatas; _a < videoDatas_1.length; _a++) {
                        videoData = videoDatas_1[_a];
                        promises.push(downloadAssets(videoData));
                    }
                    return [4 /*yield*/, Promise.all(promises)];
                case 6:
                    fileNames = _b.sent();
                    try {
                        //await uploadFiles(fileNames, language);
                        try {
                            //await saveToDatabase(videoDatas, fileNames);
                        }
                        catch (e) {
                            console.error('Failed to saveToDatabase()', e);
                        }
                    }
                    catch (e) {
                        console.error('Failed to upload files with uploadFiles()', e);
                    }
                    return [3 /*break*/, 8];
                case 7:
                    e_1 = _b.sent();
                    console.error('Error acquiring file names of the downloaded assets for search term "' + searchTerm + '"', e_1);
                    return [3 /*break*/, 8];
                case 8: return [3 /*break*/, 10];
                case 9:
                    e_2 = _b.sent();
                    console.error('Error with Promise.all() when acquiring datas by ID for search term "' + searchTerm + '"', e_2);
                    return [3 /*break*/, 10];
                case 10: return [3 /*break*/, 12];
                case 11:
                    e_3 = _b.sent();
                    console.error('Error acquiring search results for term "' + searchTerm + '"', e_3);
                    return [3 /*break*/, 12];
                case 12: return [2 /*return*/];
            }
        });
    });
}
scrapeYouTube('cool');
/*youtube.search(searchTerm, 1, ytOptions, (error, result) => {
    if (error) {
        console.error('Error searching for term "' + searchTerm + '"', error);
    } else {
        const id = result.items[0].id.videoId;
        youtube.getById(id, (idError, idResult) => {
            if (idError) {
                console.error('Error getting video by ID for "' + id + '"', idError);
            } else {
                console.dir(idResult, { depth: null });
                YouTubeDownload(
                    'http://www.youtube.com/watch?v=' + id,
                    { filter: (format) => format.container === 'mp4' }
                ).pipe(fs.createWriteStream(id + '.mp4'));
                try {
                    const wasabiUpload = await bucketProvider.uploadFile('video-' + language);
                    if (wasabiUpload.status !== 200) {
                        console.error('Wasabi upload succeeded but resulted in a non-200 status', wasabiUpload.message);
                    }
                } catch (e) {
                    console.error('Wasabi upload for video with ID ' + id + ' resulted in an error', e);
                }
            }
        });
    }
});*/
