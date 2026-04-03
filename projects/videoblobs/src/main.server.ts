import { enableProdMode } from '@angular/core';
import { environment } from '@environment';

if (environment.production) {
  enableProdMode();
}

export { AppServerModule } from '@base/app.server.module';
export { renderModule, renderModuleFactory } from '@angular/platform-server';
