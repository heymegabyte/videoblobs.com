import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { I18nModule } from 'nestjs-i18n';
import { RavenInterceptor, RavenModule } from 'nest-raven';
import * as path from 'path';

import { AlgoliaModule } from './algolia/algolia.module';
import { AppController } from './app.controller';
// import { CoconutModule } from './video/coconut/coconut.module';
import { CommentModule } from './comment/comment.module';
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
    CommentModule,
    EmailModule,
    I18nModule.forRoot({
      path: path.join(__dirname, '/assets/i18n/'),
      filePattern: '*.json',
      fallbackLanguage: 'en',
      saveMissing: false
    }),
    MetaModule,
    OpenSearchModule,
    PushModule,
    RavenModule,
    RSSModule,
    SharedModule,
    SitemapModule,
    SocialModule,
    // TemplateModule,
    UserModule,
    YouTubeModule
  ],
  controllers: [AppController],
  providers: [{ provide: APP_INTERCEPTOR, useValue: new RavenInterceptor() }]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserMiddleware).forRoutes(
      {
        path: '/api/comment/*',
        method: RequestMethod.POST
      },
      {
        path: '/api/email/*',
        method: RequestMethod.POST
      },
      {
        path: '/api/topic/*',
        method: RequestMethod.POST
      },
      {
        path: '/api/user/*',
        method: RequestMethod.GET
      }
    );
  }
}
