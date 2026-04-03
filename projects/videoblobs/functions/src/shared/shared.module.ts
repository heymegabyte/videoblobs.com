import { HttpModule, Module } from '@nestjs/common';

import { AppLogger } from './services/logger.service';
import { AppService } from '../app.service';
import { AlgoliaService } from '../algolia/algolia.service';
// import { CoconutService } from '../video/coconut/coconut.service';
import { MetaService } from '../meta/meta.service';
import { ShortLinkService } from './services/short-link.service';
import { SocialService } from '../social/social.service';
import { UtilService } from './services/util.service';

@Module({
  imports: [HttpModule],
  exports: [
    AppService,
    AlgoliaService,
    // CoconutService,
    AppLogger,
    MetaService,
    ShortLinkService,
    SocialService,
    UtilService
  ],
  providers: [
    AppService,
    AlgoliaService,
    // CoconutService,
    AppLogger,
    MetaService,
    ShortLinkService,
    SocialService,
    UtilService
  ]
})
export class SharedModule {}
