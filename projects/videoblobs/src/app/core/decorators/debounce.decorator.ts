import * as debounceFn from 'lodash.debounce';

interface DebounceOptions {
  leading?: boolean; // Specify invoking on the leading edge of the timeout
  maxWait?: number; // The maximum time the function is allowed to be delayed before it's invoked
  trailing?: boolean; // Specify invoking on the trailing edge of the timeout
}

export function Debounce(milliseconds: number = 0, options: DebounceOptions = {}) {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const map = new WeakMap();
    const originalMethod = descriptor.value;
    descriptor.value = function(...params) {
      let debounced = map.get(this);
      if (!debounced) {
        debounced = debounceFn(originalMethod, milliseconds, options).bind(this);
        map.set(this, debounced);
      }
      debounced(...params);
    };
    return descriptor;
  };
}
