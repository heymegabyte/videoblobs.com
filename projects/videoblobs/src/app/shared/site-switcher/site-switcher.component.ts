import { Component, ElementRef } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';

import { environment } from '@environment';

@Component({
  selector: 'app-site-switcher',
  templateUrl: './site-switcher.component.html',
  styleUrls: ['./site-switcher.component.scss'],
  animations: [
    trigger('expand', [
      state(
        'true',
        style({
          opacity: 1,
          height: '*',
          paddingTop: '*',
          paddingBottom: '*',
          borderTopWidth: '3px'
        })
      ),
      state(
        'false',
        style({
          opacity: 0.24,
          height: '0px',
          paddingTop: '0px',
          paddingBottom: '0px',
          borderTopWidth: '0px'
        })
      ),
      transition('true <=> false', animate('240ms ease-in-out'))
    ])
  ]
})
export class SiteSwitcherComponent {
  public appAlt = environment.app.name;
  public expandPartners = false;
  public siteLogo = '/assets/images/logos/' + environment.app.slug + '.png';
  public partners = [];

  constructor(private el: ElementRef) {
    for (const partner of Object.values(environment.partners)) {
      this.partners.push({
        logo: '/assets/images/logos/' + partner.slug + '.png',
        name: partner.name,
        url: partner.url
      });
    }
  }

  public collapse() {
    this.expandPartners = false;
  }

  public mouseEnter() {
    this.expandPartners = true;
  }

  public mouseLeave() {
    this.expandPartners = false;
  }
}
