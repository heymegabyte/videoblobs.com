import { Module } from '@nestjs/common';

import { SharedModule } from '../shared/shared.module';
import { UserService } from './user.service';
import { UserController } from './user.controller';

@Module({
  controllers: [UserController],
  imports: [SharedModule],
  providers: [UserService]
})
export class UserModule {}
