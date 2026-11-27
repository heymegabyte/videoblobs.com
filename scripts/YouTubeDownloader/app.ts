const AWS = require('aws-sdk');
import * as fs from 'fs';
import * as YouTubeDownload from '@microlink/youtube-dl';
import * as rimraf from 'rimraf';
import * as path from 'path';
/*AWS.config.update({
    accessKeyId: process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID,
    secretAccessKey: process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY
})*/
const exec = require('child_process').exec;
const spacesEndpoint = new AWS.Endpoint('nyc3.digitaloceanspaces.com');
const s3 = new AWS.S3({
    accessKeyId: process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID,
    endpoint: new AWS.Endpoint('nyc3.digitaloceanspaces.com'),
    secretAccessKey: process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY});
/*const provider = new SolidBucket('digitalocean', {
    accessKeyId: process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID,
    secretAccessKey: process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY,
    region: 'nyc3'
});*/

// const { binPath } = require('bento4-installer');
// const bento4 = require('fluent-bento4')({ bin: binPath });
// const args = ['--format', 'json'];

export interface DashUpdates {
    available: boolean;
    subtitles: string[];
    time: number;
}

const audioFiles = [];
const dashFiles = [];
const subFiles = [];
const subLanguages = [];
const videoFiles = [];
const dashDir = path.join(__dirname, '/dash');
const sourceDir = path.join(__dirname, '/source');
const subDir = path.join(__dirname, '/subtitles');
const updates: DashUpdates = {
    available: false,
    subtitles: [],
    time: new Date().getTime()
};

function resetDirs(id: string) {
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

function generateDashFiles(id: string) {
    const dashParams = [];
    for (const dashFile of dashFiles) {
        dashParams.push(path.join(sourceDir, dashFile.name));
    }
    for (const audioFile of audioFiles) {
        const split = audioFile.name.split('.');
        const joined = split[0] + '.m4a';
        fs.renameSync(path.join(sourceDir, audioFile.name), path.join(sourceDir, joined));
        dashParams.push(path.join(sourceDir + '/' + joined));
    }
    const dashParam = dashParams.join(' ');

    console.log(JSON.stringify(dashFiles));
    const cmd = path.join(__dirname, 'windows', 'bin', 'mp4dash') + ' -v -o ' + path.join(dashDir, id) + ' ' + dashParam;
    exec(cmd, (error, stdout, stderr) => {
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

async function run(id: string) {
    resetDirs(id);
    YouTubeDownload.exec(
        id,
        [
            '-f',
            'all[vcodec=none]',
            '-o',
            '%(format_id)s.%(format_note)s.%(ext)s'
        ],
        { cwd: sourceDir },
        async (error, output) => {
            if (error) {
                console.error('Error downloading videos from YouTube for video ID ' + id, error);
            } else {
                console.log('Audio finished downloading');
                const audios = fs.readdirSync(sourceDir);
                for (const audio of audios) {
                    const fileType = audio.substr(audio.length - 4);
                    if (fileType === '.m4a') {
                        audioFiles.push({
                            order: audio.split('.')[0],
                            name: audio
                        });
                    }
                }
            }
            audioFiles.sort((a, b) => {
                return parseInt(b.order, 10) - parseInt(a.order, 10);
            });
        }
    );
    YouTubeDownload.exec(
        id,
        [
            '-f',
            'all[acodec=none]',
            '-o',
            '%(format_id)s.%(format_note)s.%(ext)s'
        ],
        { cwd: sourceDir },
        async (error, output) => {
            if (error) {
                console.error('Error downloading videos from YouTube for video ID ' + id, error);
            } else {
                console.log('Videos finished downloading');
                const videos = fs.readdirSync(sourceDir);
                for (const video of videos) {
                    const fileType = video.substr(video.length - 4);
                    if (fileType === '.mp4') {
                        const note = video.split('.')[1];
                        const p = note.substr(note.length - 1) === 'p' || note.substr(note.length - 1) === '0';
                        console.log('Is p ' + p + video);
                        if (p) {
                            dashFiles.push({
                                order: video.split('.')[0],
                                name: video
                            });
                        } else {
                            videoFiles.push({
                                order: video.split('.')[0],
                                name: video
                            });
                        }
                    }
                }
                dashFiles.sort((a, b) => {
                    return parseInt(a.order, 10) - parseInt(b.order, 10);
                });
                generateDashFiles(id);
            }
        }
    );
    YouTubeDownload.exec(
        id,
        [
            '--skip-download',
            '--write-auto-sub',
            '--all-subs',
            '--sub-format',
            'vtt',
            '--write-sub',
            '-o',
            '%(id)s.%(format_note)s.%(ext)s',
        ],
        { cwd: subDir },
        (error, output) => {
            if (error) {
                console.error('Error downloading subtitles from YouTube for video ID ' + id, error);
            }
            console.log('Subtitles finished downloading');
            const subs = fs.readdirSync(subDir);
            for (const sub of subs) {
                const isSub = sub.substr(sub.length - 4) === '.vtt';
                if (isSub) {
                    const split = sub.split('.');
                    if (split[3] === 'vtt') {
                        const fileName = split[2] + '.' + split[3];
                        subFiles.push({
                            destination: path.join(dashDir, id, 'subs', fileName),
                            location: path.join(subDir, sub)
                        });
                        subLanguages.push(split[2]);
                    } else {
                        console.error('Unrecognized subtitle name format');
                    }
                }
            }
            updates.subtitles = subLanguages;
        }
    );
}

async function moveSubtitles() {
    for (const file of subFiles) {
        fs.renameSync(file.location, file.destination);
    }
}

async function uploadFolder(s3Path, bucketName) {
    const promises = [];

    function walkSync(currentDirPath, callback) {
        fs.readdirSync(currentDirPath).forEach(name => {
            const filePath = path.join(currentDirPath, name);
            const stat = fs.statSync(filePath);
            if (stat.isFile()) {
                promises.push({
                    callback,
                    filePath,
                    stat
                });
            } else if (stat.isDirectory()) {
                walkSync(filePath, callback);
            }
        });
    }

    walkSync(s3Path, (filePath, stat) => {
        return new Promise((resolve, reject) => {
            const bucketPath = filePath.substring(s3Path.length + 1);
            const params = {
                Bucket: bucketName,
                Key: bucketPath.replace(/\\/g, '/'),
                Body: fs.readFileSync(filePath),
                ACL: 'public-read'
            };
            s3.putObject(params, (err, data) => {
                if (err) {
                    console.error('ERROR uploading to ' + bucketPath, err);
                    reject();
                } else {
                    console.log('Successfully uploaded ' + bucketPath + ' to ' + bucketName);
                    resolve();
                }
            });
        });

    });
    for (const promise of promises) {
        await promise.callback(promise.filePath, promise.stat);
    }
}

run('Qe5edR7MW2Q');
// uploadFolder(path.join(__dirname, 'afKXb_7TT7A'), 'videoblobs');