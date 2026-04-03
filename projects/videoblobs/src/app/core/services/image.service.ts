import { DisableMethodLogger, Service } from '@base/core/decorators/service.decorator';
import { Inject, Injectable, Renderer2, RendererFactory2 } from '@angular/core';

import { DOCUMENT } from '@angular/common';
import { LoggerService } from '@base/core/services/logger.service';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class ImageService {
  static supportsWebp: boolean;

  private renderer: Renderer2;

  constructor(
    @Inject(DOCUMENT) private readonly document: Document,
    private log: LoggerService,
    private _renderer: RendererFactory2
  ) {
    this.log.init('ImageService initialized');
    ImageService.supportsWebp = this.checkForWebpSupport();
    this.renderer = this._renderer.createRenderer(null, null);
    if (ImageService.supportsWebp) {
      this.renderer.addClass(this.document.body, 'webp');
    }
  }

  @DisableMethodLogger()
  public getImage(id: string, type: 'default' | 'thumbnail' | 'original') {
    if (ImageService.supportsWebp) {
      return environment.url.image + '/' + id + (type === 'default' ? '' : '-' + type) + '.webp';
    } else {
      return environment.url.image + '/' + id + (type === 'default' ? '' : '-' + type) + '.jpg';
    }
  }

  private checkForWebpSupport() {
    const element = this.document.createElement('canvas');
    if (!!(element.getContext && element.getContext('2d'))) {
      return element.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
    return false;
  }
}
