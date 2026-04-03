import { Component } from '@angular/core';

import { DateService } from '@base/core/services/date.service';
import { LegalPageBaseClass } from '@base/features/legal/legal-page.base';
import { TrackPage } from '@base/core/decorators/tracking.decorator';

@Component({
  selector: 'app-terms',
  templateUrl: './terms.page.html',
  styleUrls: ['./terms.page.scss']
})
@TrackPage('Terms of Service')
export class TermsPage extends LegalPageBaseClass {
  public lastModifiedDate;

  constructor(private date: DateService) {
    super();
    this.lastModifiedDate = new Date(parseInt(this.fileDate.TermsOfServiceContentenmd, 10));
  }

  get lastModified() {
    return this.date.literalDate(this.lastModifiedDate);
  }

  public get translateParams() {
    return {
      lastModified: this.lastModified
    };
  }
}
