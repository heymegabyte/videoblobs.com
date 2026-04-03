import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { LegalSharedModule } from '@base/features/legal/legal-shared.module';
import { SharedModule } from '@base/shared/shared.module';
import { TermsPage } from '@base/pages/legal/terms/terms.page';

const routes: Routes = [
  {
    path: '',
    component: TermsPage
  }
];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, LegalSharedModule, RouterModule.forChild(routes), SharedModule],
  declarations: [TermsPage]
})
export class TermsPageModule {}
