import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'numberSuffix'
})
export class NumberSuffixPipe implements PipeTransform {
  public suffixMap = {
    en: ['k', 'M', ' billion', ' trillion'],
    es: ['k', 'M', 'G', 'T'],
    fr: ['k', 'M', 'G', 'T'],
    ja: ['k', 'M', 'G', 'T'],
    zh: ['k', 'M', 'G', 'T']
  };

  transform(value: any, args: any[]): any {
    if (isNaN(value)) {
      return;
    } else if (value < 1000) {
      return value;
    } else {
      const exp = Math.floor(Math.log(value) / Math.log(1000));
      return (value / Math.pow(1000, exp)).toFixed(args[0]) + this.suffixMap[args[1]][exp - 1];
    }
  }
}
