import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { LoggerService } from '@base/core/services/logger.service';
import { Service } from '@base/core/decorators/service.decorator';

@Service()
@Injectable({
  providedIn: 'root'
})
export class DateService {
  public static lastSeen = new Date().getTime();
  public static literalDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

  constructor(private log: LoggerService, private translate: TranslateService) {
    this.log.init('DateService initialized');
  }

  public literalDate(time: Date) {
    return time.toLocaleString(this.translate.currentLang, DateService.literalDate);
  }
}
