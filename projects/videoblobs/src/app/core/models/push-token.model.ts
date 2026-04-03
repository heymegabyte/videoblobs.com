import { DeviceInfo } from '@capacitor/core';

import { IPInfo } from '@base/constants';
import { User } from '@base/core/user.static';

export class PushToken {
  public date = new Date();
  public device: DeviceInfo;
  public ipinfo: IPInfo;
  public language: string;
  public token: string;
  public uid: string;

  constructor(token: string, language: string, device: DeviceInfo, ipinfo: IPInfo) {
    this.token = token;
    this.language = language;
    this.device = device;
    this.ipinfo = ipinfo;
    this.uid = User.uid ? User.uid : 'Unavailable';
  }

  public get data() {
    return {
      date: this.date,
      device: {
        appVersion: this.device.appVersion,
        manufacturer: this.device.manufacturer,
        model: this.device.model,
        osVersion: this.device.osVersion,
        platform: this.device.platform,
        uuid: this.device.uuid,
        virtual: this.device.isVirtual
      },
      language: this.language,
      location: {
        city: this.ipinfo.city ? this.ipinfo.city : '',
        country: this.ipinfo.country ? this.ipinfo.country : '',
        hostname: this.ipinfo.hostname ? this.ipinfo.hostname : '',
        ip: this.ipinfo.ip ? this.ipinfo.ip : '',
        loc: this.ipinfo.loc ? this.ipinfo.loc : '',
        org: this.ipinfo.org ? this.ipinfo.org : '',
        postal: this.ipinfo.postal ? this.ipinfo.postal : '',
        region: this.ipinfo.region ? this.ipinfo.region : ''
      },
      uid: this.uid,
      token: this.token
    };
  }
}
