import { IsString, Length } from 'class-validator';

import { IsTrue } from '../../shared/validators/is-true.validator';
import { Topics } from '../constants/topics.constant';

export class PushDTO {
  @IsString()
  @Length(100, 240)
  readonly token: string;
  @IsString()
  @IsTrue(value => {
    if (typeof value === 'string') {
      return Topics[value] || value.substr(0, 'comment-'.length) === 'comment-';
    } else {
      for (const topic of value) {
        if (!(Topics[topic] || topic.substr(0, 'comment-'.length) === 'comment-')) {
          return false;
        }
      }
      return true;
    }
  })
  readonly topic: string | string[];
}
