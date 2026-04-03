// https://netbasal.com/inspiration-for-custom-decorators-in-angular-95aeb87f072c
import t from 'lodash.throttle';

export function Throttle(ms: number = 1000): MethodDecorator {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = t(original, ms);
    return descriptor;
  };
}
