import { Injectable } from '@nestjs/common';
import { uniqueNamesGenerator } from 'unique-names-generator';

import { AppService } from '../app.service';
import { UserRequest } from '../shared/interfaces/user-request.interface';

@Injectable()
export class UserService {
  constructor(private appService: AppService) {}

  public async uniqueUsername(req: UserRequest) {
    const username = await this.getUniqueUserName();
    await Promise.all([
      this.appService.db
        .collection('users')
        .doc(req.user.uid)
        .set({ username }, { merge: true }),
      this.appService.db
        .collection('users-public')
        .doc(req.user.uid)
        .set({ username }, { merge: true })
    ]);
  }

  private async getUniqueUserName() {
    const separator = '---';
    let candidate = uniqueNamesGenerator({
      separator,
      length: 3
    });
    candidate = candidate
      .split(separator)
      .map(x => x.charAt(0).toUpperCase() + x.slice(1))
      .join('');
    const ref = await this.appService.db
      .collection('users-public')
      .where('username', '==', candidate)
      .get();
    if (ref.size) {
      return await this.getUniqueUserName();
    } else {
      return candidate;
    }
  }
}
