import { AfterViewInit, Component, Input, NgZone, OnInit, ViewChild } from '@angular/core';
import { DebounceTimes, StorageReference, TrackingCategory, TrackingEvent } from '@base/constants';

import { AngularFireStorage } from '@angular/fire/storage';
import { ComponentService } from '@base/core/services/component.service';
import Croppie from 'croppie';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Storage } from '@ionic/storage';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';

@Component({
  selector: 'app-crop-image-modal',
  templateUrl: './crop-image-modal.component.html',
  styleUrls: ['./crop-image-modal.component.scss']
})
export class CropImageModalComponent implements AfterViewInit, OnInit {
  @Input() fileName: string;
  @Input() image: any;
  @ViewChild('croppieEl', { static: true }) croppieEl;
  @ViewChild('container', { static: true }) container;
  public segment = 'default';
  public uploadError: string;
  public uploadStatus = 'CropImage.UploadAndSaveCustomAvatar';
  public user = User;
  private croppie;

  constructor(
    private afStorage: AngularFireStorage,
    private components: ComponentService,
    private logger: LoggerService,
    private storage: Storage,
    private track: TrackingService,
    private translate: TranslateService,
    private zone: NgZone
  ) {}

  ngOnInit() {}

  ngAfterViewInit() {
    this.initCroppie();
  }

  public async close() {
    await this.components.dismissModal();
  }

  public async uploadImage() {
    try {
      if (!User.uid) {
        const notLoggedInMessage = await this.translate.get('CropImage.NotLoggedIn').toPromise();
        this.uploadError = notLoggedInMessage;
        return;
      }
      this.uploadStatus = 'CropImage.UploadingAvatar';
      const result = await this.croppieResult();
      await this.storage.set(StorageReference.AvatarUpdate(User.uid), result);
      await this._uploadImage();
      this.uploadStatus = 'CropImage.UploadAndSaveCustomAvatar';
      this.track.event(
        TrackingEvent.AvatarChange,
        {
          event_category: TrackingCategory.Settings,
          event_label: User.slug
        },
        true
      );
      await this.components.dismissModal();
    } catch (e) {
      const message = await this.logger.handleFirebaseError(e);
      this.uploadError = message;
    }
  }

  @Offline('Offline.UpdateAvatar', true)
  private async _uploadImage() {
    const result = await this.storage.get(StorageReference.AvatarUpdate(User.uid));
    if (result) {
      const fileRef = this.afStorage.ref(User.uid + '.png');
      await fileRef.put(result);
      const url = await fileRef.getDownloadURL().toPromise();
      await User.ref.updateProfile({
        photoURL: url
      });
      User.photoURL = url;
      this.components.toast('CropImage.SuccessToast');
    }
  }

  private croppieResult() {
    return new Promise(resolve => {
      this.zone.runOutsideAngular(async () => {
        const result = await this.croppie.result({
          type: 'blob',
          size: { height: 200, width: 200 },
          format: 'png'
        });
        resolve(result);
      });
    });
  }

  @Debounce(24)
  private initCroppie() {
    if (this.croppieEl.nativeElement.offsetWidth) {
      this.zone.runOutsideAngular(() => {
        this.croppie = new Croppie(this.croppieEl.nativeElement, {
          boundry: {
            width: this.croppieEl.nativeElement.offsetWidth,
            height: 300
          },
          url: this.image.src,
          viewport: {
            height: 200,
            type: 'circle',
            width: 200
          },
          zoom: 1
        });
      });
    } else {
      this.initCroppie();
    }
  }
}
