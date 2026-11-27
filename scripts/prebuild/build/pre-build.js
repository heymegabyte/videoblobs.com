"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
require('dotenv').config();
const Handlebars = tslib_1.__importStar(require("handlebars"));
const fs = tslib_1.__importStar(require("fs"));
const glob = tslib_1.__importStar(require("glob"));
const osPath = tslib_1.__importStar(require("path"));
const realFavicon = tslib_1.__importStar(require("gulp-real-favicon"));
const showdown = tslib_1.__importStar(require("showdown"));
const lodash_1 = require("lodash");
const constants_1 = require("./constants");
const meta_default_constant_1 = require("./meta-default.constant");
const pino_1 = tslib_1.__importDefault(require("pino"));
const crypto_1 = tslib_1.__importDefault(require("crypto"));
const edit_json_file_1 = tslib_1.__importDefault(require("edit-json-file"));
const environment_1 = require("./environments/environment");
const puppeteer_1 = tslib_1.__importDefault(require("puppeteer"));
const rimraf_1 = tslib_1.__importDefault(require("rimraf"));
const sharp_1 = tslib_1.__importDefault(require("sharp"));
// https://www.smashingmagazine.com/2018/07/converting-images-to-webp/
const imagemin = require('imagemin');
const imageminwebp = require('imagemin-webp');
const tinify = require('tinify');
const { Translate } = require('@google-cloud/translate').v2;
const logger = pino_1.default({
    prettyPrint: {
        ignore: 'hostname,pid',
        translateTime: 'SYS:HH:MM:ss.l o'
    }
});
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
function diffObjects(object, base) {
    return lodash_1.transform(object, (result, value, key) => {
        if (!lodash_1.isEqual(value, base[key])) {
            if (!base[key]) {
                result[key] = lodash_1.isObject(value) && lodash_1.isObject(base[key]) ? diffObjects(value, base[key]) : value;
            }
        }
    });
}
function generateWebp(src, srcDir) {
    return tslib_1.__awaiter(this, void 0, void 0, function* () {
        try {
            const destination = osPath.parse(src).dir;
            let savePath = src.split('.');
            savePath[savePath.length - 1] = 'webp';
            savePath = savePath.join('.');
            if (!fs.existsSync(savePath)) {
                logger.info('Generating .webp version of ' + osPath.relative(srcDir, src));
                yield imagemin([src], {
                    destination,
                    plugins: [
                        imageminwebp({
                            quality: 75
                        })
                    ]
                });
            }
        }
        catch (e) {
            logger.error('Failed to generate .webp version of ' + osPath.relative(srcDir, src), e);
        }
    });
}
class Site {
    constructor(dir) {
        this.configPath = dir + '/generator-config.json';
        this.config = require(this.configPath);
        this.contentDir = dir + '/content';
        this.environment = dir + '/src/environments/environment.ts';
        this.faviconConfigPath = dir + '/../../scripts/prebuild/favicon.json';
        this.languages = this.config.languages;
        this.packageJson = require(dir + '/package.json');
        this.sharedEnvironmentPath = dir + '/src/environments/environment.shared.ts';
        this.srcDir = dir + '/src';
        this.translationDir = dir + '/src/assets/i18n';
        this.viewsDir = dir + '/views';
        this.tmpDir = dir + '/tmp';
        tinify.key = process.env.TINIFY_API_KEY || this.config.tinifyKey;
    }
    initialize() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            rimraf_1.default.sync(this.tmpDir);
            yield new Promise(resolve => setTimeout(() => resolve(), 1000));
            fs.mkdirSync(this.tmpDir);
        });
    }
    generateFile(file, language = 'en') {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const context = meta_default_constant_1.MetaDefault;
            this.environment = Object.assign({
                translated: {
                    description: context.description,
                    dir: constants_1.Languages[language].rtl ? 'rtl' : 'ltr',
                    lang: language
                }
            }, environment_1.environment);
            const source = fs.readFileSync(this.viewsDir + '/' + file + '.handlebars').toString();
            const template = Handlebars.compile(source);
            const html = template(this.environment);
            fs.writeFileSync(this.srcDir + '/' + file, html);
            logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/' + file));
        });
    }
    generateFavicons() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            if (!fs.existsSync(this.srcDir + '/assets/icons/favicon.ico')) {
                logger.info('Generating favicon package..');
                const editFaviconConfig = edit_json_file_1.default(this.faviconConfigPath, {
                    autosave: true
                });
                editFaviconConfig.set('design.windows.backgroundColor', environment_1.environment.theme.primaryColor);
                editFaviconConfig.set('design.androidChrome.backgroundColor', environment_1.environment.theme.primaryColor);
                editFaviconConfig.set('design.androidChrome.themeColor', environment_1.environment.theme.primaryColor);
                editFaviconConfig.set('design.safariPinnedTab.themeColor', environment_1.environment.theme.secondaryColor);
                editFaviconConfig.set('masterPicture', this.srcDir + '/assets/images/logos/icon-color.svg');
                editFaviconConfig.set('dest', this.tmpDir);
                this.faviconConfig = require(this.faviconConfigPath);
                this.faviconConfig.markupFile = this.tmpDir + '/markupFile.json';
                yield this._generateFavicons();
            }
        });
    }
    _generateFavicons() {
        return new Promise(resolve => {
            realFavicon.generateFavicon(this.faviconConfig, () => tslib_1.__awaiter(this, void 0, void 0, function* () {
                logger.info('Acquired favicons and browserconfig.xml');
                const icons = [
                    'favicon.ico',
                    'favicon-16x16.png',
                    'favicon-32x32.png',
                    'favicon-194x194.png',
                    'mstile-70x70.png',
                    'mstile-144x144.png',
                    'mstile-150x150.png',
                    'mstile-310x150.png',
                    'mstile-310x310.png',
                    'safari-pinned-tab.svg'
                ];
                const filesToCompress = [];
                for (const icon of icons) {
                    const file = this.srcDir + '/assets/icons/' + icon;
                    fs.copyFileSync(this.tmpDir + '/' + icon, file);
                    filesToCompress.push(file);
                }
                const filteredFiles = filesToCompress.filter(x => !x.endsWith('.ico') && !x.endsWith('.svg'));
                yield this.compressImages(filteredFiles, true, true);
                fs.copyFileSync(this.tmpDir + '/browserconfig.xml', this.srcDir + '/browserconfig.xml');
                resolve();
            }));
        });
    }
    acquireMissingTranslations() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            this.googleTranslate = new Translate({ projectId: this.config.translations.projectId });
            const defaultLanguage = this.config.translations.default;
            const languages = this.config.translations.languages;
            const base = require(this.translationDir + '/' + defaultLanguage + '.json');
            const baseTranslations = {};
            const baseTranslationDirs = languages.map(x => {
                return {
                    language: x,
                    path: this.translationDir + '/' + x + '.json'
                };
            });
            for (const baseTranslationDir of baseTranslationDirs) {
                const lang = baseTranslationDir.language;
                const path = baseTranslationDir.path;
                // Check if translations exist and create if they do not
                if (!fs.existsSync(path)) {
                    fs.writeFileSync(path, '{}');
                }
                // Load the translations
                baseTranslations[lang] = require(path);
                // Find missing translations and get the translations
                const diff = diffObjects(base, baseTranslations[lang]);
                const missingTranslations = yield this.translateObject(diff, lang);
                const original = Object.assign({}, baseTranslations[lang]);
                baseTranslations[lang] = Object.assign(missingTranslations.translated, original);
                // Save the results to the file
                if (missingTranslations.didTranslation) {
                    fs.writeFileSync(this.translationDir + '/' + lang + '.json', JSON.stringify(baseTranslations[lang]));
                }
            }
        });
    }
    compressImages(imagePaths, compressOver, noWebp) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            if (!imagePaths) {
                imagePaths = this.getImagesToCompress();
            }
            for (const imagePath of imagePaths) {
                let savePath = imagePath.split('.');
                savePath[savePath.length - 2] = savePath[savePath.length - 2] + (compressOver ? '' : '.min');
                savePath = savePath.join('.');
                if (!fs.existsSync(savePath) || compressOver) {
                    try {
                        logger.info('Compressing ' + osPath.relative(this.srcDir, savePath));
                        const source = tinify.fromFile(imagePath);
                        yield source.toFile(savePath);
                    }
                    catch (e) {
                        logger.error('Failed to compress ' + osPath.relative(this.srcDir, savePath), e);
                    }
                    yield new Promise(resolve => setTimeout(() => resolve(), 140));
                }
                if (!noWebp) {
                    yield generateWebp(savePath, this.srcDir);
                }
            }
        });
    }
    generateScenes() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const scenes = this.config.assets.scenes;
            for (const scene of scenes) {
                const sizes = [
                    {
                        height: 1400,
                        width: 2400,
                        label: 'xxxl'
                    },
                    {
                        height: 1400,
                        width: 1800,
                        label: 'xxl'
                    },
                    {
                        height: 1400,
                        width: 1400,
                        label: 'xl'
                    },
                    {
                        height: 1200,
                        width: 1000,
                        label: 'lg'
                    },
                    {
                        height: 1000,
                        width: 800,
                        label: 'md'
                    },
                    {
                        height: 800,
                        width: 600,
                        label: 'sm'
                    },
                    {
                        height: 800,
                        width: 400,
                        label: 'xs'
                    },
                    {
                        height: 720,
                        width: 320,
                        label: 'xxs'
                    }
                ];
                const slideCount = scene.options.split;
                for (const size of sizes) {
                    const possibleImages = [];
                    for (let i = 0; i < slideCount; i++) {
                        const split = scene.file.split('/');
                        const trimmed = split[split.length - 1].replace('.png', '').replace('.jpg', '');
                        const outputFile = trimmed + '-' + size.label + '-' + i + '.png';
                        split[split.length - 1] = outputFile;
                        const outputPath = this.srcDir + split.join('/');
                        possibleImages.push(outputPath);
                    }
                    let proceed = false;
                    for (const possibleImage of possibleImages) {
                        if (!fs.existsSync(possibleImage)) {
                            proceed = true;
                        }
                    }
                    if (proceed) {
                        const fullImage = yield sharp_1.default(osPath.join(this.srcDir, scene.file))
                            .resize(size.width * slideCount, size.height, {
                            position: sharp_1.default.strategy.attention,
                            fit: sharp_1.default.fit.cover
                        })
                            .toBuffer();
                        for (let i = 0; i < slideCount; i++) {
                            const split = scene.file.split('/');
                            const trimmed = split[split.length - 1].replace('.png', '').replace('.jpg', '');
                            const outputFile = trimmed + '-' + size.label + '-' + i + '.png';
                            split[split.length - 1] = outputFile;
                            const outputPath = osPath.join(this.srcDir, split.join('/'));
                            if (!fs.existsSync(outputPath)) {
                                logger.info('Generating scene image: ' + osPath.relative(this.srcDir, outputPath));
                                yield sharp_1.default(fullImage)
                                    .extract({ left: i * size.width, top: 0, width: size.width, height: size.height })
                                    .toFile(outputPath);
                            }
                        }
                    }
                }
            }
        });
    }
    translateObject(obj, lang) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const translated = {};
            let didTranslation = false;
            for (const key of Object.keys(obj)) {
                const item = obj[key];
                if (typeof item === 'string') {
                    // String to be translated
                    if (item.length > this.config.translations.maxLengthToTranslate) {
                        translated[key] = 'MISSING TRANSLATION';
                    }
                    else {
                        logger.info('Translating "' + item + '" to ' + lang);
                        const [translation] = yield this.googleTranslate.translate(item, lang);
                        translated[key] = translation;
                        didTranslation = true;
                    }
                }
                else {
                    // Is a nested object
                    const val = yield this.translateObject(item, lang);
                    if (val.didTranslation) {
                        didTranslation = true;
                    }
                    translated[key] = val.translated;
                }
            }
            return { translated, didTranslation };
        });
    }
    generateIndex() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const source = fs.readFileSync(this.viewsDir + '/index.html.handlebars').toString();
            const context = meta_default_constant_1.MetaDefault;
            const template = Handlebars.compile(source);
            const html = template(context);
            fs.writeFileSync(this.srcDir + '/index.html', html);
            logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/index.html'));
        });
    }
    generateImages() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const logos = this.config.assets.images;
            for (const logo of logos) {
                const filePath = this.srcDir + logo.file;
                if (!fs.existsSync(filePath)) {
                    try {
                        const source = fs.readFileSync(this.viewsDir + '/' + logo.template).toString();
                        const context = Object.assign(logo.options, environment_1.environment);
                        if (context.src) {
                            context.src = `file:${osPath.join(this.srcDir, context.src)}`;
                        }
                        const template = Handlebars.compile(source);
                        const html = template(context);
                        const htmlFileName = logo.template.replace('.handlebars', '');
                        const htmlFile = this.tmpDir + '/' + htmlFileName;
                        fs.writeFileSync(htmlFile, html);
                        yield this.getScreenshot(htmlFile, filePath, context.width, context.height);
                        logger.info('Generated uncompressed file: ' + osPath.relative(this.srcDir, filePath));
                        yield this.compressImages([filePath], !!logo.options.compressOver, !logo.options.webp);
                    }
                    catch (e) {
                        logger.error('Failed to generate images', e);
                    }
                }
            }
        });
    }
    generateNotFoundPage() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const source = fs.readFileSync(this.viewsDir + '/404.html.handlebars').toString();
            const context = meta_default_constant_1.MetaDefault;
            const template = Handlebars.compile(source);
            const html = template(context);
            fs.writeFileSync(this.srcDir + '/404.html', html);
            logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/404.html'));
        });
    }
    generateOpenSearchXML() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const openSearch = this.config.openSearch;
            const common = openSearch.common;
            const source = fs.readFileSync(this.viewsDir + '/opensearch.xml.handlebars').toString();
            const template = Handlebars.compile(source);
            if (!fs.existsSync(this.srcDir + '/opensearch')) {
                fs.mkdirSync(this.srcDir + '/opensearch');
            }
            for (const lang of this.languages) {
                const base = Object.assign(common, this.packageJson);
                const context = Object.assign(base, openSearch[lang]);
                context.site = this.config.site;
                const xml = template(context);
                const path = this.srcDir + '/opensearch/' + context.openSearchFileName;
                fs.writeFileSync(this.srcDir + '/opensearch/' + context.openSearchFileName, xml);
                logger.info('Generated ' + osPath.relative(this.srcDir, path));
            }
        });
    }
    getScreenshots() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const screenshots = this.config.assets.screenshots;
            for (const screenshot of screenshots) {
                if (!fs.existsSync(this.srcDir + screenshot.file)) {
                    yield this.getScreenshot(screenshot.url, this.srcDir + screenshot.file, screenshot.options.width, screenshot.options.height);
                    logger.info('Acquired screenshot: ' + osPath.relative(this.srcDir, this.srcDir + screenshot.file));
                }
            }
        });
    }
    injectTranslationContent() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const translations = {};
            const converter = new showdown.Converter();
            const editConfig = edit_json_file_1.default(this.configPath, {
                autosave: true
            });
            fs.readdirSync(this.translationDir).forEach(filename => {
                if (filename.substr(-4) !== 'json') {
                    return;
                }
                const fileParts = filename.split('.');
                const language = fileParts[0];
                translations[language] = require(this.translationDir + '/' + filename);
            });
            const translationsModified = [];
            fs.readdirSync(this.contentDir).forEach(filename => {
                const fileParts = filename.split('.');
                const language = fileParts[fileParts.length - 2];
                const markdown = fs.readFileSync(this.contentDir + '/' + filename).toString();
                const context = Object.assign(this.config, this.packageJson);
                const template = Handlebars.compile(markdown);
                const text = template(context);
                const html = converter.makeHtml(text);
                const hash = crypto_1.default
                    .createHash('md5')
                    .update(html)
                    .digest('hex');
                const strippedFilename = filename.replace(/\./g, '');
                if (!this.config.hashes || typeof this.config.hashes[strippedFilename] !== 'string') {
                    editConfig.set('hashes.' + strippedFilename, '');
                }
                if (this.config.hashes[strippedFilename] !== hash) {
                    const date = new Date();
                    const time = new Date().getTime();
                    logger.info(filename + ' has been modified!');
                    translationsModified.push(language);
                    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                    const literalDate = date.toLocaleDateString(language, options);
                    translations[language][fileParts[0]][fileParts[1]] = html.replace('!!!LastUpdated!!!', literalDate);
                    editConfig.set('hashes.' + strippedFilename, hash);
                    const sharedEnv = fs.readFileSync(this.sharedEnvironmentPath).toString();
                    const regex = new RegExp("'" + strippedFilename + "': '.*'");
                    fs.writeFileSync(this.sharedEnvironmentPath, sharedEnv.replace(regex, "'" + strippedFilename + "': '" + time + "'"), 'utf8');
                }
            });
            const uniqueLangs = [...new Set(translationsModified)];
            for (const lang of uniqueLangs) {
                const file = this.translationDir + '/' + lang + '.json';
                fs.writeFileSync(file, JSON.stringify(translations[lang]));
                logger.info('New markdown content has been added to ' + osPath.relative(this.srcDir, file));
            }
        });
    }
    generateScaledImages() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const imagePaths = [];
            const scaleSizes = [2000, 1500, 1250, 1000, 750, 500, 400];
            for (const imagePath of imagePaths) {
                for (const size of scaleSizes) {
                    let savePath = imagePath.split('.');
                    savePath[savePath.length - 2] = savePath[savePath.length - 2] + '-' + size + '.min';
                    savePath = savePath.join('.');
                    if (!fs.existsSync(savePath)) {
                        logger.log('Generating scaled image: ' + osPath.relative(this.srcDir, savePath));
                        const source = tinify.fromFile(imagePath);
                        const scaled = source.resize({
                            method: 'scale',
                            width: size
                        });
                        yield scaled.toFile(savePath);
                        yield generateWebp(savePath, this.srcDir);
                    }
                }
            }
        });
    }
    generateSharpImages() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const images = this.config.assets.sharp;
            for (const image of images) {
                const filePath = this.srcDir + image.file;
                if (!fs.existsSync(filePath)) {
                    logger.info('Generating ' + osPath.relative(this.srcDir, filePath));
                    yield sharp_1.default(osPath.join(this.srcDir, image.input))
                        .png()
                        .resize(image.options.width ? image.options.width : null, image.options.height ? image.options.height : null)
                        .toFile(filePath);
                    logger.info('Generated ' + osPath.relative(this.srcDir, osPath.join(this.srcDir, image.file)));
                }
            }
        });
    }
    cleanUp() {
        rimraf_1.default.sync(this.tmpDir);
    }
    getImagesToCompress() {
        const splashes = glob.sync(this.srcDir + '/assets/splash/*.png');
        const images = glob.sync(this.srcDir + '/assets/images/**/*.png');
        const jpegs = glob.sync(this.srcDir + '/assets/images/**/*.jpg');
        const combined = splashes
            .concat(images)
            .concat(jpegs)
            .filter(x => !x.endsWith('.min.jpg') && !x.endsWith('.min.png'));
        return combined;
    }
    getScreenshot(file, path, width, height) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const browser = yield puppeteer_1.default.launch({ headless: false });
            const page = yield browser.newPage();
            yield page.setViewport({
                width,
                height
            });
            if (file.startsWith('http')) {
                yield page.goto(file);
                yield new Promise(resolve => setTimeout(() => resolve(), 10000));
            }
            else {
                yield page.goto(`file:${file}`);
            }
            yield page.screenshot({ path });
            yield browser.close();
        });
    }
}
function run() {
    return tslib_1.__awaiter(this, void 0, void 0, function* () {
        logger.info('Running generator..');
        for (const dir of dirs) {
            const site = new Site(dir);
            yield site.initialize();
            site.generateIndex();
            site.generateNotFoundPage();
            site.generateOpenSearchXML();
            site.generateFile('robots.txt');
            site.generateFile('manifest.json');
            site.injectTranslationContent();
            yield site.generateImages();
            yield site.generateFavicons();
            yield site.getScreenshots();
            yield site.acquireMissingTranslations();
            yield site.generateSharpImages();
            yield site.generateScenes();
            yield site.compressImages();
            site.cleanUp();
        }
    });
}
run();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicHJlLWJ1aWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL3ByZS1idWlsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFM0IsK0RBQXlDO0FBQ3pDLCtDQUF5QjtBQUN6QixtREFBNkI7QUFDN0IscURBQStCO0FBQy9CLHVFQUFpRDtBQUNqRCwyREFBcUM7QUFFckMsbUNBQXNEO0FBRXRELDJDQUF3QztBQUN4QyxtRUFBc0Q7QUFDdEQsd0RBQXVDO0FBQ3ZDLDREQUE0QjtBQUM1Qiw0RUFBeUQ7QUFDekQsNERBQXlEO0FBQ3pELGtFQUFrQztBQUNsQyw0REFBNEI7QUFDNUIsMERBQTBCO0FBRTFCLHNFQUFzRTtBQUN0RSxNQUFNLFFBQVEsR0FBRyxPQUFPLENBQUMsVUFBVSxDQUFDLENBQUM7QUFDckMsTUFBTSxZQUFZLEdBQUcsT0FBTyxDQUFDLGVBQWUsQ0FBQyxDQUFDO0FBQzlDLE1BQU0sTUFBTSxHQUFHLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQztBQUVqQyxNQUFNLEVBQUUsU0FBUyxFQUFFLEdBQUcsT0FBTyxDQUFDLHlCQUF5QixDQUFDLENBQUMsRUFBRSxDQUFDO0FBQzVELE1BQU0sTUFBTSxHQUFHLGNBQUksQ0FBQztJQUNsQixXQUFXLEVBQUU7UUFDWCxNQUFNLEVBQUUsY0FBYztRQUN0QixhQUFhLEVBQUUsa0JBQWtCO0tBQ2xDO0NBQ0YsQ0FBQyxDQUFDO0FBRUgsTUFBTSxPQUFPLEdBQUcsU0FBUyxHQUFHLFdBQVcsQ0FBQztBQUN4QyxNQUFNLFdBQVcsR0FBRyxPQUFPLEdBQUcsV0FBVyxDQUFDO0FBQzFDLElBQUksSUFBSSxHQUFHLGNBQWMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLEtBQUssUUFBUSxDQUFDLENBQUM7QUFDbkUsSUFBSSxPQUFPLENBQUMsSUFBSSxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUU7SUFDN0IsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLEtBQUssT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO0NBQ2hEO0FBQ0QsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxXQUFXLEdBQUcsR0FBRyxHQUFHLENBQUMsQ0FBQyxDQUFDO0FBRTVDLFNBQVMsY0FBYyxDQUFDLElBQUk7SUFDMUIsT0FBTyxFQUFFLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sQ0FBQyxVQUFTLElBQUk7UUFDOUMsT0FBTyxFQUFFLENBQUMsUUFBUSxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUM7SUFDdEQsQ0FBQyxDQUFDLENBQUM7QUFDTCxDQUFDO0FBRUQsU0FBUyxXQUFXLENBQUMsTUFBTSxFQUFFLElBQUk7SUFDL0IsT0FBTyxrQkFBUyxDQUFDLE1BQU0sRUFBRSxDQUFDLE1BQU0sRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEVBQUU7UUFDOUMsSUFBSSxDQUFDLGdCQUFPLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFO1lBQzlCLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUU7Z0JBQ2QsTUFBTSxDQUFDLEdBQUcsQ0FBQyxHQUFHLGlCQUFRLENBQUMsS0FBSyxDQUFDLElBQUksaUJBQVEsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLEtBQUssRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDO2FBQzlGO1NBQ0Y7SUFDSCxDQUFDLENBQUMsQ0FBQztBQUNMLENBQUM7QUFFRCxTQUFlLFlBQVksQ0FBQyxHQUFXLEVBQUUsTUFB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
