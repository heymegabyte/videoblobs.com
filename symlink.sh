#!/bin/bash
copy_src_components() {
    #ln -s ../../../../shared/app/components/ad ad
    #ln -s ../../../../shared/app/components/ad-takeover ad-takeover
    #ln -s ../../../../shared/app/components/animation-popover animation-popover
    #ln -s ../../../../shared/app/components/coming-soon coming-soon
    #ln -s ../../../../shared/app/components/crop-image-modal crop-image-modal
    #ln -s ../../../../shared/app/components/error-message error-message
    #ln -s ../../../../shared/app/components/feedback-modal feedback-modal
    #ln -s ../../../../shared/app/components/followers-modal followers-modal
    #ln -s ../../../../shared/app/components/following-modal following-modal
    #ln -s ../../../../shared/app/components/history-item history-item
    #ln -s ../../../../shared/app/components/legal-contact legal-contact
    #ln -s ../../../../shared/app/components/link-email-modal link-email-modal
    #ln -s ../../../../shared/app/components/logged-out-banner logged-out-banner
    #ln -s ../../../../shared/app/components/login-modal login-modal
    #ln -s ../../../../shared/app/components/more-options-popover more-options-popover
    #ln -s ../../../../shared/app/components/page-titlebar page-titlebar
    #ln -s ../../../../shared/app/components/share-popover share-popover
    #ln -s ../../../../shared/app/components/toolbar toolbar
    #ln -s ../../../../shared/app/components/user-menu-popover user-menu-popover
    # ln -s ../../../../shared/app/components/waiting-animation waiting-animation
    # ln -s ../../../../shared/app/components/comments
    # ln -s ../../../../shared/app/components/comment
    #ln -s ../../../../shared/app/components/comment-options-popover
    ln -s ../../../../shared/app/components/comment-card
    ln -s ../../../../shared/app/components/comment-sort-popover
}

copy_src_constants() {
    # ln -s ../../../../shared/app/constants/avatars.constant.ts
    #ln -s ../../../../shared/app/constants/browser.constant.ts
    #ln -s ../../../../shared/app/constants/icons.constant.ts
    #ln -s ../../../../shared/app/constants/page-events.constant.ts
    #ln -s ../../../../shared/app/constants/providers.constant.ts
    #ln -s ../../../../shared/app/constants/push.constant.ts
    #ln -s ../../../../shared/app/constants/preference.constant.ts
    #cd ..
    ln -s ../../../shared/app/constants.ts
}

copy_src_directives() {
    ln -s ../../../../shared/app/directives/match-height.directive.ts
    ln -s ../../../../shared/app/directives/route-transformer.directive.ts
}

copy_src_models() {
    # ln -s ../../../../shared/app/models/action-sheet.model.ts
    # ln -s ../../../../shared/app/models/app-notification.model.ts
    # ln -s ../../../../shared/app/models/bookmark.model.ts
    # ln -s ../../../../shared/app/models/history-item.model.ts
    # ln -s ../../../../shared/app/models/media-item.model.ts
    # ln -s ../../../../shared/app/models/meta-object.model.ts
    # ln -s ../../../../shared/app/models/public-user.model.ts
    # ln -s ../../../../shared/app/models/share.model.ts
    # ln -s ../../../../shared/app/models/short-link.model.ts
    # ln -s ../../../../shared/app/models/user-base.model.ts
    ln -s ../../../../shared/app/models/chat-message.model.ts
}

copy_src_pages() {
    cd copyright
    ln -s ../../../../../shared/app/pages/copyright/copyright.page.html
    ln -s ../../../../../shared/app/pages/copyright/copyright.page.scss
    ln -s ../../../../../shared/app/pages/copyright/copyright.page.ts
    cd ..
    cd infringement
    ln -s ../../../../../shared/app/pages/infringement/infringement.page.html
    ln -s ../../../../../shared/app/pages/infringement/infringement.page.scss
    ln -s ../../../../../shared/app/pages/infringement/infringement.page.ts
    cd ..
    cd privacy-policy
    ln -s ../../../../../shared/app/pages/privacy-policy/privacy-policy.page.html
    ln -s ../../../../../shared/app/pages/privacy-policy/privacy-policy.page.scss
    ln -s ../../../../../shared/app/pages/privacy-policy/privacy-policy.page.ts
    cd ..
    cd settings
    ln -s ../../../../../shared/app/pages/settings/settings-tabs
    cd customize
    ln -s ../../../../../../shared/app/pages/settings/customize/settings-customize.page.html
    ln -s ../../../../../../shared/app/pages/settings/customize/settings-customize.page.scss
    ln -s ../../../../../../shared/app/pages/settings/customize/settings-customize.page.ts
    cd ..
    cd general
    ln -s ../../../../../../shared/app/pages/settings/general/settings-general.page.html
    ln -s ../../../../../../shared/app/pages/settings/general/settings-general.page.scss
    ln -s ../../../../../../shared/app/pages/settings/general/settings-general.page.ts
    cd ..
    cd security
    ln -s ../../../../../../shared/app/pages/settings/security/settings-security.page.html
    ln -s ../../../../../../shared/app/pages/settings/security/settings-security.page.scss
    ln -s ../../../../../../shared/app/pages/settings/security/settings-security.page.ts
    cd ..
    cd ..
    cd terms
    ln -s ../../../../../shared/app/pages/terms/terms.page.html
    ln -s ../../../../../shared/app/pages/terms/terms.page.scss
    ln -s ../../../../../shared/app/pages/terms/terms.page.ts
}

