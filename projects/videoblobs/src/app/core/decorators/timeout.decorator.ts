// https://medium.com/front-end-weekly/javascript-make-your-code-cleaner-with-decorators-d34fc72af947

export function Timeout(ms: number = 0) {
  return function(target, key, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      return setTimeout(() => {
        original.apply(this, args);
      }, ms);
    };
    return descriptor;
  };
}
