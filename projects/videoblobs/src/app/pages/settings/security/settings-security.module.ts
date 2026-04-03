import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { HistoryItemComponent } from '@base/pages/settings/security/components/history-item/history-item.component';
import { SettingsSecurityPage } from '@base/pages/settings/security/settings-security.page';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule,
    RouterModule.forChild([{ path: '', component: SettingsSecurityPage }]),
    ScrollingModule,
    SharedModule
  ],
  declarations: [HistoryItemComponent, SettingsSecurityPage]
})
export class SettingsSecurityPageModule {}
