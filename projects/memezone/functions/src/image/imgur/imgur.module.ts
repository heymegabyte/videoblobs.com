import { Module } from '@nestjs/common';

import { ImgurService } from './imgur.service';
import { SharedModule } from '../../shared/shared.module';

@Module({
    imports: [SharedModule],
    providers: [ImgurService],
})
export class UserModule {}
