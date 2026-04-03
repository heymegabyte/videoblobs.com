import { ApplicationRef, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { debounceTime } from 'rxjs/operators';

import { environment } from '@environment';

@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private stable = false;

  public static log(message: string, ...args) {
    console.log('%c' + message, 'color: purple; font-weight: bold;', ...args);
  }

  constructor(private appRef: ApplicationRef, private translate: TranslateService) {
    this.init('LoggerService initialized');
    if (environment.logger.debug) {
      this.info('Debug mode is ON');
      this.appRef.isStable.pipe(debounceTime(500)).subscribe(stable => {
        if (stable !== this.stable) {
          this.debug('App stable:', stable);
          this.stable = stable;
        }
      });
    }
    if (!environment.production) {
      this.info('App is not in production mode.');
    }
  }

  public debug(message: string, ...args) {
    if (environment.logger.debug) {
      console.log('%c' + message, 'color: gray; font-weight: bold;', ...args);
    }
  }

  public error(message: string, ...args) {
    console.error('%c' + message, 'font-weight: bold', ...args);
  }

  public event(message: string, ...args) {
    console.log('%c' + message, 'color: green; font-weight: bold;', ...args);
  }

  public info(message: string, ...args) {
    console.log('%c' + message, 'color: blue; font-weight: bold;', ...args);
  }

  public init(message: string, ...args) {
    if (environment.logger.initialized) {
      console.log('%c' + message, 'color: lightsalmon; font-weight: bold;', ...args);
    }
  }

  public async handleFirebaseError(e): Promise<string> {
    let error = await this.translate.get('FirebaseErrorMessages.' + e.code).toPromise();
    if (error === 'FirebaseErrorMessages.' + e.code) {
      // Log error
      error = await this.translate.get('FirebaseErrorMessages.unknown-error').toPromise();
    }
    return error;
  }
}
