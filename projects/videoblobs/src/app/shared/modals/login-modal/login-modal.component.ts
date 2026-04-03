import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

import { AuthService } from '@base/core/services/auth.service';
import { AutoUnsubscribe } from 'ngx-auto-unsubscribe';
import { ComponentService } from '@base/core/services/component.service';
import { Config } from '@base/core/services/config.service';
import { FormBaseClass } from '@base/core/bases/form.base';
import { LoginProvider } from '@base/constants';
import { NavParams } from '@ionic/angular';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { Util } from '@base/core/services/util.service';
import { ValidatorService } from '@base/core/services/validator.service';
import { Offline } from '@base/core/decorators/offline.decorator';

// TODO add Signup event for social login
@AutoUnsubscribe()
@Component({
  selector: 'app-login-modal',
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.scss']
})
export class LoginModalComponent extends FormBaseClass implements OnDestroy, OnInit {
  public auth$;
  public formErrors: any = {
    email: '',
    firstname: '',
    password: '',
    username: ''
  };
  public loginError;
  public loginForm: FormGroup;
  public loginForm$;
  public loginProviders = Config.loginProviders;
  public oobCode: string;
  public passwordResetEmail: string;
  public registerError;
  public registerForm: FormGroup;
  public registerForm$;
  public resetError;
  public resetForm: FormGroup;
  public resetForm$;
  public resetPasswordConfirmError;
  public resetPasswordConfirmForm: FormGroup;
  public resetPasswordConfirmForm$;
  public segment = 'login';
  public submitInProgress = false;
  private formErrorsBackup = {};
  private formErrorsInitial = {};
  private prevSegment = 'login';
  private segmentMap = {
    login: 'Login Modal',
    'password-reset': 'Password Reset Modal',
    'reset-password-confirm': 'Password Confirmation Modal',
    signup: 'Sign Up Modal'
  };

  constructor(
    public authService: AuthService,
    private components: ComponentService,
    private formBuilder: FormBuilder,
    private navParams: NavParams,
    private track: TrackingService,
    public translate: TranslateService,
    private validator: ValidatorService,
    private utils: Util
  ) {
    super(translate);
    if (this.navParams.data && this.navParams.data.oobCode) {
      this.oobCode = this.navParams.data.oobCode;
      this.passwordResetEmail = this.navParams.data.passwordResetEmail;
      this.segment = 'reset-password-confirm';
      this.prevSegment = 'reset-password-confirm';
    }
    this.formErrorsInitial = Object.assign({}, this.formErrors);
    this.loginForm = this.formBuilder.group({
      email: ['', this.validators.email],
      password: ['', this.validators.password]
    });
    this.registerForm = this.formBuilder.group({
      email: ['', this.validators.email, ValidatorService.createEmailValidator(this.validator)],
      username: ['', this.validators.username, ValidatorService.createUsernameValidator(this.validator)],
      firstname: ['', this.validators.firstname],
      password: ['', this.validators.password]
    });
    this.resetForm = this.formBuilder.group({
      email: ['', this.validators.email]
    });
    this.resetPasswordConfirmForm = this.formBuilder.group({
      email: [this.passwordResetEmail],
      password: ['', this.validators.password]
    });
    this.track.screenView(this.segmentMap[this.segment]);
    this.auth$ = this.authService.afAuth.authState.subscribe(user => {
      if (user) {
        this.close();
      }
    });
  }

  public get loginEmail() {
    return this.loginForm.get('email');
  }

  public get loginPassword() {
    return this.loginForm.get('password');
  }

  public get registerEmail() {
    return this.registerForm.get('email') as FormControl;
  }

  public get registerUsername() {
    return this.registerForm.get('username');
  }

  public get registerFirstname() {
    return this.registerForm.get('firstname');
  }

  public get registerPassword() {
    return this.registerForm.get('password');
  }

  public get resetEmail() {
    return this.resetForm.get('email');
  }

