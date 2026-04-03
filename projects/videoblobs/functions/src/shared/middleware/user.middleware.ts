import { Injectable, NestMiddleware } from '@nestjs/common';
import * as firebase from 'firebase-admin';

import { AppStatusCode } from '../constants/enums.constant';
import { AppService } from '../../app.service';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  constructor(private appService: AppService) { }
  async use(req: any, res: any, next: () => void) {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      const token = req.headers.authorization.split('Bearer ')[1];
      try {
        const user = await firebase.auth().verifyIdToken(token);
        req.user = user;
        req.user.firestore = {
          groups: this.appService.db.collection('users').doc(user.uid).collection('email').doc('groups'),
          push: this.appService.db.collection('users').doc(user.uid).collection('push'),
          tags: this.appService.db.collection('users').doc(user.uid).collection('email').doc('tags')
        };
      } catch (e) {
        this.appService.unauthorizedException(
          'The Firebase authorization token appears to be invalid',
          AppStatusCode.InvalidToken,
          e
        );
      }
    }
    next();
  }
}
