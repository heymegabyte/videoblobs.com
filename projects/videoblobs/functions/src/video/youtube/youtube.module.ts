import { HttpModule, Module } from '@nestjs/common';

import { SharedModule } from '../../shared/shared.module';
import { YouTubeService } from './youtube.service';

@Module({
  imports: [HttpModule, SharedModule],
  providers: [YouTubeService]
})
export class YouTubeModule {}
