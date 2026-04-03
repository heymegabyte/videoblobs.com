import { Pipe, PipeTransform } from '@angular/core';
import linkifyString from 'linkifyjs/string';

@Pipe({
  name: 'linkify'
})
export class LinkifyPipe implements PipeTransform {
  transform(value: any): any {
    return value && typeof value === 'string' ? linkifyString(value, { target: '_blank' }) : value;
  }
}
