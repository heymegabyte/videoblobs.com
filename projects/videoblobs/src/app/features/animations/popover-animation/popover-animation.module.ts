import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { PopoverAnimationComponent } from '@base/features/animations/popover-animation/popover-animation.component';

@NgModule({
  declarations: [PopoverAnimationComponent],
  exports: [PopoverAnimationComponent],
  imports: [CommonModule]
})
export class PopoverAnimationModule {}
