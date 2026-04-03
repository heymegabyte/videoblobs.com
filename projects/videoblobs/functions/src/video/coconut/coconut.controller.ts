/*import { Controller, Post, Query, Body } from '@nestjs/common';

import { AppService } from '../../app.service';

@Controller('api/coconut')
export class CoconutController {

    constructor(
        private appService: AppService
    ) {}

    @Post('webhook')
    public async handleWebhook(@Query() query: any, @Body() body: any) {
        console.log(query);
        console.log(body);
        await this.appService.db.collection('coconut').doc(query.videoId).set(body);
    }
}
*/
