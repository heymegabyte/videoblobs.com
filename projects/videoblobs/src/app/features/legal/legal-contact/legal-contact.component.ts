import { Component, OnInit } from '@angular/core';

import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@environment';

@Component({
  selector: 'app-legal-contact',
  templateUrl: './legal-contact.component.html',
  styleUrls: ['./legal-contact.component.scss']
})
export class LegalContactComponent implements OnInit {
  public address = environment.company.address;
  public companyUrl = environment.company.url;
  public email = environment.app.email;
  public page: string;

  constructor(private location: Location, private translate: TranslateService) {
    const split = this.location.path().split('/');
    split.shift();
    if (split[0].length === 2) {
      split.shift();
    }
    this.translate.get(this.translate.currentLang + '-' + split[0]).subscribe(data => {
      this.page = data;
    });
  }

  ngOnInit() {}
}
