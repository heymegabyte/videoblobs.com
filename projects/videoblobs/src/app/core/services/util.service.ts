import * as queryString from 'query-string';

import { DeviceInfo, Plugins } from '@capacitor/core';
import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { Observable, Subject, forkJoin, interval, of } from 'rxjs';
import { flatMap, map, throttle, throwIfEmpty } from 'rxjs/operators';
import { isEqual, isObject, transform } from 'lodash';

import { ComponentService } from '@base/core/services/component.service';
import { DOCUMENT } from '@angular/common';
import { LocalizeRouterService } from 'localize-router';
import { LoggerService } from '@base/core/services/logger.service';
import { Platform } from '@ionic/angular';
import { Router } from '@angular/router';
import { Service } from '@base/core/decorators/service.decorator';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@environment';
import { isPlatformBrowser } from '@angular/common';

const { Device } = Plugins;

@Service()
@Injectable({
  providedIn: 'root'
})
export class Util {
  public static hashtagMap: any = {};
  public static height: number;
  public static scrollbarWidth = 0;
  public static shadowDOMSupported = false;
  public static navigate$ = new Subject<string>();
  public static navigationEnd = new Subject<string>();
  public static publicUsers: any = {};
  public static resize$: Observable<{ width: any; height: number }>;
  public static width: number;

  public isBrowser = false;

  public static addDigitPadding(n: any, width: number, z?: any) {
    z = z || '0';
    n = n + '';
    return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
  }

  private static calculatePopupSize() {
    if (window && window.screen && window.screen.width > 630) {
      return {
        height: 500,
        width: 600
      };
    } else {
      return {
        height: 300,
        width: 450
      };
    }
  }

  public static diffObjects(object, base) {
    return transform(object, (result, value, key) => {
      if (!isEqual(value, base[key])) {
        result[key] = isObject(value) && isObject(base[key]) ? Util.diffObjects(value, base[key]) : value;
      }
    });
  }

  // TODO make better
  public static generateUtmUrl(
    link: string,
    source?: string,
    medium?: string,
    name?: string,
    term?: string,
    content?: string
  ): string {
    const parts = queryString.parseUrl(link);
    let url;
    if (parts.url) {
      url = parts.url;
      const params: any = {};
      if (source) {
        params.utm_source = source;
      }
      if (medium) {
        params.utm_medium = medium;
      }
      if (name) {
        params.utm_campaign = name;
      }
      if (term) {
        params.utm_term = term;
      }
      if (content) {
        params.utm_content = content;
      }
      const stringified = queryString.stringify(params);
      if (stringified) {
        url = url + '?' + stringified;
      }
      return url;
    } else {
      console.error('Failed to parse URL in generateUtmUrl()');
    }
  }

