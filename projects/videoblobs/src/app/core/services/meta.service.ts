import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { DatabaseMetaObject, MetaObject } from '@base/core/models/meta-object.model';
import { DisableMethodLogger, Service } from '@base/core/decorators/service.decorator';
import { Inject, Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { LinkDefinition, UTMParameters } from '@base/constants';
import { Meta, Title } from '@angular/platform-browser';
import { ShortLink, ShortLinkData } from '@base/core/models/short-link.model';
import { filter, map, switchMap } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { DOCUMENT, Location } from '@angular/common';
import { DataService } from '@base/core/services/data.service';
import { LocalizeRouterService } from 'localize-router';
import { LoggerService } from '@base/core/services/logger.service';
import { Memoize } from '@base/core/decorators/memoize.decorator';
import { OfflineService } from '@base/core/services/offline.service';
import { TranslateService } from '@ngx-translate/core';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

// TODO: add og:type to router data

@Service()
@Injectable({
  providedIn: 'root'
})
export class MetaService {
  metadata: MetaObject;
  private renderer: Renderer2;

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    @Inject(DOCUMENT) private readonly document: Document,
    private db: AngularFirestore,
    private localizeService: LocalizeRouterService,
    private location: Location,
    private log: LoggerService,
    private meta: Meta,
    private rendererFactory: RendererFactory2,
    private router: Router,
    private title: Title,
    private translate: TranslateService
  ) {
    this.log.init('MetaService initialized');
    this.renderer = this.rendererFactory.createRenderer(null, null);
    this.startRouteListener();
    this.startLangListener();
    Util.navigationEnd
      .pipe(
        filter(() => OfflineService.online),
        switchMap(url => {
          return this.db
            .collection('meta', ref => ref.where('path', '==', Util.normalizeUrl(url)).limit(1))
            .valueChanges()
            .pipe(
              map(val => {
                return { val, url };
              })
            );
        })
      )
      .subscribe(async data => {
        const items: any = data.val;
        const path = data.url;
        if (items.length) {
          this.initializeMeta(items[0]);
        } else {
          const metadata = await this.dataService.getMeta(path);
        }
      });
  }

  public shareMeta() {
    const image = this.meta.getTag('itemprop=image');
    let tags: any = this.meta.getTag('name=keywords').content.split(' ');
    if (tags.length > 2) {
      tags = tags[0] + ',' + tags[1] + ',' + tags[2];
    } else {
      tags = environment.twitter.tags;
    }
    const text = this.meta.getTag('name="twitter:description"');
    const title = this.meta.getTag('name="twitter:title"');
    const url = this.getTag({
      rel: 'canonical'
    });
    const shorturl = this.getTag({
      rel: 'shortlink'
    });
    return {
      canonical: url.href ? url.href : environment.share.fallbackUrl,
      image: image.content,
      path: this.location.path(),
      tags: tags,
      text: text.content,
      title: title.content,
      url: shorturl.href ? shorturl.href : url.href ? url.href : environment.share.fallbackUrl
    };
  }

  // @Offline() - Only called from share.service.ts which is already protected by an @Offline() decorator
  @Memoize({ promise: true })
  public async getVideoMeta(urlTitle: string, utmParameters?: UTMParameters): Promise<DatabaseMetaObject> {
    const lang = this.translate.currentLang;
    const video = await this.translate.get('ROUTES.video').toPromise();
    let path = video + '/' + urlTitle;
    if (lang !== 'en') {
      path = lang + '/' + path;
    }
    const docs = await this.db.collection('meta', ref => ref.where('path', '==', path).limit(1)).ref.get();
    if (docs.docs.length) {
      const metadata: any = docs.docs[0].data();
      if (utmParameters) {
        const options: ShortLinkData = {
          description: metadata.shortdesc,
          image: metadata.image,
          medium: utmParameters.medium,
          name: utmParameters.name,
          source: utmParameters.source,
          title: metadata.title,
          url: metadata.canonical
        };
        const link = new ShortLink(options);
        const shortlink: any = await this.dataService.shortLink(link);
        metadata.shorturl = shortlink;
      }
      return metadata;
    } else {
      const metadata = await this.dataService.getMeta(path);
      if (utmParameters) {
        const options = {
          description: metadata.shortdesc,
          image: metadata.image,
          medium: utmParameters.medium,
          name: utmParameters.name,
          source: utmParameters.source,
          title: metadata.title,
          url: metadata.canonical
        };
        const link = new ShortLink(options);
        const shortlink: any = await this.dataService.shortLink(link);
        metadata.shorturl = shortlink;
      }
      return metadata;
    }
  }

  private hasRSS(route: any) {
    let firstChild = route.firstChild;
    while (firstChild) {
      if (firstChild.data && firstChild.data.rss) {
        return true;
      }
      if (firstChild.firstChild) {
        firstChild = firstChild.firstChild;
      } else {
        return false;
      }
    }
  }

  private async initializeMeta(meta: DatabaseMetaObject) {
    this.metadata = new MetaObject(this.dataService, this.location, this.log, this.translate); // TODO
    await this.metadata.addMeta(meta);
    this.updateMeta(this.metadata);
  }

  private startRouteListener(): void {
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      let url = '';
      const urlTree = this.router.parseUrl(this.router.url);
      if (urlTree.root.hasChildren()) {
        const segments = urlTree.root.children['primary'].segments;
        if (segments && segments.length > 0) {
          url = segments.map(segment => segment.path).join('/');
        }
      }
      Util.navigationEnd.next(url);
      this.updateUrls(url);
    });
  }

  private startLangListener() {
    this.updateLangMeta();
    this.translate.onLangChange.subscribe(() => {
      this.updateLangMeta();
    });
  }

  private async updateLangMeta() {
    this.renderer.setAttribute(this.document.querySelector('html'), 'lang', this.translate.currentLang);
    /*const locale = environment.languages.localeMap[this.translate.currentLang];
    const locales = environment.languages.locales;
    const index = locales.indexOf(locale);
    if (index !== -1) {
      locales.splice(index, 1);
    }
    // TODO
    this.meta.updateTag({
      property: 'og:locale',
      content: locale
    });
    let localeIndex = 0;
    for (const altLocale of locales) {
      localeIndex++;
      this.meta.updateTag({
        id: 'locale-alternate-' + localeIndex,
        property: 'og:locale:alternate',
        content: altLocale
      });
    }*/
    this.meta.updateTag({
      name: 'msapplication-starturl',
      content: environment.origin + (this.translate.currentLang === 'en' ? '' : '/' + this.translate.currentLang)
    });
    const tooltip = await this.translate.get('Meta.ApplicationTooltip').toPromise();
    this.meta.updateTag({
      name: 'msapplication-tooltip',
      content: tooltip
    });
    const tasks = await Promise.all([
      this.translate.get('Meta.ApplicationTask1').toPromise(),
      this.translate.get('Meta.ApplicationTask2').toPromise(),
      this.translate.get('Meta.ApplicationTask3').toPromise(),
      this.translate.get('Meta.ApplicationTask4').toPromise()
    ]);
    let taskId = 0;
    for (const task of tasks) {
      taskId++;
      await this.meta.updateTag(
        {
          id: 'ms-task-' + taskId,
          content: task
        },
        'id="ms-task-' + taskId + '"'
      );
    }
  }

  private updateMeta(metaData: MetaObject) {
    this.title.setTitle(metaData.title);
    this.log.debug('Meta tags:', metaData.tags);
    for (const meta of metaData.removeTags) {
      this.meta.removeTag(meta);
    }
    for (const meta of metaData.tags) {
      this.meta.updateTag(meta);
    }
    if (metaData.shorturl) {
      this.updateTag({
        rel: 'shortlink',
        href: metaData.shorturl
      });
    } else {
      this.removeTag({
        rel: 'shortlink'
      });
    }
  }

  private async updateUrls(url: string) {
    this.updateTag({
      rel: 'canonical',
      href: environment.origin + '/' + url
    });
    const split = url.split('/');
    if (environment.languages.supported.indexOf(split[0]) !== -1) {
      split.shift();
    }
    for (const lang of environment.languages.supported) {
      let translatedUrl = '';
      for (const param of split) {
        const key = lang + '-' + param;
        let part = await this.translate.get(key).toPromise();
        if (part === key) {
          part = param;
        }
        translatedUrl = translatedUrl + '/' + part;
      }
      this.updateTag({
        hreflang: lang === 'en' ? 'x-default' : lang,
        href: environment.origin + (lang === 'en' ? '' : '/' + lang) + translatedUrl
      });
    }
    if (this.hasRSS(this.route.snapshot)) {
      this.updateTag({
        id: 'rss-alt',
        href: environment.origin + '/' + url + '/rss.xml'
      });
    } else {
      this.updateTag({
        id: 'rss-alt',
        href:
          environment.origin +
          (this.translate.currentLang === 'en' ? '' : '/' + this.translate.currentLang) +
          '/rss.xml'
      });
    }
    this.updateTag({
      id: 'alternate-android',
      href: 'android-app://' + environment.android.id + '/app/' + url
    });
  }

  @DisableMethodLogger()
  private updateTag(tag: LinkDefinition): void {
    const selector = this._parseSelector(tag);
    const linkElement =
      <HTMLLinkElement>this.document.head.querySelector(selector) ||
      this.document.head.appendChild(this.document.createElement('link'));

    if (linkElement) {
      Object.keys(tag).forEach((prop: string) => {
        linkElement[prop] = tag[prop];
      });
    }
  }

  private removeTag(tag: LinkDefinition): void {
    const selector = this._parseSelector(tag);
    const linkElement = <HTMLLinkElement>this.document.head.querySelector(selector);
    if (linkElement) {
      this.document.head.removeChild(linkElement);
    }
  }

  public getTag(tag: LinkDefinition): HTMLLinkElement {
    const selector = this._parseSelector(tag);
    return this.document.head.querySelector(selector);
  }

  private getTags(): NodeListOf<HTMLLinkElement> {
    return this.document.head.querySelectorAll('link');
  }

  @DisableMethodLogger()
  private _parseSelector(tag: LinkDefinition): string {
    let attr: string = tag.id ? 'id' : 'hreflang';
    if (tag.rel) {
      attr = 'rel';
    }
    return `link[${attr}="${tag[attr]}"]`;
  }
}
