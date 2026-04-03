import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TrackingCategory, TrackingEvent, TrackingLabel, TrackingScreenView } from '@base/constants';

import { AngularFireAuth } from '@angular/fire/auth';
import { ComponentService } from '@base/core/services/component.service';
import { EmailService } from '@base/core/services/email.service';
import { FormBaseClass } from '@base/core/bases/form.base';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';

@Component({
  selector: 'app-link-email-modal',
  templateUrl: './link-email-modal.component.html',
  styleUrls: ['./link-email-modal.component.scss']
})
export class LinkEmailModalComponent extends FormBaseClass implements OnDestroy, OnInit {
  public linkEmailError: string;
  public linkEmailForm: FormGroup;
  public linkEmailForm$;
  public segment = 'default';
  public submitInProgress = false;

  constructor(
    private afAuth: AngularFireAuth,
    private components: ComponentService,
    private emailService: EmailService,
    private formBuilder: FormBuilder,
    private log: LoggerService,
    private track: TrackingService,
    public translate: TranslateService
  ) {
    super(translate);
    this.linkEmailForm = this.formBuilder.group({
      email: [User.email.address, this.validators.email],
      password: ['', this.validators.password]
    });
  }

  ngOnInit() {
    this.linkEmailForm$ = this.linkEmailForm.valueChanges.subscribe(() =>
      this.onValueChanged(this.linkEmailForm, 'linkEmail')
    );
    this.track.screenView(TrackingScreenView.LinkEmailForm);
  }

  public async close() {
    await this.components.dismissModal();
  }

  public get email() {
    return this.linkEmailForm.get('email');
  }

  public get password() {
    return this.linkEmailForm.get('password');
  }

  public async linkEmail() {
    this.submitInProgress = true;
    try {
      const email = this.email.value.toLowerCase();
      const oldEmail = User.email.address.toLowerCase();
      const updates: any = {};
      if (email !== oldEmail) {
        User.email.address = email;
        const emailUpdate = {
          email: oldEmail,
          newEmail: email,
          mergeFields: Object.assign({}, User.mergeFields)
        };
        updates.email = {
          email,
          emailUpdate
        };
        this.track.event(
          TrackingEvent.UpdatedEmail,
          {
            event_category: TrackingCategory.Settings,
            event_label: email
          },
          true
        );
      }
      updates.password = this.password.value;
      User.provider.email = true;
      this.track.event(
        TrackingEvent.PasswordChanged,
        {
          event_category: TrackingCategory.Settings,
          event_label: User.slug
        },
        true
      );
      this.track.event(
        TrackingEvent.ConnectAccount,
        {
          event_category: TrackingCategory.Settings,
          event_label: TrackingLabel.ConnectAccountEmail
        },
        true
      );
      await this._linkEmail(updates);
    } catch (e) {
      const message = await this.log.handleFirebaseError(e);
      this.linkEmailError = message;
    }
    this.submitInProgress = false;
  }

  @Offline('Offline.LinkEmail', true)
  private async _linkEmail(updates: any) {
    if (updates.email) {
      await this.emailService.update(updates.email.emailUpdate);
      await User.ref.updateEmail(updates.email.email);
    }
    await User.ref.updatePassword(updates.password);
    await Promise.all([
      this.components.toast('SettingsPage.LinkEmailSuccessToast', { email: updates.email.email }),
      this.close()
    ]);
  }

  ngOnDestroy() {
    if (this.linkEmailForm$) {
      this.linkEmailForm$.unsubscribe();
    }
  }
}
