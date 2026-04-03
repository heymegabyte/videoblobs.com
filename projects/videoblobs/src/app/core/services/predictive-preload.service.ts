import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export class PredictivePreloadOptions {
  constructor(public routePath: string, public preload = true, public force = false) {}
}

@Injectable({ providedIn: 'root' })
export class PredictivePreloadService {
  private subject = new Subject<PredictivePreloadOptions>();
  public state = this.subject.asObservable();

  startPreload(routePath: string) {
    const message = new PredictivePreloadOptions(routePath, true, true);
    this.subject.next(message);
  }
}
