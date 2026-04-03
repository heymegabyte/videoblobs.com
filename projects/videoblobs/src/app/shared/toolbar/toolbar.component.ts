import { Component, Input } from '@angular/core';

import { AuthService } from '@base/core/services/auth.service';
import { ComponentService } from '@base/core/services/component.service';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { SearchService } from '@base/pages/search/search.service';
import { User } from '@base/core/user.static';
import { UserMenuPopoverComponent } from '@base/shared/popovers/user-menu-popover/user-menu-popover.component';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent {
  @Input() public title: string;
  public searching = false;
  public query;
  public user = User;

  constructor(
    private authService: AuthService,
    private components: ComponentService,
    private location: Location,
    private router: Router,
    private search: SearchService
  ) {
    this.search.searchQuery$.subscribe(query => {
      this.query = query;
    });
  }

  public async openLoginModal() {
    await this.authService.mediatedCredentialLogin();
  }

  public async searchQueryChange(event) {
    const query = event.detail.value;
    if (this.router.url.substring(0, 8) !== '/search/') {
      this.router.navigate(['/', 'search', query]);
    } else {
      this.location.replaceState('/search/' + query);
      this.search.searchQuery$.next(query);
    }
  }

  public async userMenuPopover(event: any) {
    await this.components.popover(event, UserMenuPopoverComponent, 'popover-background-primary');
  }
}
