import { Controller, Req } from '@nestjs/common';
import { Request } from 'express';

@Controller('')
export class TemplateController {
  // @Get('*')
  // @Render('index.html.hbs')
  public async generatePage(@Req() req: Request) {
    return true;
  }
}
