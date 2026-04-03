import { DataService } from '@base/core/services/data.service';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { UserPageBaseClass } from '@base/pages/user/user-page.base';

@Component({
  selector: 'app-user-playlists',
  templateUrl: 'user-playlists.page.html',
  styleUrls: ['user-playlists.page.scss']
})
@TrackPage('User - Playlists')
export class UserPlaylistsPage {
  constructor(public route: ActivatedRoute) {}
}
