import { Module } from '@nestjs/common';

import { MetaController } from './meta.controller';
import { MetaService } from './meta.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [MetaController],
  imports: [SharedModule],
  providers: [MetaService]
})
export class MetaModule {}
