import { Module } from '@nestjs/common';

import { AlgoliaController } from './algolia.controller';
import { AlgoliaService } from './algolia.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [AlgoliaController],
  imports: [SharedModule],
  providers: [AlgoliaService]
})
export class AlgoliaModule {}
