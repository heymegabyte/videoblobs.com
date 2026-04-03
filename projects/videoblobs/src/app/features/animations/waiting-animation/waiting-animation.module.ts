import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { WaitingAnimationComponent } from '@base/features/animations/waiting-animation/waiting-animation.component';

@NgModule({
  declarations: [WaitingAnimationComponent],
  exports: [WaitingAnimationComponent],
  imports: [CommonModule, TranslateModule]
})
export class WaitingAnimationModule {}
