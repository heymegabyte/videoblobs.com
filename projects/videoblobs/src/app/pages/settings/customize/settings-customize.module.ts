import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { SettingsCustomizePage } from '@base/pages/settings/customize/settings-customize.page';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: SettingsCustomizePage }]),
    SharedModule
  ],
  declarations: [SettingsCustomizePage]
})
export class SettingsCustomizePageModule {}
