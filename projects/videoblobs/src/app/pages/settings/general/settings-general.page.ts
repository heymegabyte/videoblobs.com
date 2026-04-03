import { AppStatusCode, LoginProvider, TrackingCategory, TrackingEvent } from '@base/constants';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

import { AuthService } from '@base/core/services/auth.service';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { Config } from '@base/core/services/config.service';
import { Debounce } from '@base/core/decorators/debounce.decorator';
import { EmailService } from '@base/core/services/email.service';
import { FollowersModalComponent } from '@base/shared/modals/followers-modal/followers-modal.component';
import { FollowingModalComponent } from '@base/shared/modals/following-modal/following-modal.component';
import { LinkEmailModalComponent } from '@base/shared/modals/link-email-modal/link-email-modal.component';
import { LoggerService } from '@base/core/services/logger.service';
import { SettingsTabsPage } from '@base/pages/settings/settings-tabs/settings-tabs.page';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { UserService } from '@base/core/services/user.service';
import { ValidatorService } from '@base/core/services/validator.service';
import { debounceTime } from 'rxjs/operators';
import { environment } from '@environment';

@AutoUnsubscribe()
@Component({
  selector: 'app-settings-general',
  templateUrl: 'settings-general.page.html',
  styleUrls: ['settings-general.page.scss']
})
@TrackPage('Settings - General')
export class SettingsGeneralPage extends SettingsTabsPage implements OnDestroy, OnInit {
  public baseUrl = environment.origin;
  public connectAccountError: string;
  public disconnectAccountError: string;
  public formErrors: any = {
    email: '',
    firstname: '',
    username: ''
  };
  public infoError: string;
  public infoForm: FormGroup;
  public infoForm$;
  public lastLoadedInfo = {
    email: '',
    firstname: '',
    username: ''
  };
  public loginProviders = Config.loginProviders;
  public submitInProgress = false;
  public user = User;
  public userLoaded$;

  constructor(
    public authService: AuthService,
    private components: ComponentService,
    private email: EmailService,
    private formBuilder: FormBuilder,
    private log: LoggerService,
    private track: TrackingService,
    public translate: TranslateService,
    private validator: ValidatorService
  ) {
    super(translate);
    this.infoForm = this.formBuilder.group({
      email: [User.email.address, this.validators.email],
      username: [User.username, this.validators.username, ValidatorService.createUsernameValidator(this.validator)],
      firstname: [User.displayName, this.validators.firstname]
    });
    this.lastLoadedInfo.email = User.email.address;
    this.lastLoadedInfo.username = User.username;
    this.lastLoadedInfo.firstname = User.displayName;
    this.userLoaded$ = UserService.userLoaded.subscribe(loaded => {
      if (loaded) {
        if (this.lastLoadedInfo.email !== User.email.address) {
          this.infoForm.patchValue({
            email: User.email.address
          });
          this.lastLoadedInfo.email = User.email.address;
        }
        if (this.lastLoadedInfo.username !== User.username) {
          this.infoForm.patchValue({
            username: User.username
          });
          this.lastLoadedInfo.username = User.username;
        }
        if (this.lastLoadedInfo.firstname !== User.displayName) {
          this.infoForm.patchValue({
            firstname: User.displayName
          });
          this.lastLoadedInfo.firstname = User.displayName;
        }
      }
    });
  }

  ngOnInit() {
    this.infoForm$ = this.infoForm.valueChanges
      .pipe(debounceTime(50))
      .subscribe(() => this.onValueChanged(this.infoForm, 'info'));
  }

  public get accountAge() {
    const now = new Date().getTime();
    const created = new Date(User.creationTime).getTime();
    const days = Math.floor((now - created) / (1000 * 60 * 60 * 24));
    if (days === 0) {
      return 'New';
    } else if (days === 1) {
      return '1 Day';
    } else {
      return days + ' Days';
    }
  }

  public async connectAccount(type: LoginProvider) {
    if (type === 'Email') {
      await this.components.modal(LinkEmailModalComponent);
    } else {
      this.connectAccountError = null;
      const message = await this.authService.connectAccount(type);
      if (message) {
        this.connectAccountError = message;
      } else {
        this.track.event(
          TrackingEvent.ConnectAccount,
          {
            event_category: TrackingCategory.Settings,
            event_label: type
          },
          true
        );
      }
    }
  }

  public get emailSubscribed() {
    return !User.email.subscribed;
  }

  public set emailSubscribed(value: boolean) {
    User.email.subscribed = !value;
  }

  public get infoEmail() {
    return this.infoForm.get('email');
  }

  public get infoUsername() {
    return this.infoForm.get('username');
  }

  public get infoFirstname() {
    return this.infoForm.get('firstname');
  }

