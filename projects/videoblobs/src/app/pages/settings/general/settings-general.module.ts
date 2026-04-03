import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { LocalizeRouterModule } from 'localize-router';

import { SettingsGeneralPage } from '@base/pages/settings/general/settings-general.page';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LocalizeRouterModule,
    ReactiveFormsModule,
    RouterModule.forChild([{ path: '', component: SettingsGeneralPage }]),
    SharedModule
  ],
  declarations: [SettingsGeneralPage]
})
export class SettingsGeneralPageModule {}
