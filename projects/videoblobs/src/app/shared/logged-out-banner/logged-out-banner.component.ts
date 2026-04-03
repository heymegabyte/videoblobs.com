import { AuthService } from '@base/core/services/auth.service';
import { Component } from '@angular/core';

@Component({
  selector: 'app-logged-out-banner',
  templateUrl: './logged-out-banner.component.html',
  styleUrls: ['./logged-out-banner.component.scss']
})
export class LoggedOutBannerComponent {
  constructor(private authService: AuthService) {}

  async login() {
    await this.authService.mediatedCredentialLogin();
  }
}
