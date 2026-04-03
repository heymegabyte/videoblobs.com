import * as memoizee from 'memoizee';

import { Subject } from 'rxjs';
import { filter } from 'rxjs/operators';

export const ClearMemoize = new Subject();

export function Memoize(config?) {
  return function(target, key, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    const memoizeed = memoizee(original, config);
    ClearMemoize.pipe(filter(name => name === key)).subscribe(() => {
      memoizeed.clear();
    });
    descriptor.value = function() {
      return memoizeed.apply(this, arguments);
    };
    return descriptor;
  };
}
