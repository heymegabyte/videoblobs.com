import { Controller, Get, UseGuards, Req } from '@nestjs/common';

import { IsUserGuard } from '../shared/guards/is-user.guard';
import { UserRequest } from '../shared/interfaces/user-request.interface';
import { UserService } from './user.service';

@Controller('api/user')
export class UserController {
  constructor(private user: UserService) {}

  @Get('unique-username')
  @UseGuards(IsUserGuard)
  public async getUniqueUsername(@Req() req: UserRequest) {
    return await this.user.uniqueUsername(req);
  }
}
// TODO cache RSS
