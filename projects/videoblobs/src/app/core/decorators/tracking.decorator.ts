// https://netbasal.com/inspiration-for-custom-decorators-in-angular-95aeb87f072c
import { AppInjector } from '@base/core/app.injector';
import { TrackingService } from '@base/core/services/tracking.service';

export function TrackPage(pageName: string): ClassDecorator {
  return function(constructor: any) {
    const trackingService: TrackingService = AppInjector.get(TrackingService);

    const ionViewDidEnter = constructor.prototype.ionViewDidEnter;
    constructor.prototype.ionViewDidEnter = function(...args) {
      trackingService.page(pageName);
      if (ionViewDidEnter) {
        return ionViewDidEnter.apply(this, args);
      }
    };

    const ionViewDidLeave = constructor.prototype.ionViewDidLeave;
    constructor.prototype.ionViewDidLeave = function(...args) {
      trackingService.pageLeave(pageName);
      if (ionViewDidLeave) {
        return ionViewDidLeave.apply(this, args);
      }
    };
  };
}
