import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { Service } from '@base/core/decorators/service.decorator';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class Config {
  public static loginProviders = {
    email: true,
    github: true,
    google: true,
    facebook: true,
    microsoft: true,
    phone: false,
    pinterest: false,
    spotify: false,
    twitter: true,
    yahoo: true
  };

  constructor(private log: LoggerService) {
    this.log.init('Config initialized');
  }
}
