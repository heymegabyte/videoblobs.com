"use strict";
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (Object.hasOwnProperty.call(mod, k)) result[k] = mod[k];
    result["default"] = mod;
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const cloudflare_workers_kv_1 = __importDefault(require("cloudflare-workers-kv"));
const pino_1 = __importDefault(require("pino"));
const logger = pino_1.default({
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
async function updateAssetIds(dir) {
    const config = require(dir + '/generator-config.json');
    const wwwDir = dir + '/www';
    cloudflare_workers_kv_1.default.init(config.cloudflare);
    let mainFile;
    let polyfillsFile;
    let runtimeFile;
    let scriptsFile;
    let stylesFile;
    const mainFileRegex = new RegExp('^main-es5.{21}.js$');
    const polyfillsRegex = new RegExp('^polyfills-es5.{21}.js$');
    const runtimeRegex = new RegExp('^runtime-es5.{21}.js$');
    const scriptsRegex = new RegExp('^scripts.{21}.js$');
    const stylesRegex = new RegExp('^styles.{21}.css$');
    fs.readdirSync(wwwDir).forEach(file => {
        if (mainFileRegex.test(file)) {
            mainFile = file.replace('main-es5.', '').replace('.js', '');
        }
        else if (polyfillsRegex.test(file)) {
            polyfillsFile = file.replace('polyfills-es5.', '').replace('.js', '');
        }
        else if (runtimeRegex.test(file)) {
            runtimeFile = file.replace('runtime-es5.', '').replace('.js', '');
        }
        else if (scriptsRegex.test(file)) {
            scriptsFile = file.replace('scripts.', '').replace('.js', '');
        }
        else if (stylesRegex.test(file)) {
            stylesFile = file.replace('styles.', '').replace('.css', '');
        }
    });
    if (mainFile) {
        await cloudflare_workers_kv_1.default.put('HASH_mainjs', mainFile);
        logger.info('Updated main.js hash.');
    }
    else {
        logger.error('No ID acquired for main.js');
    }
    if (polyfillsFile) {
        await cloudflare_workers_kv_1.default.put('HASH_polyfillsjs', polyfillsFile);
        logger.info('Updated polyfills.js hash.');
    }
    else {
        logger.error('ERROR: No ID acquired for polyfills.js');
    }
    if (runtimeFile) {
        await cloudflare_workers_kv_1.default.put('HASH_runtimejs', runtimeFile);
        logger.info('Updated runtime.js hash.');
    }
    else {
        logger.error('ERROR: No ID acquired for runtime.js');
    }
    if (scriptsFile) {
        await cloudflare_workers_kv_1.default.put('HASH_scriptsjs', scriptsFile);
        logger.info('Updated script.js hash.');
    }
    else {
        logger.error('ERROR: No ID acquired for scripts.js');
    }
    if (stylesFile) {
        await cloudflare_workers_kv_1.default.put('HASH_stylescss', stylesFile);
        logger.info('Updated styles.css hash.');
    }
    else {
        logger.error('ERROR: No ID acquired for styles.css');
    }
}
for (const dir of dirs) {
    updateAssetIds(dir);
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicG9zdC1kZXBsb3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9zcmMvcG9zdC1kZXBsb3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7O0FBQUEsdUNBQXlCO0FBQ3pCLGtGQUFzRDtBQUN0RCxnREFBdUM7QUFJdkMsTUFBTSxNQUFNLEdBQUcsY0FBSSxDQUFDO0lBQ2hCLFdBQVcsRUFBRTtRQUNULE1BQU0sRUFBRSxjQUFjO1FBQ3RCLGFBQWEsRUFBRSxrQkFBa0I7S0FDcEM7Q0FDSixDQUFDLENBQUM7QUFFSCxNQUFNLENBQUMsS0FBSyxHQUFHLE9BQU8sQ0FBQyxZQUFZLENBQUMsQ0FBQztBQUNyQyxNQUFNLElBQUksR0FBRyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUM7QUFDN0IsTUFBTSxDQUFDLFdBQVcsR0FBRyxJQUFJLENBQUMsV0FBVyxDQUFDO0FBQ3RDLE1BQU0sQ0FBQyxXQUFXLEdBQUcsSUFBSSxDQUFDLFdBQVcsQ0FBQztBQUV0QyxNQUFNLE9BQU8sR0FBRyxTQUFTLEdBQUcsV0FBVyxDQUFDO0FBQ3hDLE1BQU0sV0FBVyxHQUFHLE9BQU8sR0FBRyxXQUFXLENBQUM7QUFDMUMsSUFBSSxJQUFJLEdBQUcsY0FBYyxDQUFDLFdBQVcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsS0FBSyxRQUFRLENBQUMsQ0FBQztBQUNuRSxJQUFJLE9BQU8sQ0FBQyxJQUFJLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRTtJQUMzQixJQUFJLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsS0FBSyxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Q0FDbEQ7QUFDRCxJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLFdBQVcsR0FBRyxHQUFHLEdBQUcsQ0FBQyxDQUFDLENBQUM7QUFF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