  public get resetPasswordConfirmPassword() {
    return this.resetPasswordConfirmForm.get('password');
  }

  ngOnInit() {
    this.loginForm$ = this.loginForm.valueChanges.subscribe(() => this.onValueChanged(this.loginForm, 'login'));
    this.registerForm$ = this.registerForm.valueChanges.subscribe(() =>
      this.onValueChanged(this.registerForm, 'register')
    );
    this.resetForm$ = this.resetForm.valueChanges.subscribe(() => this.onValueChanged(this.resetForm, 'reset'));
    this.resetPasswordConfirmForm$ = this.resetPasswordConfirmForm.valueChanges.subscribe(() =>
      this.onValueChanged(this.resetPasswordConfirmForm, 'resetPasswordConfirm')
    );
  }

  @Timeout(667)
  public async close() {
    await this.components.dismissModal();
  }

  public async emailLogin() {
    if (!this.loginForm.valid || this.loginError || this.submitInProgress) {
      await this.utils.formErrorMessage(!this.loginForm.valid, this.loginError, this.submitInProgress);
    } else {
      this.submitInProgress = true;
      const message = await this.authService.emailLogin(this.loginEmail.value, this.loginPassword.value);
      if (message) {
        this.loginError = message;
      }
      this.submitInProgress = false;
    }
  }

  public async emailRegister() {
    if (!this.registerForm.valid || this.registerError || this.submitInProgress) {
      await this.utils.formErrorMessage(!this.registerForm.valid, this.registerError, this.submitInProgress);
    } else {
      this.submitInProgress = true;
      const message = await this.authService.emailRegister(
        this.registerEmail.value,
        this.registerPassword.value,
        this.registerFirstname.value,
        this.registerUsername.value
      );
      if (message) {
        this.registerError = message;
      }
      this.submitInProgress = false;
    }
  }

  public async socialLogin(type) {
    const message = await this.authService.login(type);
    if (message) {
      this.loginError = message;
    }
  }

  public async resetPassword() {
    if (!this.resetForm.valid || this.resetError || this.submitInProgress) {
      await this.utils.formErrorMessage(!this.resetForm.valid, this.resetError, this.submitInProgress);
    } else {
      this.submitInProgress = true;
      const message = await this.authService.sendPasswordResetEmail(this.resetEmail.value);
      if (message) {
        this.resetError = message;
      } else {
        await this.components.dismissModal();
      }
      this.submitInProgress = false;
    }
  }

  public segmentChanged() {
    this.formErrorsBackup[this.prevSegment] = Object.assign({}, this.formErrors);
    if (this.formErrorsBackup[this.segment]) {
      this.formErrors = this.formErrorsBackup[this.segment];
    } else {
      this.formErrors = Object.assign({}, this.formErrorsInitial);
    }
    this.prevSegment = this.segment;
    this.track.screenView(this.segmentMap[this.segment]);
  }

  public async updatePassword() {
    if (!this.resetPasswordConfirmForm.valid || this.resetPasswordConfirmError || this.submitInProgress) {
      await this.utils.formErrorMessage(
        !this.resetPasswordConfirmForm.valid,
        this.resetPasswordConfirmError,
        this.submitInProgress
      );
    } else {
      this.submitInProgress = true;
      const password = this.resetPasswordConfirmPassword.value;
      const message = await this.authService.updatePassword(this.oobCode, password);
      if (message) {
        this.resetPasswordConfirmError = message;
      } else {
        if (this.passwordResetEmail) {
          const loginMessage = await this.authService.emailLogin(this.passwordResetEmail, password);
          if (loginMessage) {
            this.resetPasswordConfirmError = loginMessage;
          }
        } else {
          const emailUnavailableMessage = await this.translate.get('LoginMessages.EmailUnavailable').toPromise();
          this.resetPasswordConfirmError = emailUnavailableMessage;
        }
      }
      this.submitInProgress = false;
    }
  }

  ngOnDestroy() {}
}
