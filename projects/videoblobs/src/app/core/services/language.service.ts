import 'moment/locale/ar';
import 'moment/locale/de';
import 'moment/locale/es';
import 'moment/locale/fr';
import 'moment/locale/it';
import 'moment/locale/ja';
import 'moment/locale/pt';
import 'moment/locale/ru';
import 'moment/locale/zh-cn';

import * as moment from 'moment';

import { AlertData, Languages } from '@base/constants';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';
import { Location, registerLocaleData } from '@angular/common';

import { ActionSheetModel } from '@base/core/models/action-sheet.model';
import { ComponentService } from '@base/core/services/component.service';
import { Injectable } from '@angular/core';
import { LocalizeRouterService } from 'localize-router';
import { LoggerService } from '@base/core/services/logger.service';
import { Plugins } from '@capacitor/core';
import { Service } from '@base/core/decorators/service.decorator';
import { Storage } from '@ionic/storage';
import { Subject } from 'rxjs';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import ar from '@angular/common/locales/ar';
import de from '@angular/common/locales/de';
import { environment } from '@environment';
import es from '@angular/common/locales/es';
import fr from '@angular/common/locales/fr';
import it from '@angular/common/locales/it';
import ja from '@angular/common/locales/ja';
import pt from '@angular/common/locales/pt';
import ru from '@angular/common/locales/ru';
import zh from '@angular/common/locales/zh';

const { Device } = Plugins;

@Service()
@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  public static OK = 'Okay';
  public static unknownUser = 'Unknown User';

  public savedLanguage;
  private changeLanguage: Subject<string> = new Subject();
  public deviceLanguage: string;
  public urlLanguage: string;
  public userLanguage: string;

  constructor(
    private components: ComponentService,
    private localize: LocalizeRouterService,
    private location: Location,
    private log: LoggerService,
    private storage: Storage,
    private translate: TranslateService
  ) {
    this.log.init('LanguageService initialized');
    // TODO conditionally load based on if language is used
    registerLocaleData(ar, 'ar');
    registerLocaleData(de, 'de');
    registerLocaleData(es, 'es');
    registerLocaleData(fr, 'fr');
    registerLocaleData(it, 'it');
    registerLocaleData(ja, 'ja');
    registerLocaleData(pt, 'pt');
    registerLocaleData(ru, 'ru');
    registerLocaleData(zh, 'zh');
    this.translate.setDefaultLang(environment.languages.default);
    this.init();
    this.translate.onLangChange.subscribe(async (event: LangChangeEvent) => {
      await this.onLangChange(event.lang);
    });
    this.changeLanguage.subscribe(async language => {
      await this.setLanguage(language);
    });
  }

  private async init() {
    const split = this.location.path().split('/');
    let noLanguageURLParam;
    if (split.length > 1) {
      noLanguageURLParam = split[1].length === 2;
    }
    this.urlLanguage = noLanguageURLParam ? split[1] : environment.languages.default;
    this.translate.use(this.urlLanguage);
    this.onLangChange(this.urlLanguage);
    try {
      const deviceLanguage = await Device.getLanguageCode();
      this.deviceLanguage = deviceLanguage.value.substring(0, 2);
    } catch (e) {
      this.log.error('Error acquiring preferred language', e);
    }
    this.savedLanguage = await this.storage.get('SavedLanguage');
    this.log.info('URL language:', this.urlLanguage);
    this.log.info('Browser language:', this.deviceLanguage);
    this.log.info('Saved language:', this.savedLanguage);
    if (this.urlLanguage !== this.deviceLanguage || this.urlLanguage !== this.savedLanguage) {
      await this.preferredLanguagePrompt();
    }
    this.loadStaticTranslations();
  }

  public setLanguage(language: string) {
    this.storage.set('SavedLanguage', language).then(() => {
      this.savedLanguage = language;
      this.translate.use(language);
      this.localize.changeLanguage(language);
    });
  }

  public async openActionSheet() {
    const actionSheetModel = new ActionSheetModel();
    actionSheetModel.title = await this.translate.get('LanguageService.ActionSheetTitle').toPromise();
    actionSheetModel.message = await this.translate.get('LanguageService.ActionSheetMessage').toPromise();
    actionSheetModel.options = [];
    for (const lang of environment.languages.supported) {
      const options = Languages[lang];
      actionSheetModel.options.push({
        icon: options.icon,
        title: options.nativeTitle,
        handler: () => {
          this.setLanguage(lang);
        }
      });
    }
    actionSheetModel.options.push({
      icon: 'close',
      title: await this.translate.get('UserTabs.ActionSheetCancel').toPromise(),
      style: 'cancel',
      handler: () => {}
    });
    await this.components.actionSheet(actionSheetModel);
  }

  public setUserPreferredLanguage(language: string) {
    this.userLanguage = language;
  }

  private loadStaticTranslations() {
    this.translate.get('UnknownUser').subscribe(data => {
      LanguageService.unknownUser = data;
    });
    this.translate.get('Okay').subscribe(data => {
      LanguageService.OK = data;
    });
  }

  private async onLangChange(language: string) {
    moment.locale(language);
  }

  @Timeout(500)
  private async preferredLanguagePrompt() {
    const title = await this.translate.get('LanguageService.PreferredLanguage').toPromise();
    if (this.urlLanguage !== this.deviceLanguage && Languages[this.deviceLanguage]) {
      const language = Languages[this.deviceLanguage].nativeTitle;
      const useDeviceLanguage = await this.translate.get('LanguageService.Use', { language }).toPromise();
      const useUrlLanguage = await this.translate
        .get('LanguageService.Use', {
          language: Languages[this.urlLanguage].nativeTitle
        })
        .toPromise();
      const buttons = [
        {
          callback: () => {
            this.setLanguage(this.deviceLanguage);
          },
          text: useDeviceLanguage
        },
        {
          callback: () => {
            this.setLanguage(this.urlLanguage);
          },
          text: useUrlLanguage
        }
      ];
      const message = await this.translate
        .get('LanguageService.DeviceLanguage', {
          language,
          app: environment.app.name,
          urlLanguage: Languages[this.urlLanguage].nativeTitle
        })
        .toPromise();
      const alertData: AlertData = {
        buttons,
        message,
        title
      };
      await this.components.alert(alertData);
    } else if (this.urlLanguage !== this.savedLanguage && Languages[this.savedLanguage]) {
      const language = Languages[this.savedLanguage].nativeTitle;
      const useSavedLanguage = await this.translate.get('LanguageService.Use', { language }).toPromise();
      const useUrlLanguage = await this.translate
        .get('LanguageService.Use', {
          language: Languages[this.urlLanguage].nativeTitle
        })
        .toPromise();
      const buttons = [
        {
          callback: () => {
            this.setLanguage(this.savedLanguage);
          },
          text: useSavedLanguage
        },
        {
          callback: () => {
            this.setLanguage(this.urlLanguage);
          },
          text: useUrlLanguage
        }
      ];
      const message = await this.translate
        .get('LanguageService.SavedLanguage', {
          language,
          app: environment.app.name,
          urlLanguage: Languages[this.urlLanguage].nativeTitle
        })
        .toPromise();
      const alertData: AlertData = {
        buttons,
        message,
        title
      };
      await this.components.alert(alertData);
    }
  }
}
