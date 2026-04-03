import { Controller, Get, Req, Render, Res } from '@nestjs/common';
import { Request, Response } from 'express';

import { RSSService } from './rss.service';

@Controller('**rss.xml')
export class RSSController {
  constructor(private rss: RSSService) {}

  // TODO customize 404 page
  @Get()
  @Render('rss.xml.hbs')
  public async getHomeRSS(@Req() req: Request, @Res() res: Response) {
    const context = await this.rss.getContext(req);
    res.set('Content-Type', 'application/rss+xml');
    return context;
  }
}
