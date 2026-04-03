import { Component } from '@angular/core';

import { DateService } from '@base/core/services/date.service';
import { LegalPageBaseClass } from '@base/features/legal/legal-page.base';

@Component({
  selector: 'app-copyright',
  templateUrl: './copyright.page.html',
  styleUrls: ['./copyright.page.scss']
})
export class CopyrightPage extends LegalPageBaseClass {
  public lastModifiedDate;

  constructor(private date: DateService) {
    super();
    this.lastModifiedDate = new Date(parseInt(this.fileDate.CopyrightPolicyContentenmd, 10));
  }

  get lastModified() {
    return this.date.literalDate(this.lastModifiedDate);
  }
}
