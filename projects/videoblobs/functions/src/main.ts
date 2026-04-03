import { NestFactory } from '@nestjs/core';
import { ExpressAdapter, NestExpressApplication } from '@nestjs/platform-express';
import { Express } from 'express';
import * as express from 'express';
import * as hbs from 'hbs';
// import * as helmet from 'helmet';
import { join } from 'path';

import { AppLogger } from './shared/services/logger.service';
import { AppModule } from './app.module';

async function bootstrap(expressInstance: Express) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, new ExpressAdapter(expressInstance), { cors: true });
  app.setBaseViewsDir(join(__dirname, 'views'));
  app.setViewEngine('hbs');
  app.useLogger(app.get(AppLogger));
  await app.init();
  return app;
}

async function test(expressInstance: Express) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, new ExpressAdapter(expressInstance));
  app.useLogger(app.get(AppLogger));
  app.setBaseViewsDir(join(__dirname, 'views'));
  app.setViewEngine('hbs');
  await app.listen(3000);
}

export const server: Express = express();
export const main = process.env.GCLOUD_PROJECT ? bootstrap(server) : null;
if (!process.env.GCLOUD_PROJECT) {
  test(server);
}
