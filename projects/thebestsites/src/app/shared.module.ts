import { ScrollingModule } from '@angular/cdk/scrolling';
// import { ScrollingModule as ExperimentalScrollingModule } from '@angular/cdk-experimental/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { LocalizeRouterModule } from 'localize-router';

import { AdComponent } from './components/ad/ad.component';
import { AdTakeoverComponent } from './components/ad-takeover/ad-takeover.component';
import { AnimationPopoverComponent } from './components/animation-popover/animation-popover.component';
import { ComingSoonComponent } from './components/coming-soon/coming-soon.component';
import { CropImageModalComponent } from './components/crop-image-modal/crop-image-modal.component';
import { ErrorMessageComponent } from './components/error-message/error-message.component';
import { FeedbackModalComponent } from './components/feedback-modal/feedback-modal.component';
import { FollowersModalComponent } from './components/followers-modal/followers-modal.component';
import { FollowingModalComponent } from './components/following-modal/following-modal.component';
import { LegalContactComponent } from './components/legal-contact/legal-contact.component';
import { LinkEmailModalComponent } from './components/link-email-modal/link-email-modal.component';
import { LoggedOutBannerComponent } from './components/logged-out-banner/logged-out-banner.component';
import { LoginModalComponent } from './components/login-modal/login-modal.component';
import { MatchHeightDirective } from './directives/match-height.directive';
import { MiniPlayerDirective } from './directives/mini-player.directive';
import { MoreOptionsPopoverComponent } from './components/more-options-popover/more-options-popover.component';
import { NumberSuffixPipe } from './pipes/number-suffix.pipe';
import { PageTitlebarComponent } from './components/page-titlebar/page-titlebar.component';
import { RouteTransformerDirective } from './directives/route-transformer.directive';
import { SafePipe } from './pipes/safe.pipe';
import { SharePopoverComponent } from './components/share-popover/share-popover.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { UserMenuPopoverComponent } from './components/user-menu-popover/user-menu-popover.component';
import { VideoListingComponent } from './components/video-listing/video-listing.component';
import { VideoPopoverComponent } from './components/video-popover/video-popover.component';
import { VideoResultComponent } from './components/video-result/video-result.component';
import { VideoStatsComponent } from './components/video-stats/video-stats.component';
import { WaitingAnimationComponent } from './components/waiting-animation/waiting-animation.component';

@NgModule({
    declarations: [
        AdComponent,
        AdTakeoverComponent,
        AnimationPopoverComponent,
        ComingSoonComponent,
        CropImageModalComponent,
        ErrorMessageComponent,
        FeedbackModalComponent,
        FollowersModalComponent,
        FollowingModalComponent,
        LegalContactComponent,
        LinkEmailModalComponent,
        LoggedOutBannerComponent,
        LoginModalComponent,
        MatchHeightDirective,
        MiniPlayerDirective,
        MoreOptionsPopoverComponent,
        NumberSuffixPipe,
        PageTitlebarComponent,
        RouteTransformerDirective,
        SafePipe,
        SharePopoverComponent,
        ToolbarComponent,
        UserMenuPopoverComponent,
        VideoListingComponent,
        VideoPopoverComponent,
        VideoResultComponent,
        VideoStatsComponent,
        WaitingAnimationComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        LocalizeRouterModule,
        MatProgressBarModule,
        MatTooltipModule,
        ReactiveFormsModule,
        RouterModule,
        ScrollingModule,
        // ExperimentalScrollingModule,
        TranslateModule
    ],
    exports: [
        AdComponent,
        AdTakeoverComponent,
        AnimationPopoverComponent,
        ComingSoonComponent,
        ErrorMessageComponent,
        LegalContactComponent,
        LocalizeRouterModule,
        LoggedOutBannerComponent,
        MatProgressBarModule,
        MatTooltipModule,
        MiniPlayerDirective,
        NumberSuffixPipe,
        PageTitlebarComponent,
        RouteTransformerDirective,
        SafePipe,
        ToolbarComponent,
        TranslateModule,
        VideoListingComponent,
        VideoStatsComponent,
        WaitingAnimationComponent
    ],
    entryComponents: [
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
export class SharedModule { }
