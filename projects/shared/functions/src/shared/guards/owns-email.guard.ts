import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

import { UserRequest } from '../interfaces/user-request.interface';

@Injectable()
export class OwnsEmailGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    return this.validateRequest(request);
  }

  async validateRequest(req: UserRequest): Promise<boolean> {
    const email = req.body.email;
    const identities = req.user.firebase.identities;
    return identities.email && identities.email.includes(email);
  }
}
