import { Component } from '@angular/core';

import { LegalPageBaseClass } from '@base/features/legal/legal-page.base';
// TODO https://videoblobs.com/api/meta/infringement 400
@Component({
  selector: 'app-infringement',
  templateUrl: './infringement.page.html',
  styleUrls: ['./infringement.page.scss']
})
export class InfringementPage extends LegalPageBaseClass {
  public lastModifiedDate;

  constructor() {
    super();
  }
}
