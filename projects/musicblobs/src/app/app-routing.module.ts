import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { LocalizeRouterModule, LocalizeRouterSettings, LocalizeParser, ManualParserLoader } from 'localize-router';

import { CategoryTabsPage } from './pages/category/category-tabs/category-tabs.page';
import { HomeTabsPage } from './pages/home/home-tabs/home-tabs.page';
import { SettingsTabsPage } from './pages/settings/settings-tabs/settings-tabs.page';

export function LocalizeRouterFactory(translate: TranslateService, location: Location, settings: LocalizeRouterSettings, http: HttpClient) {
  settings.alwaysSetPrefix = false;
  settings.defaultLangFunction = () => {
    return 'en';
  };
  return new ManualParserLoader(translate, location, settings, ['en', 'es', 'fr', 'jp', 'zh'], 'ROUTES.');
}

const routes: Routes = [
  {
    path: 'all',
    component: HomeTabsPage,
    children: [
      {
        path: '',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/home/default/home-default.module').then(m => m.HomeDefaultPageModule)
          }
        ]
      },
      {
        path: 'latest',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/home/latest/home-latest.module').then(m => m.HomeLatestPageModule)
          }
        ]
      },
      {
        path: 'popular',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/home/popular/home-popular.module').then(m => m.HomePopularPageModule)
          }
        ]
      },
      {
        path: 'trending',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/home/trending/home-trending.module').then(m => m.HomeTrendingPageModule)
          }
        ]
      }
    ]
  },
  {
    path: 'category/:topic',
    component: CategoryTabsPage,
    children: [
      {
        path: 'popular',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/category/popular/category-popular.module').then(m => m.CategoryPopularPageModule)
          }
        ]
      },
      {
        path: 'latest',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/category/latest/category-latest.module').then(m => m.CategoryLatestPageModule)
          }
        ]
      },
      {
        path: 'trending',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/category/trending/category-trending.module').then(m => m.CategoryTrendingPageModule)
          }
        ]
      }
    ]
  },
  { path: 'terms', loadChildren: () => import('./pages/terms/terms.module').then(m => m.TermsPageModule) },
  { path: 'privacy', loadChildren: () => import('./pages/privacy-policy/privacy-policy.module').then(m => m.PrivacyPolicyPageModule) },
  { path: 'search/:query', loadChildren: () => import('./pages/search/search.module').then(m => m.SearchPageModule) },
  {
    path: 'settings',
    component: SettingsTabsPage,
    children: [
      {
        path: 'general',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/settings/general/settings-general.module').then(m => m.SettingsGeneralPageModule)
          }
        ]
      },
      {
        path: 'customize',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/settings/customize/settings-customize.module').then(m => m.SettingsCustomizePageModule)
          }
        ]
      },
      {
        path: 'security',
        children: [
          {
            path: '',
            loadChildren: () => import('./pages/settings/security/settings-security.module').then(m => m.SettingsSecurityPageModule)
          }
        ]
      }
    ]
  },
  { path: 'user', loadChildren: () => import('./pages/user/user-tabs/user-tabs.module').then(m => m.UserTabsPageModule) },
  { path: 'video/:video', loadChildren: () => import('./pages/video/video.module').then(m => m.VideoPageModule) },
  { path: 'copyright', loadChildren: () => import('./pages/copyright/copyright.module').then(m => m.CopyrightPageModule) },
  { path: 'infringement', loadChildren: () => import('./pages/infringement/infringement.module').then(m => m.InfringementPageModule) },
  {
    path: '',
    redirectTo: '/all/popular',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [
    LocalizeRouterModule.forRoot(routes, {
      parser: {
        provide: LocalizeParser,
        useFactory: LocalizeRouterFactory,
        deps: [TranslateService, Location, LocalizeRouterSettings, HttpClient]
      }
    }),
    RouterModule.forRoot(routes)
  ],
  exports: [LocalizeRouterModule, RouterModule]
})
export class AppRoutingModule { }