  public get shouldShowConnectMoreAccounts() {
    const providers = Object.keys(this.loginProviders);
    const vals = providers.map(x => this.loginProviders[x] && !User.provider[x]).filter(x => !!x);
    return !!vals.length;
  }

  public get sliderDisabled() {
    const providers = Object.keys(this.loginProviders);
    const keys = Object.keys(User.provider).filter(
      x => !!User.provider[x] && providers.includes(x) && this.loginProviders[x]
    );
    return keys.length < 2;
  }

  public get starredItemsCount() {
    return Object.values(User.preferences).filter(Boolean).length;
  }

  @Debounce(1400)
  public async emailOptOut(event) {
    this.log.debug('Email opt-out');
    User.email.subscribed = !event.detail.checked;
    const postData = {
      email: User.email.address,
      mergeFields: Object.assign({}, User.mergeFields)
    };
    await this.email.toggleSubscribe(!event.detail.checked, postData);
    if (!event.detail.checked) {
      this.track.event(
        TrackingEvent.EmailSubscribe,
        {
          event_category: TrackingCategory.Settings,
          event_label: postData.email
        },
        true
      );
    } else {
      this.track.event(
        TrackingEvent.EmailUnsubscribe,
        {
          event_category: TrackingCategory.Settings,
          event_label: postData.email
        },
        true
      );
    }
  }

  public emailPreference(event: any, group: 'following' | 'preferences' | 'trending') {
    User.email[group] = !!event.detail.checked;
  }

  public async openFollowersModal() {
    await this.components.modal(FollowingModalComponent);
  }

  public async openFollowingModal() {
    await this.components.modal(FollowersModalComponent);
  }

  public get publicHistory() {
    return !!User.features.publicHistory;
  }

  public set publicHistory(val) {
    User.features.publicHistory = val;
  }

  public async publicHistoryChange(event) {
    if (event.detail.checked) {
      this.track.event(
        TrackingEvent.EnabledPublicHistory,
        {
          event_category: TrackingCategory.Settings,
          event_label: User.slug
        },
        true
      );
    } else {
      this.track.event(
        TrackingEvent.DisabledPublicHistory,
        {
          event_category: TrackingCategory.Settings,
          event_label: User.slug
        },
        true
      );
    }
  }

  public async unlinkAccount(type: LoginProvider) {
    this.disconnectAccountError = null;
    const message = await this.authService.disconnectAccount(type);
    if (message) {
      this.disconnectAccountError = message;
    } else {
      this.track.event(
        TrackingEvent.DisconnectAccount,
        {
          event_category: TrackingCategory.Settings,
          event_label: type
        },
        true
      );
    }
  }

  public async updateInfo() {
    this.submitInProgress = true;
    try {
      const email = this.infoForm.value.email.toLowerCase();
      const oldEmail = User.email.address.toLowerCase();
      const username = this.infoForm.value.username;
      const firstname = this.infoForm.value.firstname;
      const promises = [];
      const updateEmail = email !== User.email.address.toLowerCase();
      const updateUsername = username !== User.username;
      const updateFirstname = firstname !== User.displayName;
      if (updateEmail) {
        const updates = {
          email: oldEmail,
          newEmail: email,
          mergeFields: Object.assign({}, User.mergeFields)
        };
        const updateStatus: AppStatusCode = await this.email.update(updates);
        if (updateStatus === AppStatusCode.Success) {
          await User.ref.updateEmail(email);
          User.email.address = email;
          this.lastLoadedInfo.email = email;
          this.track.event(
            TrackingEvent.UpdatedEmail,
            {
              event_category: TrackingCategory.Settings,
              event_label: email
            },
            true
          );
        } else {
          // TODO UI notification
          this.log.error('Failed to update e-mail MailChimp e-mail:', updates);
        }
      }
      if (updateUsername) {
        User.username = username;
        this.lastLoadedInfo.username = username;
        this.track.event(
          TrackingEvent.UpdatedUsername,
          {
            event_category: TrackingCategory.Settings,
            event_label: username
          },
          true
        );
      }
      if (updateFirstname) {
        await User.ref.updateProfile({
          displayName: firstname
        });
        User.displayName = firstname;
        this.lastLoadedInfo.firstname = firstname;
        this.track.event(
          TrackingEvent.UpdatedFirstName,
          {
            event_category: TrackingCategory.Settings,
            event_label: firstname
          },
          true
        );
      }
      await Promise.all(promises);
      await this.components.toast('SettingsPage.SuccessfullyUpdatedInfo');
    } catch (e) {
      this.log.error('Unable to set account information', e);
      const error = await this.log.handleFirebaseError(e);
      this.infoError = error;
    }
    this.submitInProgress = false;
  }

  ngOnDestroy() {}
}
