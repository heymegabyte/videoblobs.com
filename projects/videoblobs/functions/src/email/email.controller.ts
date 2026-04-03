import { Body, Controller, Post, Req, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';

import { EmailDTO } from './dto/email.dto';
import { EmailGroupDTO } from './dto/email-group.dto';
import { EmailService } from './email.service';
import { EmailTagDTO } from './dto/email-tag.dto';
import { EmailUpdateDTO } from './dto/email-update.dto';
import { OwnsEmailGuard } from '../shared/guards/owns-email.guard';
import { UserRequest } from '../shared/interfaces/user-request.interface';

@Controller('api/email')
export class EmailController {
  constructor(private emailService: EmailService) {}

  @Post('add-tag')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async addTag(@Body() body: EmailTagDTO, @Req() req: UserRequest) {
    await this.emailService.addTag(body);
    await req.user.firestore.tags.set(
      {
        [body.tag]: true
      },
      { merge: true }
    );
  }

  @Post('join-group')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async joinGroup(@Body() body: EmailGroupDTO, @Req() req: UserRequest) {
    await this.emailService.joinGroup(body);
    await req.user.firestore.groups.set(
      {
        [body.group]: true
      },
      { merge: true }
    );
  }

  @Post('leave-group')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async leaveGroup(@Body() body: EmailGroupDTO, @Req() req: UserRequest) {
    await this.emailService.leaveGroup(body);
    await req.user.firestore.groups.set(
      {
        [body.group]: false
      },
      { merge: true }
    );
  }

  @Post('remove-tag')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async removeTag(@Body() body: EmailTagDTO, @Req() req: UserRequest) {
    await this.emailService.removeTag(body);
    await req.user.firestore.tags.set(
      {
        [body.tag]: false
      },
      { merge: true }
    );
  }

  @Post('subscribe')
  @UsePipes(ValidationPipe)
  public async subscribe(@Body() body: EmailDTO) {
    await this.emailService.subscribe(body);
  }

  @Post('subscribe-user')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async subscribeUser(@Body() body: EmailDTO, @Req() req: UserRequest) {
    await this.emailService.subscribe(body);
  }

  @Post('unsubscribe')
  @UsePipes(ValidationPipe)
  public async unsubscribe(@Body() body: EmailDTO) {
    await this.emailService.unsubscribe(body);
  }

  @Post('unsubscribe-user')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async unsubscribeUser(@Body() body: EmailDTO, @Req() req: UserRequest) {
    await this.emailService.unsubscribe(body);
  }

  @Post('update')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async update(@Body() body: EmailUpdateDTO, @Req() req: UserRequest) {
    await this.emailService.update(body);
  }

  @Post('update-merge-fields')
  @UseGuards(OwnsEmailGuard)
  @UsePipes(ValidationPipe)
  public async updateMergeFields(@Body() body: EmailDTO, @Req() req: UserRequest) {
    await this.emailService.updateMergeFields(body);
  }
}
