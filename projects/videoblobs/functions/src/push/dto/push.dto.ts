import { IsString, Length } from 'class-validator';

import { IsTrue } from '../../shared/validators/is-true.validator';
import { Topics } from '../constants/topics.constant';

export class PushDTO {
  @IsString()
  @Length(100, 240)
  readonly token: string;
  @IsTrue(value => {
    console.log('IsTrue value', value);
    console.log(typeof value);
    if (typeof value === 'string') {
      return Topics[value] || value.substr(0, 'comment-'.length) === 'comment-';
    } else if (Array.isArray(value) && value.length) {
      for (const topic of value) {
        if (!(Topics[topic] || topic.substr(0, 'comment-'.length) === 'comment-')) {
          return false;
        }
      }
      return true;
    } else {
      return false;
    }
  })
  readonly topic: string | string[];
}
