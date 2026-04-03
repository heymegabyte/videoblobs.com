import {
  ActionSheetController,
  AlertController,
  ModalController,
  PopoverController,
  ToastController
} from '@ionic/angular';
import { ActionSheetOptionStyle, Plugins } from '@capacitor/core';
import { BehaviorSubject, of } from 'rxjs';
import { ToastButton, ToastOptions } from '@ionic/core';
import { filter, take, timeout } from 'rxjs/operators';

import { ActionSheetModel } from '@base/core/models/action-sheet.model';
import { AlertData } from '@base/constants';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Service } from '@base/core/decorators/service.decorator';
import { Storage } from '@ionic/storage';
import { TranslateService } from '@ngx-translate/core';

@Service()
@Injectable({
  providedIn: 'root'
})
export class ComponentService {
  public toastTutorials: any = {};
  private currentActionSheet;
  currentModal;
  currentToast = {
    top: null,
    middle: null,
    bottom: null
  };

  constructor(
    private actionSheetCtrl: ActionSheetController,
    private alertCtrl: AlertController,
    private log: LoggerService,
    public modalCtrl: ModalController,
    public popoverCtrl: PopoverController,
    private storage: Storage,
    private toastCtrl: ToastController,
    private translate: TranslateService
  ) {
    this.log.init('ComponentService initialized');
    this.storage.get('ToastTutorials').then(val => {
      this.toastTutorials = val ? val : {};
    });
  }

  public async actionSheet(data: ActionSheetModel) {
    const { Device, Modals } = Plugins;
    const info = await Device.getInfo();
    if (info.platform === 'ios' || info.platform === 'android') {
      // https://capacitor.ionicframework.com/docs/apis/modals
      const response = await Modals.showActions(data.capacitor);
      await data.capacitor.options[response.index].handler();
    } else {
      this.currentActionSheet = await this.actionSheetCtrl.create(data.ionic);
      await this.currentActionSheet.present();
    }
  }

  public async alert(data: AlertData, disableTranslation = false) {
    const { Device, Modals } = Plugins;
    const info = await Device.getInfo();
    let title = data.title;
    let message = data.message;
    if (!disableTranslation) {
      title = await this.translate.get(title, data.titleTranslateParams).toPromise();
      message = await this.translate.get(message, data.messageTranslateParams).toPromise();
    }
    if (info.platform === 'ios' || info.platform === 'android') {
      const options = await Promise.all(
        data.buttons.map(async x => {
          let text = x.text;
          if (!disableTranslation) {
            text = await this.translate.get(text).toPromise();
          }
          const button: any = {
            title: text
          };
          if (x.role === 'cancel') {
            button.style = ActionSheetOptionStyle.Cancel;
          } else if (x.role === 'destructive') {
            button.style = ActionSheetOptionStyle.Destructive;
          }
          return button;
        })
      );
      const alert = await Modals.showActions({
        message,
        options,
        title
      });
      console.log(alert); // TODO figure out how to call the callbacks
    } else {
      const buttons = await Promise.all(
        data.buttons.map(async x => {
          let text = x.text;
          if (!disableTranslation) {
            text = await this.translate.get(text).toPromise();
          }
          const button: any = {
            text,
            handler: x.callback
          };
          if (x.role) {
            button.role = x.role;
            if (x.role === 'cancel') {
              button.cssClass = 'cancel-button';
            } else if (x.role === 'destructive') {
              button.cssClass = 'destructive-button';
            }
          }
          return button;
        })
      );
      const alert = await this.alertCtrl.create({
        buttons,
        message,
        header: title
      });
      await alert.present();
    }
  }

  public async modal(component: any, props?: any) {
    const options: any = {
      component: component
    };
    if (props) {
      options.componentProps = props;
    }
    this.currentModal = await this.modalCtrl.create(options);
    await this.currentModal.present();
  }

  public async dismissActionSheet() {
    await this.currentActionSheet.dismiss();
  }

  public async dismissModal() {
    await this.currentModal.dismiss();
  }

  public async dismissPopover() {
    await this.popoverCtrl.dismiss();
  }

  public async popover(event: MouseEvent, component: any, classes: string = '', props: {} = {}) {
    const popover = await this.popoverCtrl.create({
      component: component,
      event: event,
      cssClass: classes,
      componentProps: props
    });
    return await popover.present();
  }

  public async snackbar(
    buttons: ToastButton[],
    translateKey: string,
    translateArgs?: any,
    headerTranslateKey?: string,
    headerTranslateArgs?: any,
    position: 'top' | 'middle' | 'bottom' = 'bottom',
    duration = 0,
    disableTranslation = false,
    cssClass = 'toast-default',
    showCloseButton = false
  ) {
    let message = translateKey;
    let header = headerTranslateKey;
    if (!disableTranslation) {
      if (typeof translateArgs === 'object') {
        message = await this.translate.get(translateKey, translateArgs).toPromise();
      } else {
        message = await this.translate.get(translateKey).toPromise();
      }
      if (headerTranslateKey) {
        if (typeof translateArgs === 'object') {
          header = await this.translate.get(headerTranslateKey, headerTranslateArgs).toPromise();
        } else {
          header = await this.translate.get(headerTranslateKey).toPromise();
        }
      }
      for (const button of buttons) {
        button.text = await this.translate.get(button.text).toPromise();
      }
    }
    const params: ToastOptions = {
      buttons,
      duration,
      message,
      position,
      cssClass,
      showCloseButton
    };
    if (header) {
      params.header = header;
    }
    const toast = await this.toastCtrl.create(params);
    if (this.currentToast[position]) {
      this.currentToast[position].dismiss();
    }
    this.currentToast[position] = toast;
    await toast.present();
  }

  public async toast(
    translateKey: string,
    translateArgs?: any,
    position: 'top' | 'middle' | 'bottom' = 'middle',
    duration = 6000,
    disableTranslation = false
  ) {
    let message = translateKey;
    if (!disableTranslation) {
      if (typeof translateArgs === 'object') {
        message = await this.translate.get(translateKey, translateArgs).toPromise();
      } else {
        message = await this.translate.get(translateKey).toPromise();
      }
    }
    const { Device, Toast } = Plugins;
    const info = await Device.getInfo();
    if (info.platform === 'ios' || info.platform === 'android') {
      const toastDuration = duration >= 3000 ? 'long' : 'short';
      Toast.show({
        duration: toastDuration,
        text: message
      });
      const onDidDismiss$ = new BehaviorSubject(false);
      of(null)
        .pipe(take(1), timeout(toastDuration === 'long' ? 3000 : 1500))
        .subscribe(() => {
          onDidDismiss$.next(true);
        });
      const toast: any = {
        onDidDismiss: async () => {
          await onDidDismiss$.pipe(filter(x => !!x)).toPromise();
        }
      };
      return toast;
    } else {
      const toast: any = await this.toastCtrl.create({
        duration,
        message,
        position,
        showCloseButton: true
      });
      if (this.currentToast[position]) {
        this.currentToast[position].dismiss();
      }
      this.currentToast[position] = toast;
      toast.present();
      return toast;
    }
  }

  public async toastTutorial(
    translateKey: string,
    translateArgs?: any,
    position?: 'top' | 'middle' | 'bottom',
    duration?: number
  ) {
    const count = this.toastTutorials[translateKey];
    const newCount = count ? count + 1 : 1;
    this.toastTutorials[translateKey] = newCount;
    await this.storage.set('ToastTutorials', this.toastTutorials);
    if (newCount < 4) {
      await this.toast(translateKey, translateArgs, position, duration);
    }
  }
}
