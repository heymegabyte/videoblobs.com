import { Observable, of, race, timer } from 'rxjs';
import { PredictivePreloadOptions, PredictivePreloadService } from './services/predictive-preload.service';
import { PreloadingStrategy, Route } from '@angular/router';
import { filter, flatMap, take } from 'rxjs/operators';

import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { UserService } from '@base/core/services/user.service';

@Injectable({ providedIn: 'root', deps: [PredictivePreloadService] })
export class PredictivePreloadStrategy implements PreloadingStrategy {
  private preloadOnDemand$: Observable<PredictivePreloadOptions>;

  constructor(private log: LoggerService, private preloadOnDemandService: PredictivePreloadService) {
    this.preloadOnDemand$ = this.preloadOnDemandService.state;
  }
  // TODO Learn about future of federated identity protocols
  preload(route: Route, load: () => Observable<any>): Observable<any> {
    const immediatePreload$ = load();
    const preloadOnDemand$ = this.preloadOnDemand$.pipe(
      filter(preloadOptions => this.onDemandPreloadCheck(route, preloadOptions)),
      flatMap(() => {
        this.log.debug('On demand preload:', route);
        return load();
      })
    );
    const userPreload$ = UserService.userLoaded.pipe(
      filter(loaded => !!loaded),
      take(1),
      flatMap(() => {
        this.log.debug('User preload:', route);
        return load();
      })
    );
    if (route.data && route.data.preload) {
      if (route.data.delay && route.data.user) {
        const delayedPreload$ = timer(route.data.delay).pipe(
          take(1),
          flatMap(() => {
            this.log.debug('Delayed preload:', route);
            return load();
          })
        );
        return race(delayedPreload$, preloadOnDemand$, userPreload$);
      } else if (route.data.delay) {
        const delayedPreload$ = timer(route.data.delay).pipe(
          take(1),
          flatMap(() => {
            this.log.debug('Delayed preload:', route);
            return load();
          })
        );
        return race(delayedPreload$, preloadOnDemand$);
      } else {
        return immediatePreload$;
      }
    } else if (route.data && route.data.ondemand && route.data.user) {
      return race(preloadOnDemand$, userPreload$);
    } else if (route.data && route.data.ondemand) {
      return preloadOnDemand$;
    } else {
      return of(null);
    }
  }

  private onDemandPreloadCheck(route: Route, preloadOptions: PredictivePreloadOptions) {
    return route.data && [route.path, '*'].includes(preloadOptions.routePath) && preloadOptions.preload;
  }
}
