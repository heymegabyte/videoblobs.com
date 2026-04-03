import { Controller, Get, Req, Res, Render } from '@nestjs/common';
import { Request, Response } from 'express';

import { SitemapService } from './sitemap.service';

@Controller('')
export class SitemapController {
  constructor(private sitemap: SitemapService) {}

  @Get('sitemap-index.xml')
  @Render('sitemap-index.xml.hbs')
  public async getIndex(@Req() req: Request, @Res() res: Response) {
    const context = await this.sitemap.getIndexContext(req);
    res.set('Content-Type', 'application/xml');
    return context;
  }

  @Get('**sitemap.xml')
  @Render('sitemap.xml.hbs')
  public async getSitemap(@Req() req: Request, @Res() res: Response) {
    console.log('hit site map');
    const context = await this.sitemap.getContext(req);
    res.set('Content-Type', 'application/xml');
    return context;
  }
}
