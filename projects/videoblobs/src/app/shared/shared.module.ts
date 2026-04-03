import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { A11yModule } from '@angular/cdk/a11y';
import { AdComponent } from '@base/shared/ad/ad.component';
import { AdTakeoverComponent } from './ad-takeover/ad-takeover.component';
import { BadgeWidgetComponent } from '@base/shared/badge-widget/badge-widget.component';
import { BearAnimationModule } from '@base/features/animations/bear-animation/bear-animation.module';
import { CallToActionNoteComponent } from '@base/shared/cta-note/cta-note.component';
import { ClickOutsideDirective } from '@base/shared/directives/click-outside.directive';
import { CommentOptionsPopoverComponent } from '@base/shared/popovers/comment-options-popover/comment-options-popover.component';
import { CommentSortPopoverComponent } from '@base/shared/popovers/comment-sort-popover/comment-sort-popover.component';
import { CommonModule } from '@angular/common';
import { CropImageModalComponent } from '@base/shared/modals/crop-image-modal/crop-image-modal.component';
import { EnableChildTabIndexDirective } from '@base/shared/directives/enable-child-tabindex.directive';
import { ErrorMessageComponent } from '@base/shared/error-message/error-message.component';
import { FeedbackModalComponent } from '@base/shared/modals/feedback-modal/feedback-modal.component';
import { FollowersModalComponent } from '@base/shared/modals/followers-modal/followers-modal.component';
import { FollowingModalComponent } from '@base/shared/modals/following-modal/following-modal.component';
import { IonicModule } from '@ionic/angular';
import { LinkEmailModalComponent } from '@base/shared/modals/link-email-modal/link-email-modal.component';
import { LocalizeRouterModule } from 'localize-router';
import { LoggedOutBannerComponent } from '@base/shared/logged-out-banner/logged-out-banner.component';
import { LoginModalComponent } from '@base/shared/modals/login-modal/login-modal.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatchHeightDirective } from '@base/shared/directives/match-height.directive';
import { MiniPlayerComponent } from '@base/shared/mini-player/mini-player.component';
import { MiniPlayerDirective } from '@base/shared/mini-player/mini-player.directive';
import { ModalLegalFooterComponent } from '@base/shared/modal-legal-footer/modal-legal-footer.component';
import { MoreOptionsPopoverComponent } from '@base/shared/popovers/more-options-popover/more-options-popover.component';
import { NgModule } from '@angular/core';
import { PageTitlebarComponent } from '@base/shared/page-titlebar/page-titlebar.component';
import { PopoverAnimationModule } from '@base/features/animations/popover-animation/popover-animation.module';
import { RouterModule } from '@angular/router';
import { SafePipe } from '@base/shared/safe.pipe';
import { SharePopoverComponent } from '@base/shared/popovers/share-popover/share-popover.component';
import { SideMenuComponent } from '@base/shared/side-menu/side-menu.component';
import { SiteSwitcherComponent } from '@base/shared/site-switcher/site-switcher.component';
import { StarRatingComponent } from '@base/shared/star-rating/star-rating.component';
import { TextMaskDirective } from '@base/shared/directives/text-mask.directive';
import { ToolbarComponent } from '@base/shared/toolbar/toolbar.component';
import { TooltipDirective } from '@base/shared/directives/tooltip.directive';
import { TranslateModule } from '@ngx-translate/core';
import { UserMenuPopoverComponent } from '@base/shared/popovers/user-menu-popover/user-menu-popover.component';
import { VideoPopoverComponent } from '@base/shared/popovers/video-popover/video-popover.component';

@NgModule({
  declarations: [
    AdComponent,
    AdTakeoverComponent,
    BadgeWidgetComponent,
    CallToActionNoteComponent,
    ClickOutsideDirective,
    CommentOptionsPopoverComponent,
    CommentSortPopoverComponent,
    CropImageModalComponent,
    EnableChildTabIndexDirective,
    ErrorMessageComponent,
    FeedbackModalComponent,
    FollowersModalComponent,
    FollowingModalComponent,
    LinkEmailModalComponent,
    LoggedOutBannerComponent,
    LoginModalComponent,
    MatchHeightDirective,
    MiniPlayerComponent,
    MiniPlayerDirective,
    ModalLegalFooterComponent,
    MoreOptionsPopoverComponent,
    PageTitlebarComponent,
    SafePipe,
    SharePopoverComponent,
    SideMenuComponent,
    SiteSwitcherComponent,
    StarRatingComponent,
    TextMaskDirective,
    ToolbarComponent,
    TooltipDirective,
    UserMenuPopoverComponent,
    VideoPopoverComponent
  ],
  imports: [
    A11yModule,
    BearAnimationModule,
    CommonModule,
    FormsModule,
    IonicModule,
    LocalizeRouterModule,
    MatProgressBarModule,
    MatTooltipModule,
    PopoverAnimationModule,
    ReactiveFormsModule,
    RouterModule,
    TranslateModule
  ],
  exports: [
    A11yModule,
    AdComponent,
    AdTakeoverComponent,
    BadgeWidgetComponent,
    CallToActionNoteComponent,
    ClickOutsideDirective,
    CommonModule,
    EnableChildTabIndexDirective,
    ErrorMessageComponent,
    FormsModule,
    IonicModule,
    LocalizeRouterModule,
    LoggedOutBannerComponent,
    MatProgressBarModule,
    MatTooltipModule,
    MiniPlayerComponent,
    MiniPlayerDirective,
    ModalLegalFooterComponent,
    PageTitlebarComponent,
    PopoverAnimationModule,
    ReactiveFormsModule,
    RouterModule,
    SafePipe,
    SideMenuComponent,
    SiteSwitcherComponent,
    StarRatingComponent,
    TextMaskDirective,
    ToolbarComponent,
    TooltipDirective,
    TranslateModule
  ],
  entryComponents: [
    CommentOptionsPopoverComponent,
    CommentSortPopoverComponent,
    CropImageModalComponent,
    FeedbackModalComponent,
    FollowersModalComponent,
    FollowingModalComponent,
    LinkEmailModalComponent,
    LoginModalComponent,
    MoreOptionsPopoverComponent,
    SharePopoverComponent,
    UserMenuPopoverComponent,
    VideoPopoverComponent
  ]
})
export class SharedModule {}
