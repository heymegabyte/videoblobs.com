import { Injectable } from '@angular/core';

import { LoggerService } from '@base/core/services/logger.service';
import { Service } from '@base/core/decorators/service.decorator';

@Service()
@Injectable({
  providedIn: 'root'
})
export class RemoteConfigService {
  constructor(private log: LoggerService) {
    this.log.init('RemoteConfigService initialized');
  }
}
