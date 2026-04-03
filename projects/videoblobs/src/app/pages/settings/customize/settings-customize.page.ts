import { Component, DoCheck, Inject, ViewChild } from '@angular/core';

import { AuthService } from '@base/core/services/auth.service';
import { CategoryMap } from '@base/constants';
import { ComponentService } from '@base/core/services/component.service';
import { CropImageModalComponent } from '@base/shared/modals/crop-image-modal/crop-image-modal.component';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { SettingsTabsPage } from '@base/pages/settings/settings-tabs/settings-tabs.page';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { UserService } from '@base/core/services/user.service';

@Component({
  selector: 'app-settings-customize',
  templateUrl: 'settings-customize.page.html',
  styleUrls: ['settings-customize.page.scss']
})
@TrackPage('Settings - Customize')
export class SettingsCustomizePage extends SettingsTabsPage implements DoCheck {
  @ViewChild('fileInput', { static: false }) fileInput;
  public fileSelectError;
  public preferences = {};
  public topics = [];
  public user = User;

  constructor(
    public authService: AuthService,
    private components: ComponentService,
    public translate: TranslateService,
    private userService: UserService,
    @Inject('Window') private window: Window
  ) {
    super(translate);
    this.topics = Object.entries(CategoryMap).map(([key, entry]) => {
      return {
        tag: key,
        title: entry
      };
    });
  }

  ngDoCheck() {
    this.preferences = Object.assign({}, User.preferences);
  }

  public async fileSelected(event) {
    //this.fileInput.nativeElement.value = null;
    const file: File = event.target.files[0];
    if (!file) {
      return;
    }
    const fileNameSplit = file.name.split('.');
    const extension = fileNameSplit[fileNameSplit.length - 1];
    if (extension !== 'jpg' && extension !== 'jpeg' && extension !== 'png') {
      const uploadWrongExtensionMessage = await this.translate.get('SettingsPage.UploadWrongExtension').toPromise();
      this.fileSelectError = uploadWrongExtensionMessage;
      this.fileInput.nativeElement.value = null;
      return;
    }
    const URL = this.window['URL'];
    const image = new Image();
    image.onload = async (imageEvent: any) => {
      const height = imageEvent.path[0].height;
      const width = imageEvent.path[0].width;
      if (height < 200 || width < 200) {
        const uploadTooSmallMessage = await this.translate.get('SettingsPage.UploadTooSmall').toPromise();
        this.fileSelectError = uploadTooSmallMessage;
        this.fileInput.nativeElement.value = null;
        return;
      }
      const reader: FileReader = new FileReader();
      reader.onloadend = async (readerEvent: any) => {
        const imagePayload = new Image();
        imagePayload.src = readerEvent.target.result;
        if (
          readerEvent.target.result.substring(0, 'data:image/jpeg;base64'.length) !== 'data:image/jpeg;base64' &&
          readerEvent.target.result.substring(0, 'data:image/png;base64'.length) !== 'data:image/png;base64'
        ) {
          const uploadInvalidMessage = await this.translate.get('SettingsPage.UploadInvalid').toPromise();
          this.fileSelectError = uploadInvalidMessage;
          this.fileInput.nativeElement.value = null;
          return;
        } else {
          this.fileInput.nativeElement.value = null;
          await this.components.modal(CropImageModalComponent, {
            fileName: file.name,
            image: imagePayload
          });
        }
      };
      reader.readAsDataURL(file);
    };
    image.src = URL.createObjectURL(file);
  }

  @Debounce()
  public async preferenceChange(tag: string, title: string) {
    this.userService.togglePreference(tag, title);
  }

  public trackByIndex(i) {
    return i;
  }
}
