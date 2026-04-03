import { Injector } from '@angular/core';

import { LoggerService } from '@base/core/services/logger.service';

export let AppInjector: Injector;

export function setAppInjector(injector: Injector, logger: LoggerService) {
  if (AppInjector) {
    this.logger.error('AppInjector was already set');
  } else {
    AppInjector = injector;
  }
}
