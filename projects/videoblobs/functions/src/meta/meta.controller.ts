import { Controller, Get, Req } from '@nestjs/common';

import { UserRequest } from '../shared/interfaces/user-request.interface';
import { MetaService } from './meta.service';

@Controller('api/meta')
export class MetaController {
  constructor(private metaService: MetaService) {}

  @Get('**')
  public async getPageMeta(@Req() req: UserRequest) {
    return await this.metaService.getMeta(req);
  }
}
