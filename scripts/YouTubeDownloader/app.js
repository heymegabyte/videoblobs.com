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
var AWS = require('aws-sdk');
var fs = require("fs");
var YouTubeDownload = require("@microlink/youtube-dl");
var rimraf = require("rimraf");
var path = require("path");
/*AWS.config.update({
    accessKeyId: process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID,
    secretAccessKey: process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY
})*/
var exec = require('child_process').exec;
var spacesEndpoint = new AWS.Endpoint('nyc3.digitaloceanspaces.com');
var s3 = new AWS.S3({
    accessKeyId: process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID,
    endpoint: new AWS.Endpoint('nyc3.digitaloceanspaces.com'),
    secretAccessKey: process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY
});
var audioFiles = [];
var dashFiles = [];
var subFiles = [];
var subLanguages = [];
var videoFiles = [];
var dashDir = path.join(__dirname, '/dash');
var sourceDir = path.join(__dirname, '/source');
var subDir = path.join(__dirname, '/subtitles');
var updates = {
    available: false,
    subtitles: [],
    time: new Date().getTime()
};
function resetDirs(id) {
    if (fs.existsSync(dashDir)) {
        rimraf.sync(dashDir);
    }
    if (fs.existsSync(sourceDir)) {
        rimraf.sync(sourceDir);
    }
    if (fs.existsSync(subDir)) {
        rimraf.sync(subDir);
    }
    fs.mkdirSync(dashDir);
    fs.mkdirSync(sourceDir);
    fs.mkdirSync(subDir);
}
function generateDashFiles(id) {
    var dashParams = [];
    for (var _i = 0, dashFiles_1 = dashFiles; _i < dashFiles_1.length; _i++) {
        var dashFile = dashFiles_1[_i];
        dashParams.push(path.join(sourceDir, dashFile.name));
    }
    for (var _a = 0, audioFiles_1 = audioFiles; _a < audioFiles_1.length; _a++) {
        var audioFile = audioFiles_1[_a];
        var split = audioFile.name.split('.');
        var joined = split[0] + '.m4a';
        fs.renameSync(path.join(sourceDir, audioFile.name), path.join(sourceDir, joined));
        dashParams.push(path.join(sourceDir + '/' + joined));
    }
    var dashParam = dashParams.join(' ');
    console.log(JSON.stringify(dashFiles));
    var cmd = path.join(__dirname, 'windows', 'bin', 'mp4dash') + ' -v -o ' + path.join(dashDir, id) + ' ' + dashParam;
    exec(cmd, function (error, stdout, stderr) {
        console.error('ERROR', error);
        console.log(stdout);
        console.error('STDERR', stderr);
        fs.mkdirSync(path.join(dashDir, id, 'subs'));
        moveSubtitles();
        rimraf.sync(subDir);
        rimraf.sync(sourceDir);
        uploadFolder(path.join(__dirname, 'dash'), 'videoblobs');
    });
}
function run(id) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            resetDirs(id);
            YouTubeDownload.exec(id, [
                '-f',
                'all[vcodec=none]',
                '-o',
                '%(format_id)s.%(format_note)s.%(ext)s'
            ], { cwd: sourceDir }, function (error, output) { return __awaiter(_this, void 0, void 0, function () {
                var audios, _i, audios_1, audio, fileType;
                return __generator(this, function (_a) {
                    if (error) {
                        console.error('Error downloading videos from YouTube for video ID ' + id, error);
                    }
                    else {
                        console.log('Audio finished downloading');
                        audios = fs.readdirSync(sourceDir);
                        for (_i = 0, audios_1 = audios; _i < audios_1.length; _i++) {
                            audio = audios_1[_i];
                            fileType = audio.substr(audio.length - 4);
                            if (fileType === '.m4a') {
                                audioFiles.push({
                                    order: audio.split('.')[0],
                                    name: audio
                                });
                            }
                        }
                    }
                    audioFiles.sort(function (a, b) {
                        return parseInt(b.order, 10) - parseInt(a.order, 10);
                    });
                    return [2 /*return*/];
                });
            }); });
            YouTubeDownload.exec(id, [
                '-f',
                'all[acodec=none]',
                '-o',
                '%(format_id)s.%(format_note)s.%(ext)s'
            ], { cwd: sourceDir }, function (error, output) { return __awaiter(_this, void 0, void 0, function () {
                var videos, _i, videos_1, video, fileType, note, p;
                return __generator(this, function (_a) {
                    if (error) {
                        console.error('Error downloading videos from YouTube for video ID ' + id, error);
                    }
                    else {
                        console.log('Videos finished downloading');
                        videos = fs.readdirSync(sourceDir);
                        for (_i = 0, videos_1 = videos; _i < videos_1.length; _i++) {
                            video = videos_1[_i];
                            fileType = video.substr(video.length - 4);
                            if (fileType === '.mp4') {
                                note = video.split('.')[1];
                                p = note.substr(note.length - 1) === 'p' || note.substr(note.length - 1) === '0';
                                console.log('Is p ' + p + video);
                                if (p) {
                                    dashFiles.push({
                                        order: video.split('.')[0],
                                        name: video
                                    });
                                }
                                else {
                                    videoFiles.push({
                                        order: video.split('.')[0],
                                        name: video
                                    });
                                }
                            }
                        }
                        dashFiles.sort(function (a, b) {
                            return parseInt(a.order, 10) - parseInt(b.order, 10);
                        });
                        generateDashFiles(id);
                    }
                    return [2 /*return*/];
                });
            }); });
            YouTubeDownload.exec(id, [
                '--skip-download',
                '--write-auto-sub',
                '--all-subs',
                '--sub-format',
                'vtt',
                '--write-sub',
                '-o',
                '%(id)s.%(format_note)s.%(ext)s',
            ], { cwd: subDir }, function (error, output) {
                if (error) {
                    console.error('Error downloading subtitles from YouTube for video ID ' + id, error);
                }
                console.log('Subtitles finished downloading');
                var subs = fs.readdirSync(subDir);
                for (var _i = 0, subs_1 = subs; _i < subs_1.length; _i++) {
                    var sub = subs_1[_i];
                    var isSub = sub.substr(sub.length - 4) === '.vtt';
                    if (isSub) {
                        var split = sub.split('.');
                        if (split[3] === 'vtt') {
                            var fileName = split[2] + '.' + split[3];
                            subFiles.push({
                                destination: path.join(dashDir, id, 'subs', fileName),
                                location: path.join(subDir, sub)
                            });
                            subLanguages.push(split[2]);
                        }
                        else {
                            console.error('Unrecognized subtitle name format');
                        }
                    }
                }
                updates.subtitles = subLanguages;
            });
            return [2 /*return*/];
        });
    });
}
function moveSubtitles() {
    return __awaiter(this, void 0, void 0, function () {
        var _i, subFiles_1, file;
        return __generator(this, function (_a) {
            for (_i = 0, subFiles_1 = subFiles; _i < subFiles_1.length; _i++) {
                file = subFiles_1[_i];
                fs.renameSync(file.location, file.destination);
            }
            return [2 /*return*/];
        });
    });
}
function uploadFolder(s3Path, bucketName) {
    return __awaiter(this, void 0, void 0, function () {
        function walkSync(currentDirPath, callback) {
            fs.readdirSync(currentDirPath).forEach(function (name) {
                var filePath = path.join(currentDirPath, name);
                var stat = fs.statSync(filePath);
                if (stat.isFile()) {
                    promises.push({
                        callback: callback,
                        filePath: filePath,
                        stat: stat
                    });
                }
                else if (stat.isDirectory()) {
                    walkSync(filePath, callback);
                }
            });
        }
        var promises, _i, promises_1, promise;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    promises = [];
                    walkSync(s3Path, function (filePath, stat) {
                        return new Promise(function (resolve, reject) {
                            var bucketPath = filePath.substring(s3Path.length + 1);
                            var params = {
                                Bucket: bucketName,
                                Key: bucketPath.replace(/\\/g, '/'),
                                Body: fs.readFileSync(filePath),
                                ACL: 'public-read'
                            };
                            s3.putObject(params, function (err, data) {
                                if (err) {
                                    console.error('ERROR uploading to ' + bucketPath, err);
                                    reject();
                                }
                                else {
                                    console.log('Successfully uploaded ' + bucketPath + ' to ' + bucketName);
                                    resolve();
                                }
                            });
                        });
                    });
                    _i = 0, promises_1 = promises;
                    _a.label = 1;
                case 1:
                    if (!(_i < promises_1.length)) return [3 /*break*/, 4];
                    promise = promises_1[_i];
                    return [4 /*yield*/, promise.callback(promise.filePath, promise.stat)];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/];
            }
        });
    });
}
run('Qe5edR7MW2Q');
// uploadFolder(path.join(__dirname, 'afKXb_7TT7A'), 'videoblobs');
