import { HttpModule, Module } from '@nestjs/common';

import { SharedModule } from '../shared/shared.module';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';

@Module({
  controllers: [SocialController],
  imports: [HttpModule, SharedModule],
  providers: [SocialService]
})
export class SocialModule {}
