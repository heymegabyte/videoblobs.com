import * as EmailValidator from 'email-validator';
import * as md5 from 'md5';

import { AbstractControl, ValidatorFn } from '@angular/forms';

import { AngularFirestore } from '@angular/fire/firestore';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { Service } from '@base/core/decorators/service.decorator';
import { take } from 'rxjs/operators';

@Service()
@Injectable({
  providedIn: 'root'
})
export class ValidatorService {
  static createEmailValidator(validator: ValidatorService) {
    return async (control: AbstractControl) => {
      const email = md5(control.value.toLowerCase());
      return (await validator.isEmailTaken(email)) ? { emailTaken: true } : null;
    };
  }

  static createUsernameValidator(validator: ValidatorService) {
    return async (control: AbstractControl) => {
      return (await validator.isUsernameTaken(control.value.toLowerCase())) ? { usernameTaken: true } : null;
    };
  }

  static email(): ValidatorFn {
    return (control: AbstractControl) => {
      const emailValid = EmailValidator.validate(control.value);
      return !emailValid ? { email: { value: control.value } } : null;
    };
  }

  constructor(private db: AngularFirestore, private log: LoggerService) {
    this.log.init('ValidatorService initialized');
  }

  @Offline(null, false, true)
  public async isEmailTaken(hash: string) {
    const data = await this.db
      .collection('email-list')
      .doc(hash)
      .ref.get();
    if (!data.exists) {
      return false;
    } else {
      const doc = data.data();
      return !doc.available;
    }
  }

  @Offline(null, false, true)
  public async isUsernameTaken(username: string) {
    const isTaken = await new Promise((resolve, reject) => {
      this.db
        .collection('users-public', ref => ref.where('username', '==', username).limit(1))
        .valueChanges()
        .pipe(take(1))
        .subscribe(collection => {
          if (collection.length) {
            resolve(true);
          } else {
            resolve(false);
          }
        });
    });
    return isTaken;
  }
}
