import { AppInjector } from '@base/core/app.injector';
import { ComponentService } from '@base/core/services/component.service';
import { OfflineService } from '@base/core/services/offline.service';
import { OfflineThread } from '@base/constants';
import { Util } from '@base/core/services/util.service';

export function Offline(
  translateKey?: string | Function,
  retryWhenBackOnline: boolean | Function = false,
  returnValue?: any,
  runWhenOffline: boolean | Function = false,
  thread: OfflineThread = OfflineThread.Default,
  threadDelay = 0,
  wipeThread = false,
  disableTranslation = false
): MethodDecorator {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      if (OfflineService.online) {
        return original.apply(this, args);
      } else {
        let message = translateKey.toString();
        if (typeof translateKey === 'function') {
          message = translateKey(args);
        }
        let retryLater = !!retryWhenBackOnline;
        if (typeof retryWhenBackOnline === 'function') {
          retryLater = retryWhenBackOnline(args);
        }
        let runNow = !!runWhenOffline;
        if (typeof runWhenOffline === 'function') {
          runNow = runWhenOffline(args);
        }
        let response = returnValue;
        if (typeof returnValue === 'function') {
          response = returnValue(args);
        }
        if (retryLater) {
          const entry = {
            args,
            descriptor,
            original,
            propertyKey,
            target,
            thread,
            threadDelay,
            this: this
          };
          if (wipeThread) {
            const requests = Object.entries(OfflineService.requests);
            for (const request of requests) {
              if (request[1].thread === thread) {
                delete OfflineService.requests[request[0]];
              }
            }
          }
          if (thread === OfflineThread.Default) {
            OfflineService.requests[propertyKey + '-' + Util.getUniqueId()] = entry;
          } else {
            OfflineService.requests[thread + '-' + JSON.stringify(args)] = entry;
          }
        }
        if (message) {
          const components: ComponentService = AppInjector.get(ComponentService);
          if (disableTranslation) {
            components.toast(message, null, 'middle', 6000, true);
          } else {
            components.toast(message, null, 'middle', 6000);
          }
        }
        if (response !== null) {
          if (runNow) {
            original.apply(this, args);
          }
          return response;
        } else if (runNow) {
          return original.apply(this, args);
        }
      }
    };
    return descriptor;
  };
}
