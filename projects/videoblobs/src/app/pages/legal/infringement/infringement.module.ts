import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { InfringementPage } from '@base/pages/legal/infringement/infringement.page';
import { LegalSharedModule } from '@base/features/legal/legal-shared.module';
import { SharedModule } from '@base/shared/shared.module';

const routes: Routes = [
  {
    path: '',
    component: InfringementPage
  }
];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, LegalSharedModule, RouterModule.forChild(routes), SharedModule],
  declarations: [InfringementPage]
})
export class InfringementPageModule {}
