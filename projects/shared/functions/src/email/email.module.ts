import { Module } from '@nestjs/common';

import { EmailController } from './email.controller';
import { EmailService } from './email.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [EmailController],
  imports: [SharedModule],
  providers: [EmailService]
})
export class EmailModule {}
