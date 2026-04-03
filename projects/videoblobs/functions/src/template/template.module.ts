import { Module } from '@nestjs/common';

import { SharedModule } from '../shared/shared.module';
import { TemplateController } from './template.controller';
import { TemplateService } from './template.service';

@Module({
  controllers: [TemplateController],
  imports: [SharedModule],
  providers: [TemplateService]
})
export class TemplateModule {}
