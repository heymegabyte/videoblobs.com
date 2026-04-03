import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment';

@Pipe({
  name: 'commentTime'
})
export class CommentTimePipe implements PipeTransform {
  constructor() {}

  transform(date: Date | moment.Moment): any {
    return moment(date).fromNow();
  }
}
