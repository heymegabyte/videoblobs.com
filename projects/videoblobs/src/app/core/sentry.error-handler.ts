import * as Sentry from '@sentry/browser';

import { ErrorHandler, Injectable } from '@angular/core';

import { LoggerService } from '@base/core/services/logger.service';
import { environment } from '@environment';

@Injectable()
export class SentryErrorHandler implements ErrorHandler {
  constructor(private log: LoggerService) {
    Sentry.init({
      dsn: environment.sentry.dsn,
      beforeBreadcrumb(breadcrumb, hint) {
        // Remove styling from console.logs
        if (breadcrumb.category === 'console') {
          if (breadcrumb.data.extra && breadcrumb.data.extra.arguments) {
            const beginning = new RegExp(/^\%c/);
            const end = new RegExp(/^color: (\w+); font-weight: bold;$/);
            const args = breadcrumb.data.extra.arguments;
            if (args.length) {
              args[0] = args[0].replace(beginning, '');
              if (args[1] && end.test(args[1])) {
                args.splice(1, 1);
              }
            }
            breadcrumb.data.extra.arguments = args;
          }
        }
        return breadcrumb;
      }
    });
  }

  public handleError(error) {
    this.log.error(error);
    Sentry.captureException(error.originalError || error);
  }
}
