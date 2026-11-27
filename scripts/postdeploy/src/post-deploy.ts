import * as fs from 'fs';
import { default as kv } from 'cloudflare-workers-kv';
import { default as Pino } from 'pino';

declare let global;

const logger = Pino({
    prettyPrint: {
        ignore: 'hostname,pid',
        translateTime: 'SYS:HH:MM:ss.l o'
    }
});

global.fetch = require('node-fetch');
const util = require('util');
global.TextEncoder = util.TextEncoder;
global.TextDecoder = util.TextDecoder;

const baseDir = __dirname + '/../../..';
const projectsDir = baseDir + '/projects';
let dirs = getDirectories(projectsDir).filter(x => x !== 'shared');
if (process.argv.length === 4) {
    dirs = dirs.filter(x => x === process.argv[3]);
}
dirs = dirs.map(x => projectsDir + '/' + x);

function getDirectories(path) {
    return fs.readdirSync(path).filter(function (file) {
        return fs.statSync(path + '/' + file).isDirectory();
    });
}

async function updateAssetIds(dir: string) {
    const config = require(dir + '/generator-config.json');
    const wwwDir = dir + '/www';
    kv.init({ ...config.cloudflare, apiKey: process.env.CLOUDFLARE_API_KEY || config.cloudflare.apiKey });
    let mainFile;
    let polyfillsFile;
    let runtimeFile;
    let scriptsFile;
    let stylesFile;
    const mainFileRegex = new RegExp('^main-es5.{21}.js$')
    const polyfillsRegex = new RegExp('^polyfills-es5.{21}.js$');
    const runtimeRegex = new RegExp('^runtime-es5.{21}.js$');
    const scriptsRegex = new RegExp('^scripts.{21}.js$');
    const stylesRegex = new RegExp('^styles.{21}.css$');
    fs.readdirSync(wwwDir).forEach(file => {
        if (mainFileRegex.test(file)) {
            mainFile = file.replace('main-es5.', '').replace('.js', '');
        } else if (polyfillsRegex.test(file)) {
            polyfillsFile = file.replace('polyfills-es5.', '').replace('.js', '');
        } else if (runtimeRegex.test(file)) {
            runtimeFile = file.replace('runtime-es5.', '').replace('.js', '');
        } else if (scriptsRegex.test(file)) {
            scriptsFile = file.replace('scripts.', '').replace('.js', '');
        } else if (stylesRegex.test(file)) {
            stylesFile = file.replace('styles.', '').replace('.css', '');
        }
    });
    if (mainFile) {
        await kv.put('HASH_mainjs', mainFile);
        logger.info('Updated main.js hash.');
    } else {
        logger.error('No ID acquired for main.js');
    }
    if (polyfillsFile) {
        await kv.put('HASH_polyfillsjs', polyfillsFile);
        logger.info('Updated polyfills.js hash.');
    } else {
        logger.error('ERROR: No ID acquired for polyfills.js');
    }
    if (runtimeFile) {
        await kv.put('HASH_runtimejs', runtimeFile);
        logger.info('Updated runtime.js hash.');
    } else {
        logger.error('ERROR: No ID acquired for runtime.js');
    }
    if (scriptsFile) {
        await kv.put('HASH_scriptsjs', scriptsFile);
        logger.info('Updated script.js hash.');
    } else {
        logger.error('ERROR: No ID acquired for scripts.js');
    }
    if (stylesFile) {
        await kv.put('HASH_stylescss', stylesFile);
        logger.info('Updated styles.css hash.');
    } else {
        logger.error('ERROR: No ID acquired for styles.css');
    }
}
for (const dir of dirs) {
    updateAssetIds(dir);
}
