require('dotenv').config();

import * as Handlebars from 'handlebars';
import * as fs from 'fs';
import * as glob from 'glob';
import * as osPath from 'path';
import * as realFavicon from 'gulp-real-favicon';
import * as showdown from 'showdown';

import { isEqual, isObject, transform } from 'lodash';

import { Languages } from './constants';
import { MetaDefault } from './meta-default.constant';
import { default as Pino } from 'pino';
import crypto from 'crypto';
import { default as editJsonFile } from 'edit-json-file';
import { environment } from './environments/environment';
import puppeteer from 'puppeteer';
import rimraf from 'rimraf';
import sharp from 'sharp';

// https://www.smashingmagazine.com/2018/07/converting-images-to-webp/
const imagemin = require('imagemin');
const imageminwebp = require('imagemin-webp');
const tinify = require('tinify');

const { Translate } = require('@google-cloud/translate').v2;
const logger = Pino({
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
  return fs.readdirSync(path).filter(function(file) {
    return fs.statSync(path + '/' + file).isDirectory();
  });
}

function diffObjects(object, base) {
  return transform(object, (result, value, key) => {
    if (!isEqual(value, base[key])) {
      if (!base[key]) {
        result[key] = isObject(value) && isObject(base[key]) ? diffObjects(value, base[key]) : value;
      }
    }
  });
}

async function generateWebp(src: string, srcDir: string) {
  try {
    const destination = osPath.parse(src).dir;
    let savePath: string | string[] = src.split('.');
    savePath[savePath.length - 1] = 'webp';
    savePath = savePath.join('.');
    if (!fs.existsSync(savePath)) {
      logger.info('Generating .webp version of ' + osPath.relative(srcDir, src));
      await imagemin([src], {
        destination,
        plugins: [
          imageminwebp({
            quality: 75
          })
        ]
      });
    }
  } catch (e) {
    logger.error('Failed to generate .webp version of ' + osPath.relative(srcDir, src), e);
  }
}

class Site {
  config: any;
  configPath: string;
  contentDir: string;
  environment: any;
  faviconConfig: any;
  faviconConfigPath: string;
  googleTranslate: any;
  languages: string[];
  packageJson: any;
  sharedEnvironmentPath: string;
  srcDir: string;
  tmpDir: string;
  translationDir: string;
  viewsDir: string;

  constructor(dir: string) {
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

  public async initialize() {
    rimraf.sync(this.tmpDir);
    await new Promise(resolve => setTimeout(() => resolve(), 1000));
    fs.mkdirSync(this.tmpDir);
  }

  public async generateFile(file: string, language = 'en') {
    const context = MetaDefault;
    this.environment = Object.assign(
      {
        translated: {
          description: context.description, // TODO translate
          dir: Languages[language].rtl ? 'rtl' : 'ltr',
          lang: language
        }
      },
      environment
    );
    const source = fs.readFileSync(this.viewsDir + '/' + file + '.handlebars').toString();
    const template = Handlebars.compile(source);
    const html = template(this.environment);
    fs.writeFileSync(this.srcDir + '/' + file, html);
    logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/' + file));
  }

  public async generateFavicons() {
    if (!fs.existsSync(this.srcDir + '/assets/icons/favicon.ico')) {
      logger.info('Generating favicon package..');
      const editFaviconConfig = editJsonFile(this.faviconConfigPath, {
        autosave: true
      });
      editFaviconConfig.set('design.windows.backgroundColor', environment.theme.primaryColor);
      editFaviconConfig.set('design.androidChrome.backgroundColor', environment.theme.primaryColor);
      editFaviconConfig.set('design.androidChrome.themeColor', environment.theme.primaryColor);
      editFaviconConfig.set('design.safariPinnedTab.themeColor', environment.theme.secondaryColor);
      editFaviconConfig.set('masterPicture', this.srcDir + '/assets/images/logos/icon-color.svg');
      editFaviconConfig.set('dest', this.tmpDir);
      this.faviconConfig = require(this.faviconConfigPath);
      this.faviconConfig.markupFile = this.tmpDir + '/markupFile.json';
      await this._generateFavicons();
    }
  }

  private _generateFavicons() {
    return new Promise(resolve => {
      realFavicon.generateFavicon(this.faviconConfig, async () => {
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
        await this.compressImages(filteredFiles, true, true);
        fs.copyFileSync(this.tmpDir + '/browserconfig.xml', this.srcDir + '/browserconfig.xml');
        resolve();
      });
    });
  }

  public async acquireMissingTranslations() {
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
      const missingTranslations = await this.translateObject(diff, lang);
      const original = Object.assign({}, baseTranslations[lang]);
      baseTranslations[lang] = Object.assign(missingTranslations.translated, original);
      // Save the results to the file
      if (missingTranslations.didTranslation) {
        fs.writeFileSync(this.translationDir + '/' + lang + '.json', JSON.stringify(baseTranslations[lang]));
      }
    }
  }

  public async compressImages(imagePaths?: string[], compressOver?: boolean, noWebp?: boolean) {
    if (!imagePaths) {
      imagePaths = this.getImagesToCompress();
    }
    for (const imagePath of imagePaths) {
      let savePath: string | string[] = imagePath.split('.');
      savePath[savePath.length - 2] = savePath[savePath.length - 2] + (compressOver ? '' : '.min');
      savePath = savePath.join('.');
      if (!fs.existsSync(savePath) || compressOver) {
        try {
          logger.info('Compressing ' + osPath.relative(this.srcDir, savePath));
          const source = tinify.fromFile(imagePath);
          await source.toFile(savePath);
        } catch (e) {
          logger.error('Failed to compress ' + osPath.relative(this.srcDir, savePath), e);
        }
        await new Promise(resolve => setTimeout(() => resolve(), 140));
      }
      if (!noWebp) {
        await generateWebp(savePath, this.srcDir);
      }
    }
  }

  public async generateScenes() {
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
          const fullImage = await sharp(osPath.join(this.srcDir, scene.file))
            .resize(size.width * slideCount, size.height, {
              position: sharp.strategy.attention,
              fit: sharp.fit.cover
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
              await sharp(fullImage)
                .extract({ left: i * size.width, top: 0, width: size.width, height: size.height })
                .toFile(outputPath);
            }
          }
        }
      }
    }
  }

  private async translateObject(obj: any, lang: string) {
    const translated = {};
    let didTranslation = false;
    for (const key of Object.keys(obj)) {
      const item = obj[key];
      if (typeof item === 'string') {
        // String to be translated
        if (item.length > this.config.translations.maxLengthToTranslate) {
          translated[key] = 'MISSING TRANSLATION';
        } else {
          logger.info('Translating "' + item + '" to ' + lang);
          const [translation] = await this.googleTranslate.translate(item, lang);
          translated[key] = translation;
          didTranslation = true;
        }
      } else {
        // Is a nested object
        const val = await this.translateObject(item, lang);
        if (val.didTranslation) {
          didTranslation = true;
        }
        translated[key] = val.translated;
      }
    }
    return { translated, didTranslation };
  }

  public async generateIndex() {
    const source = fs.readFileSync(this.viewsDir + '/index.html.handlebars').toString();
    const context = MetaDefault;
    const template = Handlebars.compile(source);
    const html = template(context);
    fs.writeFileSync(this.srcDir + '/index.html', html);
    logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/index.html'));
  }

  public async generateImages() {
    const logos = this.config.assets.images;
    for (const logo of logos) {
      const filePath = this.srcDir + logo.file;
      if (!fs.existsSync(filePath)) {
        try {
          const source = fs.readFileSync(this.viewsDir + '/' + logo.template).toString();
          const context = Object.assign(logo.options, environment);
          if (context.src) {
            context.src = `file:${osPath.join(this.srcDir, context.src)}`;
          }
          const template = Handlebars.compile(source);
          const html = template(context);
          const htmlFileName = logo.template.replace('.handlebars', '');
          const htmlFile = this.tmpDir + '/' + htmlFileName;
          fs.writeFileSync(htmlFile, html);
          await this.getScreenshot(htmlFile, filePath, context.width, context.height);
          logger.info('Generated uncompressed file: ' + osPath.relative(this.srcDir, filePath));
          await this.compressImages([filePath], !!logo.options.compressOver, !logo.options.webp);
        } catch (e) {
          logger.error('Failed to generate images', e);
        }
      }
    }
  }

  public async generateNotFoundPage() {
    const source = fs.readFileSync(this.viewsDir + '/404.html.handlebars').toString();
    const context = MetaDefault;
    const template = Handlebars.compile(source);
    const html = template(context);
    fs.writeFileSync(this.srcDir + '/404.html', html);
    logger.info('Generated ' + osPath.relative(this.srcDir, this.srcDir + '/404.html'));
  }

  public async generateOpenSearchXML() {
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
  }

  public async getScreenshots() {
    const screenshots = this.config.assets.screenshots;
    for (const screenshot of screenshots) {
      if (!fs.existsSync(this.srcDir + screenshot.file)) {
        await this.getScreenshot(
          screenshot.url,
          this.srcDir + screenshot.file,
          screenshot.options.width,
          screenshot.options.height
        );
        logger.info('Acquired screenshot: ' + osPath.relative(this.srcDir, this.srcDir + screenshot.file));
      }
    }
  }

  public async injectTranslationContent() {
    const translations = {};
    const converter = new showdown.Converter();
    const editConfig = editJsonFile(this.configPath, {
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
      const hash = crypto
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
        fs.writeFileSync(
          this.sharedEnvironmentPath,
          sharedEnv.replace(regex, "'" + strippedFilename + "': '" + time + "'"),
          'utf8'
        );
      }
    });
    const uniqueLangs = [...new Set(translationsModified)];
    for (const lang of uniqueLangs) {
      const file = this.translationDir + '/' + lang + '.json';
      fs.writeFileSync(file, JSON.stringify(translations[lang]));
      logger.info('New markdown content has been added to ' + osPath.relative(this.srcDir, file));
    }
  }

  public async generateScaledImages() {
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
          await scaled.toFile(savePath);
          await generateWebp(savePath, this.srcDir);
        }
      }
    }
  }

  public async generateSharpImages() {
    const images = this.config.assets.sharp;
    for (const image of images) {
      const filePath = this.srcDir + image.file;
      if (!fs.existsSync(filePath)) {
        logger.info('Generating ' + osPath.relative(this.srcDir, filePath));
        await sharp(osPath.join(this.srcDir, image.input))
          .png()
          .resize(image.options.width ? image.options.width : null, image.options.height ? image.options.height : null)
          .toFile(filePath);
        logger.info('Generated ' + osPath.relative(this.srcDir, osPath.join(this.srcDir, image.file)));
      }
    }
  }

  public cleanUp() {
    rimraf.sync(this.tmpDir);
  }

  private getImagesToCompress() {
    const splashes = glob.sync(this.srcDir + '/assets/splash/*.png');
    const images = glob.sync(this.srcDir + '/assets/images/**/*.png');
    const jpegs = glob.sync(this.srcDir + '/assets/images/**/*.jpg');
    const combined = splashes
      .concat(images)
      .concat(jpegs)
      .filter(x => !x.endsWith('.min.jpg') && !x.endsWith('.min.png'));
    return combined;
  }

  private async getScreenshot(file: string, path: string, width: number, height: number) {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    await page.setViewport({
      width,
      height
    });
    if (file.startsWith('http')) {
      await page.goto(file);
      await new Promise(resolve => setTimeout(() => resolve(), 10000));
    } else {
      await page.goto(`file:${file}`);
    }
    await page.screenshot({ path });
    await browser.close();
  }
}

async function run() {
  logger.info('Running generator..');
  for (const dir of dirs) {
    const site = new Site(dir);
    await site.initialize();
    site.generateIndex();
    site.generateNotFoundPage();
    site.generateOpenSearchXML();
    site.generateFile('robots.txt');
    site.generateFile('manifest.json');
    site.injectTranslationContent();
    await site.generateImages();
    await site.generateFavicons();
    await site.getScreenshots();
    await site.acquireMissingTranslations();
    await site.generateSharpImages();
    await site.generateScenes();
    await site.compressImages();
    site.cleanUp();
  }
}

run();
