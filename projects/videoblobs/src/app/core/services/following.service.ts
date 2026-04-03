import { Injectable } from '@angular/core';

import { Service } from '@base/core/decorators/service.decorator';
import { LoggerService } from '@base/core/services/logger.service';

@Service()
@Injectable({
  providedIn: 'root'
})
export class FollowingService {
  constructor(private log: LoggerService) {
    this.log.init('FollowingService initialized');
  }
}
