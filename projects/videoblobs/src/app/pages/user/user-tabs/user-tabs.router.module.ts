import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserTabsPage } from '@base/pages/user/user-tabs/user-tabs.page';

const routes: Routes = [
  {
    path: ':uid',
    component: UserTabsPage,
    children: [
      {
        path: 'favorites',
        children: [
          {
            path: '',
            loadChildren: () => import('../favorites/user-favorites.module').then(m => m.UserFavoritesPageModule)
          }
        ]
      },
      {
        path: 'history',
        children: [
          {
            path: '',
            loadChildren: () => import('../history/user-history.module').then(m => m.UserHistoryPageModule)
          }
        ]
      },
      {
        path: 'playlists',
        children: [
          {
            path: '',
            loadChildren: () => import('../playlists/user-playlists.module').then(m => m.UserPlaylistsPageModule)
          }
        ]
      },
      {
        path: '',
        redirectTo: '/user/:uid/favorites',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: '/user/:uid/favorites',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule {}
