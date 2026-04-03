import { BrowserModule, HAMMER_LOADER } from '@angular/platform-browser';
import { ErrorHandler, Injector, NgModule } from '@angular/core';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { AngularFireAuthModule } from '@angular/fire/auth';
import { AngularFireFunctionsModule } from '@angular/fire/functions';
import { AngularFireMessagingModule } from '@angular/fire/messaging';
import { AngularFireModule } from '@angular/fire';
import { AngularFireStorageModule } from '@angular/fire/storage';
import { AngularFirestoreModule } from '@angular/fire/firestore';
import { AppAvailability } from '@ionic-native/app-availability/ngx';
import { AppComponent } from '@base/app.component';
import { AppRoutingModule } from '@base/app-routing.module';
import { AuthInterceptor } from '@base/core/services/auth-interceptor.service';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CategoryTabsPage } from '@base/pages/category/category-tabs/category-tabs.page';
import { Facebook } from '@ionic-native/facebook/ngx';
import { Firebase } from '@ionic-native/firebase/ngx';
import { GooglePlus } from '@ionic-native/google-plus/ngx';
import { HomeTabsPage } from '@base/pages/home/home-tabs/home-tabs.page';
import { IonicStorageModule } from '@ionic/storage';
import { LaunchReview } from '@ionic-native/launch-review/ngx';
import { LoggerService } from '@base/core/services/logger.service';
import { MomentModule } from 'ngx-moment';
import { PublicUser } from './core/services/public-user.service';
import { PushService } from '@base/core/services/push.service';
import { RouteReuseStrategy } from '@angular/router';
import { SentryErrorHandler } from '@base/core/sentry.error-handler';
import { ServiceWorkerModule } from '@angular/service-worker';
import { SettingsTabsPage } from '@base/pages/settings/settings-tabs/settings-tabs.page';
import { SharedModule } from '@base/shared/shared.module';
import { SocialSharing } from '@ionic-native/social-sharing/ngx';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TwitterConnect } from '@ionic-native/twitter-connect/ngx';
import { UserAgent } from '@ionic-native/user-agent/ngx';
import { UserService } from '@base/core/services/user.service';
import { UserTabsPage } from '@base/pages/user/user-tabs/user-tabs.page';
import { environment } from '@environment';
import { setAppInjector } from '@base/core/app.injector';

export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export function hasShadowDOM() {
  return !!(document && document.head && document.head.attachShadow);
}

const ERROR_HANDLER = environment.production ? SentryErrorHandler : ErrorHandler;

@NgModule({
  declarations: [AppComponent, CategoryTabsPage, HomeTabsPage, SettingsTabsPage, UserTabsPage],
  imports: [
    AngularFireModule.initializeApp({
      apiKey: '***REDACTED-SECRET***',
      authDomain: 'video-blobs.firebaseapp.com',
      databaseURL: 'https://video-blobs.firebaseio.com',
      projectId: 'video-blobs',
      storageBucket: 'video-blobs.appspot.com',
      messagingSenderId: '486645527249',
      appId: '1:486645527249:web:4c2480196f889768',
      measurementId: 'G-2KTS5XFSGN'
    }),
    AngularFireAuthModule,
    AngularFireFunctionsModule,
    AngularFireMessagingModule,
    AngularFirestoreModule,
    AngularFireStorageModule,
    BrowserModule.withServerTransition({ appId: 'serverApp' }),
    BrowserAnimationsModule,
    HttpClientModule,
    IonicModule.forRoot({
      animated: hasShadowDOM()
    }),
    IonicStorageModule.forRoot(),
    MomentModule,
    ServiceWorkerModule.register('sw.js', {
      enabled: environment.features.serviceWorker
    }),
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient]
      }
    }),
    AppRoutingModule,
    SharedModule
  ],
  providers: [
    AppAvailability,
    Facebook,
    Firebase,
    GooglePlus,
    LaunchReview,
    PublicUser,
    PushService,
    SocialSharing,
    SplashScreen,
    StatusBar,
    TwitterConnect,
    UserAgent,
    UserService,
    { provide: ErrorHandler, useClass: ERROR_HANDLER },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: HAMMER_LOADER, useValue: () => new Promise(() => {}) },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: 'Window', useValue: window }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(injector: Injector, logger: LoggerService) {
    setAppInjector(injector, logger);
  }
}
