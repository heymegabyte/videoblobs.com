import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

import { AppService } from '../../app.service';
import { UserRequest } from '../interfaces/user-request.interface';

@Injectable()
export class OwnsCommentGuard implements CanActivate {

  constructor(
    private appService: AppService
  ) { }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    return this.validateRequest(request);
  }

  async validateRequest(req: UserRequest): Promise<boolean> {
    const doc = await this.appService.db.collection('comments').doc(req.body.conversationId).collection('messages').doc(req.body.commentId).get();
    if (doc.exists) {
      const data = doc.data();
      return data.uuid === req.user.uid;
    } else {
      return false;
    }
  }
}
