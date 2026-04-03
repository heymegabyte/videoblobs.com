import { BehaviorSubject, Observable } from 'rxjs';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { OfflineThread, TrackingCategory, TrackingEvent } from '@base/constants';
import { filter, flatMap, map, mergeMap, scan, tap, throttleTime } from 'rxjs/operators';

import { AngularFireAuth } from '@angular/fire/auth';
import { AngularFirestore } from '@angular/fire/firestore';
import { AuthService } from '@base/core/services/auth.service';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { ComponentService } from '@base/core/services/component.service';
import { HistoryItem } from '@base/pages/settings/security/components/history-item/history-item.model';
import { LoggerService } from '@base/core/services/logger.service';
import { Offline } from '@base/core/decorators/offline.decorator';
import { SettingsTabsPage } from '@base/pages/settings/settings-tabs/settings-tabs.page';
import { ShareService } from '@base/core/services/share.service';
import { TrackPage } from '@base/core/decorators/tracking.decorator';
import { TrackingService } from '@base/core/services/tracking.service';
import { TranslateService } from '@ngx-translate/core';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

@Component({
  selector: 'app-settings-security',
  templateUrl: 'settings-security.page.html',
  styleUrls: ['settings-security.page.scss']
})
@TrackPage('Settings - Security')
export class SettingsSecurityPage extends SettingsTabsPage implements OnDestroy, OnInit {
  @ViewChild(CdkVirtualScrollViewport, { static: false }) private viewport: CdkVirtualScrollViewport;
  public deleteError: string;
  public gettingBatch = true;
  public history = [];
  private historyEnd = false;
  public infinite: Observable<any[]>;
  private offset = new BehaviorSubject(9999999999999999999999);
  public passwordError: string;
  public passwordForm: FormGroup;
  public passwordForm$;
  public submitInProgress = false;
  public user = User;

  constructor(
    private afAuth: AngularFireAuth,
    public authService: AuthService,
    public components: ComponentService,
    private db: AngularFirestore,
    private formBuilder: FormBuilder,
    private logger: LoggerService,
    public share: ShareService,
    private track: TrackingService,
    public translate: TranslateService,
    public utils: Util
  ) {
    super(translate);
    this.passwordForm = this.formBuilder.group({
      password: ['', this.validators.password]
    });
    const batchMap = this.offset.pipe(
      throttleTime(500),
      mergeMap(n => this.getBatch(n)),
      scan((acc, batch) => {
        return { ...acc, ...batch };
      }, {})
    );
    this.infinite = batchMap.pipe(
      map(v => {
        const arr: any = Object.values(v);
        for (const item of arr) {
          if (Util.isToday(item.ts)) {
            item.isToday = true;
          } else if (Util.isYesterday(item.ts)) {
            item.isYesterday = true;
          } else if (Util.isSameYear(item.ts)) {
            item.isSameYear = true;
          } else {
            item.isOld = true;
          }
        }
        this.gettingBatch = false;
        const sortedByTime = arr.sort((a, b) => (a.ts < b.ts ? 1 : -1));
        this.logger.debug('History items:', sortedByTime);
        return sortedByTime;
      })
    );
  }

  ngOnInit() {
    this.passwordForm$ = this.passwordForm.valueChanges.subscribe(() =>
      this.onValueChanged(this.passwordForm, 'password')
    );
  }

  public async changePassword() {
    if (!User.uid || !this.passwordForm.valid || this.passwordError || this.submitInProgress) {
      await this.utils.formErrorMessage(!this.passwordForm.valid, this.passwordError, this.submitInProgress, !User.uid);
    } else {
      try {
        await this._changePassword(this.password.value);
      } catch (e) {
        const error = await this.logger.handleFirebaseError(e);
        this.passwordError = error;
      }
    }
  }

  @Offline('Offline.ChangePassword', true, null, null, OfflineThread.Authentication)
  private async _changePassword(password: string) {
    const user = this.afAuth.auth.currentUser;
    await user.updatePassword(password);
    this.track.event(
      TrackingEvent.PasswordChanged,
      {
        event_category: TrackingCategory.Settings,
        event_label: User.slug
      },
      true
    );
    User.provider.email = true;
    await this.components.toast('SettingsPage.SuccessfullyChangedPassword');
  }

  public async deleteAccount() {
    const yes = await this.translate.get('Yes').toPromise();
    const title = await this.translate.get('SettingsPage.DeleteAlertTitle').toPromise();
    const message = await this.translate.get('SettingsPage.DeleteAlertMessage').toPromise();
    const cancel = await this.translate.get('Cancel').toPromise();
    await this.components.alert({
      buttons: [
        {
          callback: async () => {
            await this._deleteAccount();
          },
          text: yes
        },
        {
          callback: () => {},
          text: cancel,
          role: 'cancel'
        }
      ],
      title: title,
      message: message
    });
  }

  @Offline('Offline.DeleteAccount', true, null, false, OfflineThread.Authentication, 0, true)
  private async _deleteAccount() {
    try {
      await this.db
        .collection('users')
        .doc(User.uid)
        .delete();
      const user = this.afAuth.auth.currentUser;
      await user.delete();
      this.track.event(TrackingEvent.AccountDeleted, {
        event_category: TrackingCategory.Settings,
        event_label: User.slug
      });
      this.components.toast('SettingsPage.DeleteConfirmedMessage');
    } catch (e) {
      const error = await this.logger.handleFirebaseError(e);
      this.deleteError = error;
    }
  }

  private getBatch(offset) {
    this.gettingBatch = true;
    return this.afAuth.authState.pipe(
      filter(value => !!value),
      flatMap(user => {
        return this.db
          .collection('users')
          .doc(user.uid)
          .collection('history', ref =>
            ref
              .orderBy('time', 'desc')
              .startAfter(offset)
              .limit(environment.limits.history)
          )
          .snapshotChanges()
          .pipe(
            tap(arr => (arr.length && arr.length !== environment.limits.history ? null : (this.historyEnd = true))),
            map(arr => {
              return arr.reduce((acc, cur) => {
                const id = cur.payload.doc.id;
                const data: any = cur.payload.doc.data();
                data.doc = cur.payload.doc;
                data.id = id;
                const date = new Date(data.time);
                data.sortTime =
                  date.getFullYear() +
                  '-' +
                  Util.addDigitPadding(date.getMonth(), 2) +
                  '-' +
                  Util.addDigitPadding(date.getDate(), 2);
                const item = new HistoryItem(data, this.translate);
                return { ...acc, [id]: item };
              }, {});
            })
          );
      })
    );
  }

  public nextBatch(e, items) {
    if (this.historyEnd) {
      return;
    }
    const startAfter = items[items.length - 1].doc;
    const end = this.viewport.getRenderedRange().end;
    const total = this.viewport.getDataLength();
    if (end === total) {
      this.offset.next(startAfter);
    }
  }

  public get password() {
    return this.passwordForm.get('password');
  }

  public trackByIndex(i) {
    return i;
  }

  ngOnDestroy() {}
}
