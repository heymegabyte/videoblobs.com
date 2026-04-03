import { Controller, Get } from '@nestjs/common';

import { SocialService } from './social.service';

@Controller('api/social')
export class SocialController {
  constructor(private social: SocialService) {}

  @Get('test')
  public async runTest() {
    return await this.social.dailyPost();
  }
}
