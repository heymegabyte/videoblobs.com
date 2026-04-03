import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { LegalSharedModule } from '@base/features/legal/legal-shared.module';
import { PrivacyPolicyPage } from '@base/pages/legal/privacy-policy/privacy-policy.page';
import { SharedModule } from '@base/shared/shared.module';

const routes: Routes = [
  {
    path: '',
    component: PrivacyPolicyPage
  }
];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, LegalSharedModule, RouterModule.forChild(routes), SharedModule],
  declarations: [PrivacyPolicyPage]
})
export class PrivacyPolicyPageModule {}
