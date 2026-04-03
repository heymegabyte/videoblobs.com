import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { I18nModule } from 'nestjs-i18n';
import * as path from 'path';

import { AlgoliaModule } from './algolia/algolia.module';
import { AppController } from './app.controller';
import { CoconutModule } from './video/coconut/coconut.module';
import { EmailModule } from './email/email.module';
import { MetaModule } from './meta/meta.module';
import { OpenSearchModule } from './opensearch/opensearch.module';
import { PushModule } from './push/push.module';
import { RSSModule } from './rss/rss.module';
import { SharedModule } from './shared/shared.module';
import { SitemapModule } from './sitemap/sitemap.module';
import { SocialModule } from './social/social.module';
import { TemplateModule } from './template/template.module';
import { UserMiddleware } from './shared/middleware/user.middleware';
import { UserModule } from './user/user.module';
import { YouTubeModule } from './video/youtube/youtube.module';

@Module({
  imports: [
    AlgoliaModule,
    // CoconutModule,
    EmailModule,
    I18nModule.forRoot(path.join(__dirname, '/assets/i18n/')),
    MetaModule,
    OpenSearchModule,
    PushModule,
    RSSModule,
    SharedModule,
    SitemapModule,
    SocialModule,
    // TemplateModule,
    UserModule,
    YouTubeModule,
  ],
  controllers: [AppController]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserMiddleware).forRoutes({
      path: '*', method: RequestMethod.ALL,
  });
  }
}
