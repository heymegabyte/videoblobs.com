import { Module } from '@nestjs/common';

import { MetaService } from '../meta/meta.service';
import { RSSController } from './rss.controller';
import { RSSService } from './rss.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [RSSController],
  imports: [SharedModule],
  providers: [MetaService, RSSService]
})
export class RSSModule {}
