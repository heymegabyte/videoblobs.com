// https://netbasal.com/inspiration-for-custom-decorators-in-angular-95aeb87f072c
import { environment } from '@environment';

export function LifecycleLog(): ClassDecorator {
  return function(constructor: any) {
    if (!environment.production) {
      // You can add/remove events for your needs
      const LIFECYCLE_HOOKS = [
        'ngOnInit',
        'ngOnChanges',
        'ngOnDestroy',
        'ionViewDidLoad',
        'ionViewWillEnter',
        'ionViewDidEnter',
        'ionViewWillLeave',
        'ionViewDidLeave',
        'ionViewWillUnload',
        'ionViewCanEnter',
        'ionViewCanLeave'
      ];
      const component = constructor.name;

      LIFECYCLE_HOOKS.forEach(hook => {
        const original = constructor.prototype[hook];

        constructor.prototype[hook] = function(...args) {
          console.log(`%c${component} - ${hook}`, `color: #388E3C; font-weight: bold`, ...args);
          if (original) {
            return original.apply(this, args);
          }
        };
      });
    }
  };
}
