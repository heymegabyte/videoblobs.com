import { Pipe, PipeTransform } from '@angular/core';

import { CommentMessage } from '@base/features/comment/comment.model';
import { CommentSort } from '@base/constants';

@Pipe({
  name: 'comment'
})
export class CommentPipe implements PipeTransform {
  constructor() {}

  transform(data: CommentMessage[], orderBy: CommentSort, date: Date): any {
    if (orderBy === CommentSort.Latest) {
      return data.sort((a, b) => b.rating - a.rating).sort((a, b) => b.publishTime.getTime() - a.publishTime.getTime());
    } else {
      return data.sort((a, b) => b.publishTime.getTime() - a.publishTime.getTime()).sort((a, b) => b.rating - a.rating);
    }
  }
}
