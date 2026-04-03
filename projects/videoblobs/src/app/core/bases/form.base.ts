import { Validators, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { ValidatorService } from '@base/core/services/validator.service';

export class FormBaseClass {
  public formErrors = {
    email: '',
    feedback: '',
    firstname: '',
    password: '',
    username: ''
  };
  public validators = {
    email: Validators.compose([Validators.required, ValidatorService.email()]),
    feedback: Validators.compose([Validators.required, Validators.minLength(14), Validators.maxLength(1000)]),
    firstname: Validators.compose([
      Validators.required,
      Validators.pattern(/^[a-zA-Z ]*$/),
      Validators.minLength(2),
      Validators.maxLength(40)
    ]),
    password: Validators.compose([Validators.required, Validators.minLength(8), Validators.maxLength(50)]),
    username: Validators.compose([
      Validators.required,
      Validators.pattern(/^[a-zA-Z0-9]*$/),
      Validators.minLength(4),
      Validators.maxLength(40)
    ])
  };

  constructor(public translate: TranslateService) {}

  public async onValueChanged(form, error) {
    this[error + 'Error'] = null;
    for (const field of Object.keys(this.formErrors)) {
      this.formErrors[field] = '';
      const control = form.get(field);
      if (error === 'info') {
        if (control && control.errors && !control.valid && control.value !== 'undefined') {
          for (const key of Object.keys(control.errors)) {
            const response = await this.translate.get('ValidationMessages.' + field + '.' + key).toPromise();
            this.formErrors[field] += response + ' ';
          }
        }
      } else {
        if (control && control.errors && control.dirty && !control.valid && control.value !== 'undefined') {
          for (const key of Object.keys(control.errors)) {
            const response = await this.translate.get('ValidationMessages.' + field + '.' + key).toPromise();
            this.formErrors[field] += response + ' ';
          }
        }
      }
    }
  }
}
