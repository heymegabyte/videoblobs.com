import { Module } from '@nestjs/common';

import { PushController } from './push.controller';
import { PushService } from './push.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [PushController],
  imports: [SharedModule],
  providers: [PushService]
})
export class PushModule {}
