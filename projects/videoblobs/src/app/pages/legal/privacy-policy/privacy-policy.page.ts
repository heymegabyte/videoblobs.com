import { Component } from '@angular/core';

import { DateService } from '@base/core/services/date.service';
import { LegalPageBaseClass } from '@base/features/legal/legal-page.base';
import { TrackPage } from '@base/core/decorators/tracking.decorator';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.page.html',
  styleUrls: ['./privacy-policy.page.scss']
})
@TrackPage('Privacy Policy')
export class PrivacyPolicyPage extends LegalPageBaseClass {
  public lastModifiedDate;

  constructor(private date: DateService) {
    super();
    this.lastModifiedDate = new Date(parseInt(this.fileDate.PrivacyPolicyContentenmd, 10));
  }

  get lastModified() {
    return this.date.literalDate(this.lastModifiedDate);
  }
}
