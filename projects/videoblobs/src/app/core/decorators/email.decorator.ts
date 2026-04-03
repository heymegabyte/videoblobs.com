import { OfflineThread } from '@base/constants';
import { User } from '@base/core/user.static.ts';

export const EmailQueue: any = {};
// TODO Note that this technique could lead to multiple calls - one by the Queue and another when the user processes the tags/groups
// TODO Make sure the returnValue is working
export function WhenUserAvailable(returnValue?: any, thread?: OfflineThread): MethodDecorator {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      if (User.tracking.initialized) {
        // TODO Use observable directly below User.tracking.initialized = true
        return original.apply(this, args);
      } else {
        EmailQueue[thread + '-' + JSON.stringify(args)] = {
          args,
          original,
          this: this
        };
        if (returnValue) {
          return returnValue;
        }
      }
    };
    return descriptor;
  };
}
