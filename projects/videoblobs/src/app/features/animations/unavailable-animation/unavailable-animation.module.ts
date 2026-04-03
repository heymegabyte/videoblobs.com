import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { UnavailableAnimationComponent } from '@base/features/animations/unavailable-animation/unavailable-animation.component';

@NgModule({
  declarations: [UnavailableAnimationComponent],
  exports: [UnavailableAnimationComponent],
  imports: [CommonModule]
})
export class UnavailableAnimationModule {}
