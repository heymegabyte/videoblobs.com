import {
  Body,
  Controller,
  Post,
  Req,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { PostResponseActions } from '../shared/constants/enums.constant';
import { PushDTO } from './dto/push.dto';
import { PushResponseDTO } from './dto/push-response.dto';
import { PushService } from './push.service';
import { UserRequest } from '../shared/interfaces/user-request.interface';

@Controller('api/topic')
export class PushController {
  constructor(private pushService: PushService) {}

  @Post('subscribe')
  @UsePipes(ValidationPipe)
  public async subscribe(@Body() body: PushDTO, @Req() req: UserRequest): Promise<PushResponseDTO> {
    const response = await this.pushService.subscribe(body.token, body.topic);
    try {
      if (req.user) {
        if (typeof body.topic === 'string') {
          await req.user.firestore.push.doc(body.token).set(
            {
              [body.topic]: true,
            },
            { merge: true },
          );
        } else {
          const updates = {};
          for (const topic of body.topic) {
            updates[topic] = true;
          }
          await req.user.firestore.push
            .doc(body.token)
            .set(updates, { merge: true });
        }
      }
    } catch (e) {
      response.action = PostResponseActions.PushUserUpdateFailed;
      response.error = e;
    }
    return response;
  }

  @Post('unsubscribe')
  @UsePipes(ValidationPipe)
  public async unsubscribe(@Body() body: PushDTO, @Req() req: UserRequest): Promise<PushResponseDTO> {
    const response = await this.pushService.unsubscribe(body.token, body.topic);
    try {
      if (req.user) {
        if (typeof body.topic === 'string') {
          await req.user.firestore.push.doc(body.token).set(
            {
              [body.topic]: false,
            },
            { merge: true },
          );
        } else {
          const updates = {};
          for (const topic of body.topic) {
            updates[topic] = false;
          }
          await req.user.firestore.push
            .doc(body.token)
            .set(updates, { merge: true });
        }
      }
    } catch (e) {
      response.action = PostResponseActions.PushUserUpdateFailed;
      response.error = e;
    }
    return response;
  }
}
