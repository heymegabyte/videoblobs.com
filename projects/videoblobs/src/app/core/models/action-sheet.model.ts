import { ActionSheetOptionStyle } from '@capacitor/core';

interface ActionSheetOption {
  icon: string;
  style?: 'cancel' | 'destructive';
  title: string;
  handler: any;
}

interface CapacitorActionSheetButton {
  title: string;
  style?: ActionSheetOptionStyle.Cancel | ActionSheetOptionStyle.Default | ActionSheetOptionStyle.Destructive;
  handler: any;
}

interface IonicActionSheetButton {
  text: string;
  role?: 'cancel' | 'destructive';
  icon: string;
  handler: any;
}

export class ActionSheetModel {
  classes = 'default-action-sheet';
  title: string;
  message: string;
  options: ActionSheetOption[];

  get ionic() {
    const buttons = [];
    for (const option of this.options) {
      const val: IonicActionSheetButton = {
        icon: option.icon,
        text: option.title,
        handler: option.handler
      };
      if (option.style) {
        val.role = option.style;
      }
      buttons.push(val);
    }
    const actionSheetOptions: any = {
      buttons,
      header: this.title,
      subHeader: this.message
    };
    if (this.classes) {
      actionSheetOptions.cssClass = this.classes;
    }
    return actionSheetOptions;
  }

  get capacitor() {
    const options = [];
    for (const option of this.options) {
      const val: CapacitorActionSheetButton = {
        title: option.title,
        handler: option.handler
      };
      if (option.style === 'cancel') {
        val.style = ActionSheetOptionStyle.Cancel;
      } else if (option.style === 'destructive') {
        val.style = ActionSheetOptionStyle.Destructive;
      }
      options.push(val);
    }
    return {
      title: this.title,
      message: this.message,
      options: options
    };
  }
}
