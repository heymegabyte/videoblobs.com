import { NgModule } from '@angular/core';

import { LegalContactComponent } from '@base/features/legal/legal-contact/legal-contact.component';
import { RouteTransformerDirective } from '@base/features/legal/route-transformer.directive';
import { SharedModule } from '@base/shared/shared.module';

@NgModule({
  declarations: [LegalContactComponent, RouteTransformerDirective],
  imports: [SharedModule],
  exports: [LegalContactComponent, RouteTransformerDirective]
})
export class LegalSharedModule {}