  public static getDaysFromTime(time) {
    if (!time) {
      return;
    }
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((new Date().getTime() - time.toDate().getTime()) / oneDay));
  }

  public static async getDeviceData(): Promise<DeviceInfo> {
    const data = await Device.getInfo();
    return data;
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

  public static getRSSLink(url: string): string {
    return ''; // TODO
  }

  public static getScrollbarWidth(doc: Document) {
    const outer = doc.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    outer.style.msOverflowStyle = 'scrollbar';
    doc.body.appendChild(outer);
    const inner = doc.createElement('div');
    outer.appendChild(inner);
    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode.removeChild(outer);
    return scrollbarWidth;
  }

  public static getUniqueId(): string {
    return new Date().getTime() + '-' + this.addDigitPadding(Math.floor(Math.random() * 100 + 1), 3);
  }

  public static isDesktop(): boolean {
    return !('ontouchstart' in window);
  }

  public static isToday(time: number): boolean {
    const today = new Date();
    const date = new Date(time);
    return (
      today.getDate() === date.getDate() &&
      today.getMonth() === date.getMonth() &&
      today.getFullYear() === date.getFullYear()
    );
  }

  public static isYesterday(time: number): boolean {
    const now = new Date();
    const today = new Date(now.getMonth() + '/' + now.getDate() + '/' + now.getFullYear());
    const dateNow = new Date(time);
    const date = new Date(dateNow.getMonth() + '/' + dateNow.getDate() + '/' + dateNow.getFullYear());
    const timeDiff = date.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff === -1;
  }

  public static isSameYear(time: number): boolean {
    const today = new Date();
    const date = new Date(time);
    return today.getFullYear() === date.getFullYear();
  }

  public static openPopup(url): void {
    const popupSize = this.calculatePopupSize();
    if (window && window.screen && window.screen.width && window.screen.height) {
      const leftPosition = window.screen.width / 2 - (popupSize.width / 2 + 10);
      const topPosition = window.screen.height / 2 - (popupSize.height / 2 + 50);
      window.open(
        url,
        'Window2', // TODO
        'status=no,height=' +
          popupSize.height +
          ',width=' +
          popupSize.width +
          ',resizable=yes,left=' +
          leftPosition +
          ',top=' +
          topPosition +
          ',screenX=' +
          leftPosition +
          ',screenY=' +
          topPosition +
          ',toolbar=no,menubar=no,scrollbars=no,location=no,directories=no'
      );
    } else {
      window.open(
        url,
        'Window2',
        'status=no,height=' +
          popupSize.height +
          ',width=' +
          popupSize.width +
          ',resizable=yes,toolbar=no,menubar=no,scrollbars=no,location=no,directories=no'
      );
    }
  }

  public static async registerDeviceTopics(platformService, callback: any) {
    const platforms = [
      'android',
      'capacitor',
      'cordova',
      'desktop',
      'electron',
      'hybrid',
      'ios',
      'ipad',
      'iphone',
      'mobile',
      'phablet',
      'pwa'
    ];
    const promises = [];
    for (const platform of platforms) {
      if (platformService.is(<any>platform)) {
        promises.push(callback('device-' + platform));
      }
    }
    await Promise.all(promises);
  }

  public static toggleFullScreen() {
    const doc: any = window.document;
    const docEl: any = doc.documentElement;

    const requestFullScreen =
      docEl.requestFullscreen ||
      docEl.mozRequestFullScreen ||
      docEl.webkitRequestFullScreen ||
      docEl.msRequestFullscreen;
    const cancelFullScreen =
      doc.exitFullscreen || doc.mozCancelFullScreen || doc.webkitExitFullscreen || doc.msExitFullscreen;

    if (
      !doc.fullscreenElement &&
      !doc.mozFullScreenElement &&
      !doc.webkitFullscreenElement &&
      !doc.msFullscreenElement
    ) {
      requestFullScreen.call(docEl);
    } else {
      cancelFullScreen.call(doc);
    }
  }

  public static normalizeUrl(url: string): string {
    return url
      .split('/')
      .map(x => encodeURIComponent(decodeURI(x)))
      .join('/');
  }

  constructor(
    private components: ComponentService,
    @Inject(DOCUMENT) private readonly document: Document,
    private localize: LocalizeRouterService,
    private log: LoggerService,
    private platform: Platform,
    @Inject(PLATFORM_ID) private readonly platformId: string,
    private router: Router,
    private translate: TranslateService,
    @Inject('Window') private window: Window,
    private zone: NgZone
  ) {
    this.log.init('Util initialized');
    Util.navigate$.subscribe((route: string) => {
      const translatedPath = this.localize.translateRoute(route);
      this.router.navigate([translatedPath]);
    });
    Util.resize$ = this.platform.resize.pipe(
      throttle(() => interval(100)),
      flatMap(() => of({ width: this.platform.width(), height: this.platform.height() }))
    );
    this.platform.ready().then(() => {
      this.updateWindow();
      this.platform.resize.subscribe(() => {
        this.updateWindow();
      });
    });
    this.acquireScrollbarWidth();
    Util.shadowDOMSupported = !!this.document.head.attachShadow;
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  public acquireScrollbarWidth() {
    this.zone.runOutsideAngular(() => {
      let reps = 0;
      const _i = setInterval(() => {
        reps++;
        const width = Util.getScrollbarWidth(this.document);
        if (width || reps > 10) {
          Util.scrollbarWidth = width;
          clearInterval(_i);
        }
      }, 100);
    });
  }

  public async formErrorMessage(invalid, hasError, inProgress, noUser = false) {
    let message;
    if (inProgress) {
      message = 'Forms.SubmitInProgress';
    } else if (hasError) {
      message = 'Forms.HasError';
    } else if (invalid) {
      message = 'Forms.IsNotValid';
    } else if (noUser) {
      message = 'Forms.MustBeLoggedIn';
    } else {
      message = 'Forms.Unknown';
    }
    await this.components.toast(message);
  }

  public getTranslations(items: string[]) {
    const observables = [];
    for (const item of items) {
      observables.push(this.translate.get(item));
    }
    const observable = forkJoin(observables).pipe(
      map(val => {
        const response = {};
        for (let i = 0; i < items.length; i++) {
          response[items[i]] = val[i];
        }
        return response;
      })
    );
    return observable;
  }

  public goToPage(event: MouseEvent, url: string, windowName: string = '_blank', windowFeatures?: string) {
    if (event) {
      event.preventDefault();
    }
    this.log.debug('Navigating to ' + url);
    if (url.substring(0, environment.origin.length) === environment.origin) {
      const path = url.substring(environment.origin.length);
      this.router.navigateByUrl(path);
    } else if (url.substring(0, 1) === '/') {
      this.router.navigateByUrl(url);
    } else {
      this.window.open(url, windowName, windowFeatures);
    }
  }

  private updateWindow() {
    Util.height = this.platform.height();
    Util.width = this.platform.width();
  }
}
