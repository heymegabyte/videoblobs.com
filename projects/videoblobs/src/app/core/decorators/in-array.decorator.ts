import { environment } from '@environment';

export function InArray(arr: string[]) {
  return function(target, key, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      if (arr.includes(args[0])) {
        return original.apply(this, args);
      } else {
        if (!environment.production) {
          throw Error(args[0] + ' is not in the allowed array');
        }
      }
    };
    return descriptor;
  };
}
