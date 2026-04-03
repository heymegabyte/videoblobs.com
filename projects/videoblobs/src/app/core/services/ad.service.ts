import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { OfflineService } from '@base/core/services/offline.service';
import { Platform } from '@ionic/angular';
import { Service } from '@base/core/decorators/service.decorator';

@Service()
@Injectable({
  providedIn: 'root'
})
export class AdService {
  public showAd = false;
  public showTakeover = false;

  constructor(private log: LoggerService, private offlineService: OfflineService, private platform: Platform) {
    this.log.init('AdService initialized');
    this.platform.ready().then(() => {
      this.setAdDisplay();
    });
    this.platform.resize.subscribe(() => {
      this.setAdDisplay();
    });
    OfflineService.online$.subscribe(() => {
      this.setAdDisplay();
    });
  }

  private setAdDisplay() {
    if (OfflineService.online) {
      this.showTakeover = this.platform.width() > 1614 && this.platform.height() > 914;
      this.showAd = true;
    } else {
      this.showTakeover = false;
      this.showAd = false;
    }
  }
}
