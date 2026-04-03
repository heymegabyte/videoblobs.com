import { Module } from '@nestjs/common';

import { SharedModule } from '../shared/shared.module';
import { SitemapController } from './sitemap.controller';
import { SitemapService } from './sitemap.service';

@Module({
  controllers: [SitemapController],
  imports: [SharedModule],
  providers: [SitemapService]
})
export class SitemapModule {}
