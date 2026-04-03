import { BehaviorSubject, Subject } from 'rxjs';
import { debounceTime, filter, flatMap, take } from 'rxjs/operators';

import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Network } from '@base/core/network.plugin';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class OfflineService {
  public static nowOffline$ = new Subject();
  public static online = true;
  public static online$ = new BehaviorSubject<boolean>(true);
  public static backOnline$ = OfflineService.online$.pipe(
    filter(online => !!online),
    take(1)
  );
  public static requests = [];
  public static userFinishedUpdating = new BehaviorSubject(true);
  public static userLoaded = new BehaviorSubject(true);
  public static userOnline$ = OfflineService.online$.pipe(
    debounceTime(500),
    filter(online => !!online),
    flatMap(() =>
      OfflineService.userLoaded.pipe(
        filter(loaded => !!loaded),
        take(1)
      )
    ),
    flatMap(() =>
      OfflineService.userFinishedUpdating.pipe(
        debounceTime(3000),
        filter(finished => !!finished),
        take(1)
      )
    ),
    take(1)
  );

  private type: string;

  constructor(private log: LoggerService) {
    this.log.init('OfflineService initialized');
    this.init();
  }

  private async init() {
    Network.addListener('networkStatusChange', async () => {
      try {
        const status = await Network.getStatus();
        this.log.info('Network status changed', status);
        this.handleStatus(status);
      } catch (e) {
        this.log.error('Failed to get network status', e);
      }
    });
    try {
      const initialStatus = await Network.getStatus();
      this.handleStatus(initialStatus);
    } catch (e) {
      this.log.error('Failed to get initial network status', e);
    }
    OfflineService.online$.subscribe(async online => {
      this.log.info('Online status:', online);
      if (online) {
        for (const request of OfflineService.requests) {
          this.log.info('[OFFLINE] Retrying function ' + request.propertyKey, request.args);
          await request.original.apply(request.this, request.args);
        }
      }
    });
  }

  private handleStatus(status) {
    OfflineService.online = status.connected;
    OfflineService.online$.next(status.connected);
    if (!status.connected) {
      OfflineService.nowOffline$.next();
    }
    this.type = status.connectionType;
  }
}