copy_src_pipes() {
    #ln -s ../../../../shared/app/pipes/linkify.pipe.ts linkify.pipe.ts
    #ln -s ../../../../shared/app/pipes/number-suffix.pipe.ts number-suffix.pipe.ts
    #ln -s ../../../../shared/app/pipes/safe.pipe.ts safe.pipe.ts
    #ln -s ../../../../shared/app/pipes/from-now.pipe.ts from-now.pipe.ts
    ln -s ../../../../shared/app/pipes/comment-sort.pipe.ts comment-sort.pipe.ts
}

copy_src_services() {
    # ln -s ../../../../shared/app/services/ad.service.ts
    # ln -s ../../../../shared/app/services/auth.service.ts
    # ln -s ../../../../shared/app/services/auth-interceptor.service.ts
    # ln -s ../../../../shared/app/services/bookmark.service.ts
    # ln -s ../../../../shared/app/services/cache.service.ts
    # ln -s ../../../../shared/app/services/components.service.ts
    # ln -s ../../../../shared/app/services/data.service.ts
    # ln -s ../../../../shared/app/services/date.service.ts
    # ln -s ../../../../shared/app/services/favorite.service.ts
    # ln -s ../../../../shared/app/services/follower.service.ts
    # ln -s ../../../../shared/app/services/following.service.ts
    # ln -s ../../../../shared/app/services/image.service.ts
    # ln -s ../../../../shared/app/services/logger.service.ts
    # ln -s ../../../../shared/app/services/meta.service.ts
    # ln -s ../../../../shared/app/services/notification.service.ts
    # ln -s ../../../../shared/app/services/offline.service.ts
    # ln -s ../../../../shared/app/services/playlist.service.ts
    # ln -s ../../../../shared/app/services/preference-toggle.service.ts
    # ln -s ../../../../shared/app/services/search.service.ts
    # ln -s ../../../../shared/app/services/share.service.ts
    # ln -s ../../../../shared/app/services/tracking.service.ts
    # ln -s ../../../../shared/app/services/utils.service.ts
    # ln -s ../../../../shared/app/services/validator.service.ts
    # ln -s ../../../../shared/app/services/email
    # ln -s ../../../../shared/app/services/user
    # ln -s ../../../../shared/app/services/comment.service.ts
    ln -s ../../../../shared/app/services/language.service.ts
}

copy_src_utils() {
    #ln -s ../../../../shared/app/utils/app.injector.ts
    #ln -s ../../../../shared/app/utils/form.base.ts
    #ln -s ../../../../shared/app/utils/legal-page.base.ts
    #ln -s ../../../../shared/app/utils/listing-page.base.ts
    #ln -s ../../../../shared/app/utils/log.decorator.ts
    #ln -s ../../../../shared/app/utils/memoize.decorator.ts
    #ln -s ../../../../shared/app/utils/network.plugin.ts
    #ln -s ../../../../shared/app/utils/offline.decorator.ts
    #ln -s ../../../../shared/app/utils/popover.base.ts
    #ln -s ../../../../shared/app/utils/throttle.decorator.ts
    #ln -s ../../../../shared/app/utils/timeout.decorator.ts
    #ln -s ../../../../shared/app/utils/tracking.decorator.ts
    #ln -s ../../../../shared/app/utils/user-page.base.ts
    #ln -s ../../../../shared/app/utils/sentry.error-handler.ts
    ln -s ../../../../shared/app/utils/must-log-in.decorator.ts
}

cd projects/videoblobs/src/app/components
#copy_src_components
cd ../constants
copy_src_constants
cd ../directives
#copy_src_directives
cd ../models
#copy_src_models
cd ../pages
#copy_src_pages
cd ../pipes
#copy_src_pipes
cd ../services
#copy_src_services
cd ../utils
#copy_src_utils
cd ../../environments
# ln -s ../../../shared/environments/environment.default.ts
cd ..
#ln -s ../../shared/main.ts
#ln -s ../../shared/polyfills.ts