import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { BearAnimationComponent } from '@base/features/animations/bear-animation/bear-animation.component';
import {
  BearAnimationPeekabooContainerComponent,
  BearAnimationPeekabooDirective
} from './bear-animation-peekaboo.directive';

@NgModule({
  declarations: [BearAnimationComponent, BearAnimationPeekabooContainerComponent, BearAnimationPeekabooDirective],
  exports: [BearAnimationComponent, BearAnimationPeekabooDirective],
  imports: [CommonModule],
  entryComponents: [BearAnimationComponent, BearAnimationPeekabooContainerComponent]
})
export class BearAnimationModule {}
