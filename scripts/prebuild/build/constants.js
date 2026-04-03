"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var AppReviewType;
(function (AppReviewType) {
    AppReviewType["Facebook"] = "Facebook";
    AppReviewType["Google"] = "Google";
    AppReviewType["iTunes"] = "iTunes";
    AppReviewType["PlayStore"] = "Play Store";
})(AppReviewType = exports.AppReviewType || (exports.AppReviewType = {}));
var AppStatusCode;
(function (AppStatusCode) {
    AppStatusCode["CommentDelete"] = "comment-delete";
    AppStatusCode["CommentEdit"] = "comment-edit";
    AppStatusCode["CommentPost"] = "comment-post";
    AppStatusCode["EmailDelete"] = "email-delete";
    AppStatusCode["EmailGroupAdd"] = "email-group-add";
    AppStatusCode["EmailGroupRemove"] = "email-group-remove";
    AppStatusCode["EmailMergeFields"] = "email-merge-fields";
    AppStatusCode["EmailSubscribe"] = "email-subscribe";
    AppStatusCode["EmailTagAdd"] = "email-tag-add";
    AppStatusCode["EmailTagRemove"] = "email-tag-remove";
    AppStatusCode["EmailUnknownError"] = "unknown-email-error";
    AppStatusCode["EmailUnsubscribe"] = "email-unsubscribe";
    AppStatusCode["EmailUpdate"] = "email-update";
    AppStatusCode["InvalidToken"] = "invalid-token";
    AppStatusCode["MetadataFailure"] = "metadata-failure";
    AppStatusCode["MissingData"] = "missing-data";
    AppStatusCode["PushSubscribe"] = "push-subscribe";
    AppStatusCode["PushUnsubscribe"] = "push-unsubscribe";
    AppStatusCode["Success"] = "success";
})(AppStatusCode = exports.AppStatusCode || (exports.AppStatusCode = {}));
exports.Avatars = Array.from({ length: 24 }, (v, k) => '/assets/avatars/funny-' + (k + 1) + '.png');
var BookmarkProvider;
(function (BookmarkProvider) {
    BookmarkProvider["AddThis"] = "AddThis";
    BookmarkProvider["Evernote"] = "Evernote";
    BookmarkProvider["FlipBoard"] = "FlipBoard";
    BookmarkProvider["Instapaper"] = "Instapaper";
    BookmarkProvider["Pinterest"] = "Pinterest";
    BookmarkProvider["Pocket"] = "Pocket";
})(BookmarkProvider = exports.BookmarkProvider || (exports.BookmarkProvider = {}));
exports.Browser = {
    notifications: {
        chrome: {
            en: 'chrome://settings/content/notifications'
        }
    }
};
var Category;
(function (Category) {
    Category["FilmAnimation"] = "Film & Animation";
    Category["AutosVehicles"] = "Autos & Vehicles";
    Category["Music"] = "Music";
    Category["PetsAnimals"] = "Pets & Animals";
    Category["Sports"] = "Sports";
    Category["TravelEvents"] = "Travel & Events";
    Category["Gaming"] = "Gaming";
    Category["PeopleBlogs"] = "People & Blogs";
    Category["Comedy"] = "Comedy";
    Category["Entertainment"] = "Entertainment";
    Category["NewsPolitics"] = "News & Politics";
    Category["HowToStyle"] = "How-To & Style";
    Category["Education"] = "Education";
    Category["ScienceTechnology"] = "Science & Technology";
    Category["NonProfitsActivism"] = "Non-Profits & Activism";
})(Category = exports.Category || (exports.Category = {}));
exports.Categories = [
    {
        icon: 'film',
        id: '1',
        slug: 'film-animation',
        title: Category.FilmAnimation
    },
    {
        icon: 'car',
        id: '2',
        slug: 'autos-vehicles',
        title: Category.AutosVehicles
    },
    {
        icon: 'musical-notes',
        id: '10',
        slug: 'music',
        title: Category.Music
    },
    {
        icon: 'paw',
        id: '15',
        slug: 'pets-animals',
        title: Category.PetsAnimals
    },
    {
        icon: 'football',
        id: '17',
        slug: 'sports',
        title: Category.Sports
    },
    {
        icon: 'airplane',
        id: '19',
        slug: 'travel-events',
        title: Category.TravelEvents
    },
    {
        icon: 'logo-game-controller-b',
        id: '20',
        slug: 'gaming',
        title: Category.Gaming
    },
    {
        icon: 'contacts',
        id: '22',
        slug: 'people-blogs',
        title: Category.PeopleBlogs
    },
    {
        icon: 'happy',
        id: '23',
        slug: 'comedy',
        title: Category.Comedy
    },
    {
        icon: 'heart',
        id: '24',
        slug: 'entertainment',
        title: Category.Entertainment
    },
    {
        icon: 'paper',
        id: '25',
        slug: 'news-politics',
        title: Category.NewsPolitics
    },
    {
        icon: 'help-circle',
        id: '26',
        slug: 'how-to-style',
        title: Category.HowToStyle
    },
    {
        icon: 'book',
        id: '27',
        slug: 'education',
        title: Category.Education
    },
    {
        icon: 'flask',
        id: '28',
        slug: 'science-technology',
        title: Category.ScienceTechnology
    },
    {
        slug: 'non-profits-activism',
        id: '29',
        icon: 'medkit',
        title: Category.NonProfitsActivism
    } /*,
      {
          slug: 'movies',
          id: '30',
          icon: 'videocam'
      },
      {
          slug: 'anime-animation',
          id: '31',
          icon: 'photos'
      },
      {
          slug: 'action-adventure',
          id: '32',
          icon: 'jet'
      },
      {
          slug: 'classics',
          id: '33',
          icon: 'star'
      },
      {
          slug: 'documentary',
          id: '35',
          icon: 'information-circle'
      },
      {
          slug: 'drama',
          id: '36',
          icon: 'sad'
      },
      {
          slug: 'family',
          id: '37',
          icon: 'people'
      },
      {
          slug: 'foreign',
          id: '38',
          icon: 'flag'
      },
      {
          slug: 'horror',
          id: '39',
          icon: 'logo-freebsd-devil'
      },
      {
          slug: 'sci-fi-fantasy',
          id: '40',
          icon: 'planet'
      },
      {
          slug: 'thriller',
          id: '41',
          icon: 'bonfire'
      },
      {
          slug: 'shorts',
          id: '42',
          icon: 'clock'
      },
      {
          slug: 'shows',
          id: '43',
          icon: 'logo-youtube'
      },
      {
          slug: 'trailers',
          id: '44',
          icon: 'reverse-camera'
      }*/
];
exports.CategoryIdSlugs = {};
for (const obj of exports.Categories) {
    exports.CategoryIdSlugs[obj.id] = obj.slug;
}
exports.CategoryIdMap = {};
for (const obj of exports.Categories) {
    exports.CategoryIdMap[obj.id] = obj.title;
}
exports.CategoryMap = {};
for (const obj of exports.Categories) {
    exports.CategoryMap[obj.slug] = obj.title;
}
exports.CategoryIcons = {};
for (const obj of exports.Categories) {
    exports.CategoryIcons[obj.slug] = obj.icon;
}
exports.EmailGroups = [
    'following',
    'preferences',
    'trending',
    'all-videos',
    'film-animation',
    'autos-vehicles',
    'music',
    'pets-animals',
    'sports',
    'travel-events',
    'gaming',
    'people-blogs',
    'comedy',
    'entertainment',
    'news-politics',
    'how-to-style',
    'education',
    'science-technology',
    'non-profits-activism'
];
exports.EmailTags = [
    'device-android',
    'device-capacitor',
    'device-cordova',
    'device-desktop',
    'device-electron',
    'device-hybrid',
    'device-ios',
    'device-ipad',
    'device-iphone',
    'device-mobile',
    'device-phablet',
    'device-pwa',
    'feedback-given',
    'follow-facebook',
    'follow-instagram',
    'follow-pinterest',
    'follow-tumblr',
    'follow-twitter',
    'follow-youtube',
    'login-email',
    'login-facebook',
    'login-github',
    'login-google',
    'login-twitter',
    'share-addthis',
    'share-blogger',
    'share-buffer',
    'share-digg',
    'share-email',
    'share-evernote',
    'share-facebook',
    'share-facebook-failure',
    'share-facebook-success',
    'share-flipboard',
    'share-instapaper',
    'share-linkedin',
    'share-pinterest',
    'share-pocket',
    'share-reddit',
    'share-skype',
    'share-telegram',
    'share-tumblr',
    'share-twitter',
    'user-favorites-viewed',
    'user-playlists-viewed',
    'user-settings-viewed'
];
exports.IconMap = {
    AddThis: 'plus',
    Blogger: '/svg/blogger.svg',
    Buffer: 'logo-buffer',
    Digg: '/svg/digg.svg',
    Facebook: 'logo-facebook',
    Email: 'mail',
    Evernote: '/svg/evernote.svg',
    FlipBoard: '/svg/flipboard.svg',
    GitHub: 'logo-github',
    Google: 'logo-google',
    Instagram: 'logo-instagram',
    Instapaper: '/svg/instapaper.svg',
    LinkedIn: 'logo-linkedin',
    Native: 'share',
    Pinterest: 'logo-pinterest',
    Pocket: '/svg/pocket.svg',
    Reddit: 'logo-reddit',
    Skype: 'logo-skype',
    Telegram: '/svg/telegram.svg',
    Tumblr: 'logo-tumblr',
    Twitter: 'logo-twitter',
    YouTube: 'logo-youtube'
};
var InAppNotification;
(function (InAppNotification) {
    InAppNotification["GenericAlert"] = "alert";
    InAppNotification["GenericModal"] = "modal";
    InAppNotification["GenericToast"] = "toast";
})(InAppNotification = exports.InAppNotification || (exports.InAppNotification = {}));
var CommentSort;
(function (CommentSort) {
    CommentSort["Latest"] = "publishTime";
    CommentSort["Rating"] = "rating";
})(CommentSort = exports.CommentSort || (exports.CommentSort = {}));
var DataSort;
(function (DataSort) {
    DataSort["Favorites"] = "favorites";
    DataSort["Finishes"] = "finishes";
    DataSort["Latest"] = "lastUpdated";
    DataSort["Plays"] = "plays";
    DataSort["Popular"] = "views";
    DataSort["Trending"] = "likes";
})(DataSort = exports.DataSort || (exports.DataSort = {}));
exports.DebounceTimes = {
    Favorite: 333,
    IonViewWillEnter: 50,
    MediaFavoriteCountUpdate: 1400,
    UpdateMergeFields: 5000
};
// No spaces
var LoginProvider;
(function (LoginProvider) {
    LoginProvider["Amazon"] = "Amazon";
    LoginProvider["Discord"] = "Discord";
    LoginProvider["Email"] = "Email";
    LoginProvider["Facebook"] = "Facebook";
    LoginProvider["GitHub"] = "GitHub";
    LoginProvider["Google"] = "Google";
    LoginProvider["Instagram"] = "Instagram";
    LoginProvider["LinkedIn"] = "LinkedIn";
    LoginProvider["Microsoft"] = "Microsoft";
    LoginProvider["Mixi"] = "Mixi";
    LoginProvider["Okta"] = "Okta";
    LoginProvider["PayPal"] = "PayPal";
    LoginProvider["Phone"] = "Phone";
    LoginProvider["Pinterest"] = "Pinterest";
    LoginProvider["Reddit"] = "Reddit";
    LoginProvider["Spotify"] = "Spotify";
    LoginProvider["Stripe"] = "Stripe";
    LoginProvider["Tumblr"] = "Tumblr";
    LoginProvider["Twitch"] = "Twitch";
    LoginProvider["Twitter"] = "Twitter";
    LoginProvider["Vimeo"] = "Vimeo";
    LoginProvider["WordPress"] = "WordPress";
    LoginProvider["Yahoo"] = "Yahoo";
})(LoginProvider = exports.LoginProvider || (exports.LoginProvider = {}));
exports.LoginProviderCredential = {
    [LoginProvider.Facebook]: 'https://www.facebook.com',
    [LoginProvider.GitHub]: 'https://github.com',
    [LoginProvider.Google]: 'https://accounts.google.com',
    [LoginProvider.Microsoft]: 'https://login.microsoftonline.com',
    [LoginProvider.Twitter]: 'https://twitter.com',
    [LoginProvider.Yahoo]: 'https://login.yahoo.com'
};
exports.LoginProviderCredentialId = {};
for (const provider in exports.LoginProviderCredential) {
    if (typeof provider === 'string') {
        exports.LoginProviderCredentialId[exports.LoginProviderCredential[provider]] = provider;
    }
}
exports.LoginProviderId = {
    [LoginProvider.Email]: 'password',
    [LoginProvider.Facebook]: 'facebook.com',
    [LoginProvider.GitHub]: 'github.com',
    [LoginProvider.Google]: 'google.com',
    [LoginProvider.Microsoft]: 'microsoft.com',
    [LoginProvider.Pinterest]: 'pinterest.com',
    [LoginProvider.Phone]: 'phone',
    [LoginProvider.Twitter]: 'twitter.com',
    [LoginProvider.Vimeo]: 'vimeo.com',
    [LoginProvider.WordPress]: 'wordpress.com',
    [LoginProvider.Yahoo]: 'yahoo.com'
};
exports.LoginProviderName = {};
for (const key in exports.LoginProviderId) {
    if (typeof key === 'string') {
        exports.LoginProviderName[exports.LoginProviderId[key]] = key;
    }
}
exports.Languages = {
    ar: {
        icon: 'arabic',
        locale: 'ar_EG',
        nativeTitle: 'ٱلْعَرَبِيَّة',
        rtl: true,
        translateKey: 'Arabic'
    },
    de: {
        icon: 'german',
        locale: 'de_DE',
        nativeTitle: 'Deutsche',
        translateKey: 'German'
    },
    en: {
        icon: 'english',
        locale: 'en_US',
        nativeTitle: 'English',
        translateKey: 'English'
    },
    es: {
        icon: 'spanish',
        locale: 'es_ES',
        nativeTitle: 'Español',
        translateKey: 'Spanish'
    },
    fr: {
        icon: 'french',
        locale: 'fr_FR',
        nativeTitle: 'Français',
        translateKey: 'French'
    },
    it: {
        icon: 'italian',
        locale: 'it_IT',
        nativeTitle: 'Italiano',
        translateKey: 'Italian'
    },
    ja: {
        icon: 'japanese',
        locale: 'ja_JP',
        nativeTitle: '日本人',
        translateKey: 'Japanese'
    },
    pt: {
        icon: 'portuguese',
        locale: 'pt_BR',
        nativeTitle: 'Português',
        translateKey: 'Portuguese'
    },
    ru: {
        icon: 'russian',
        locale: 'ru_RU',
        nativeTitle: 'Pусский',
        translateKey: 'Russian'
    },
    zh: {
        icon: 'chinese',
        locale: 'zh_CN',
        nativeTitle: '中文',
        translateKey: 'Chinese'
    }
};
var PageEvents;
(function (PageEvents) {
    PageEvents["Settings - Customize"] = "user-settings-viewed";
    PageEvents["Settings - General"] = "user-settings-viewed";
    PageEvents["Settings - Security"] = "user-settings-viewed";
    PageEvents["User - Favorites"] = "user-favorites-viewed";
    PageEvents["User - Playlists"] = "user-playlists-viewed";
})(PageEvents = exports.PageEvents || (exports.PageEvents = {}));
var PageType;
(function (PageType) {
    PageType["Category"] = "Category";
    PageType["Favorites"] = "Favorites";
    PageType["History"] = "History";
    PageType["Playlists"] = "Playlists";
    PageType["Search"] = "Search";
    PageType["Settings"] = "Settings";
})(PageType = exports.PageType || (exports.PageType = {}));
exports.Time = {
    Minute: 1000 * 60,
    Hour: 1000 * 60 * 60,
    Day: 1000 * 60 * 60 * 24,
    Week: 1000 * 60 * 60 * 24 * 7,
    Month: 1000 * 60 * 60 * 24 * 30
};
var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["Subscribe"] = "subscribe-pending";
    NotificationStatus["Subscribed"] = "subscribed";
    NotificationStatus["SubscribeFailed"] = "subscribe-failed";
    NotificationStatus["Unsubscribe"] = "unsubscribe-pending";
    NotificationStatus["Unsubscribed"] = "unsubscribed";
    NotificationStatus["UnsubscribeFailed"] = "unsubscribe-failed";
})(NotificationStatus = exports.NotificationStatus || (exports.NotificationStatus = {}));
var OfflineThread;
(function (OfflineThread) {
    OfflineThread["Authentication"] = "Authentication";
    OfflineThread["Default"] = "Default";
    OfflineThread["EmailGroup"] = "EmailGroup";
    OfflineThread["EmailTag"] = "EmailTag";
    OfflineThread["MediaUpdates"] = "MediaUpdates";
    OfflineThread["Notification"] = "Notification";
    OfflineThread["SaveToken"] = "SaveToken";
})(OfflineThread = exports.OfflineThread || (exports.OfflineThread = {}));
var PostResponseActions;
(function (PostResponseActions) {
    PostResponseActions["PushUserUpdateFailed"] = "push-user-update-failed";
})(PostResponseActions = exports.PostResponseActions || (exports.PostResponseActions = {}));
var ShareProvider;
(function (ShareProvider) {
    ShareProvider["Blogger"] = "Blogger";
    ShareProvider["Buffer"] = "Buffer";
    ShareProvider["Digg"] = "Digg";
    ShareProvider["Facebook"] = "Facebook";
    ShareProvider["LinkedIn"] = "LinkedIn";
    ShareProvider["Native"] = "Native";
    ShareProvider["Pinterest"] = "Pinterest";
    ShareProvider["Reddit"] = "Reddit";
    ShareProvider["Skype"] = "Skype";
    ShareProvider["Telegram"] = "Telegram";
    ShareProvider["Tumblr"] = "Tumblr";
    ShareProvider["Twitter"] = "Twitter";
})(ShareProvider = exports.ShareProvider || (exports.ShareProvider = {}));
exports.StorageReference = {
    AvatarUpdate: uid => 'avatar-update-' + uid
};
var TrackingCategory;
(function (TrackingCategory) {
    TrackingCategory["Advertisement"] = "Advertisements";
    TrackingCategory["Authentication"] = "Authentication";
    TrackingCategory["Miscellaneous"] = "Miscellaneous";
    TrackingCategory["Settings"] = "Settings";
    TrackingCategory["Subscription"] = "Subscriptions";
})(TrackingCategory = exports.TrackingCategory || (exports.TrackingCategory = {}));
var TrackingEvent;
(function (TrackingEvent) {
    TrackingEvent["AccountDeleted"] = "account_deleted";
    TrackingEvent["Advertisement"] = "loaded_advertisement";
    TrackingEvent["AvatarChange"] = "avatar_changed";
    TrackingEvent["ConnectAccount"] = "connect_account";
    TrackingEvent["DisabledPublicHistory"] = "disabled_public_history";
    TrackingEvent["DisconnectAccount"] = "disconnect_account";
    TrackingEvent["EmailSubscribe"] = "email_subscribe";
    TrackingEvent["EmailUnsubscribe"] = "email_unsubscribe";
    TrackingEvent["EnabledPublicHistory"] = "enabled_public_history";
    TrackingEvent["ErrorMessage"] = "error_message_displayed";
    TrackingEvent["FacebookShareFailure"] = "facebook_share_failure";
    TrackingEvent["FacebookShareSuccess"] = "facebook_share_success";
    TrackingEvent["Feedback"] = "feedback_submitted";
    TrackingEvent["FinishPlaying"] = "finished_playing_media";
    TrackingEvent["FollowNetwork"] = "follow_network";
    TrackingEvent["JoinGroup"] = "join_group";
    TrackingEvent["Login"] = "login";
    TrackingEvent["Logout"] = "logout";
    TrackingEvent["PasswordChanged"] = "password_changed";
    TrackingEvent["ScreenView"] = "screen_view";
    TrackingEvent["Search"] = "search";
    TrackingEvent["SelectContent"] = "select_content";
    TrackingEvent["Share"] = "share";
    TrackingEvent["SignUp"] = "sign_up";
    TrackingEvent["TimingComplete"] = "timing_complete";
    TrackingEvent["TopicSubscribe"] = "join_group";
    TrackingEvent["TopicUnsubscribe"] = "topic_unsubscribe";
    TrackingEvent["UpdatedEmail"] = "updated_email";
    TrackingEvent["UpdatedFirstName"] = "updated_firstname";
    TrackingEvent["UpdatedUsername"] = "updated_username";
    TrackingEvent["ViewItem"] = "view_item";
    TrackingEvent["ViewItemList"] = "view_item_list";
    TrackingEvent["ViewPromotion"] = "view_promotion";
    TrackingEvent["ViewSearchResults"] = "view_search_results";
})(TrackingEvent = exports.TrackingEvent || (exports.TrackingEvent = {}));
var TrackingLabel;
(function (TrackingLabel) {
    TrackingLabel["ConnectAccountEmail"] = "Email";
})(TrackingLabel = exports.TrackingLabel || (exports.TrackingLabel = {}));
var TrackingPromotionCategory;
(function (TrackingPromotionCategory) {
    TrackingPromotionCategory["Misc"] = "Miscellaneous";
})(TrackingPromotionCategory = exports.TrackingPromotionCategory || (exports.TrackingPromotionCategory = {}));
var TrackingPromotionName;
(function (TrackingPromotionName) {
    TrackingPromotionName["Misc"] = "Miscellaneous";
})(TrackingPromotionName = exports.TrackingPromotionName || (exports.TrackingPromotionName = {}));
var TrackingScreenView;
(function (TrackingScreenView) {
    TrackingScreenView["FeedbackForm"] = "Feedback Form";
    TrackingScreenView["LinkEmailForm"] = "Link E-mail Form";
})(TrackingScreenView = exports.TrackingScreenView || (exports.TrackingScreenView = {}));
var UserHistoryEvent;
(function (UserHistoryEvent) {
    UserHistoryEvent["Event"] = "event";
    UserHistoryEvent["JoinGroup"] = "join_group";
    UserHistoryEvent["Login"] = "login";
    UserHistoryEvent["Share"] = "share";
    UserHistoryEvent["SignUp"] = "sign_up";
    UserHistoryEvent["ViewItem"] = "view_item";
    UserHistoryEvent["ViewSearchResults"] = "view_search_results";
})(UserHistoryEvent = exports.UserHistoryEvent || (exports.UserHistoryEvent = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29uc3RhbnRzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL2NvbnN0YW50cy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQWVBLElBQVksYUFLWDtBQUxELFdBQVksYUFBYTtJQUN2QixzQ0FBcUIsQ0FBQTtJQUNyQixrQ0FBaUIsQ0FBQTtJQUNqQixrQ0FBaUIsQ0FBQTtJQUNqQix5Q0FBd0IsQ0FBQTtBQUMxQixDQUFDLEVBTFcsYUFBYSxHQUFiLHFCQUFhLEtBQWIscUJBQWEsUUFLeEI7QUFFRCxJQUFZLGFBb0JYO0FBcEJELFdBQVksYUFBYTtJQUN2QixpREFBZ0MsQ0FBQTtJQUNoQyw2Q0FBNEIsQ0FBQTtJQUM1Qiw2Q0FBNEIsQ0FBQTtJQUM1Qiw2Q0FBNEIsQ0FBQTtJQUM1QixrREFBaUMsQ0FBQTtJQUNqQyx3REFBdUMsQ0FBQTtJQUN2Qyx3REFBdUMsQ0FBQTtJQUN2QyxtREFBa0MsQ0FBQTtJQUNsQyw4Q0FBNkIsQ0FBQTtJQUM3QixvREFBbUMsQ0FBQTtJQUNuQywwREFBeUMsQ0FBQTtJQUN6Qyx1REFBc0MsQ0FBQTtJQUN0Qyw2Q0FBNEIsQ0FBQTtJQUM1QiwrQ0FBOEIsQ0FBQTtJQUM5QixxREFBb0MsQ0FBQTtJQUNwQyw2Q0FBNEIsQ0FBQTtJQUM1QixpREFBZ0MsQ0FBQTtJQUNoQyxxREFBb0MsQ0FBQTtJQUNwQyxvQ0FBbUIsQ0FBQTtBQUNyQixDQUFDLEVBcEJXLGFBQWEsR0FBYixxQkFBYSxLQUFiLHFCQUFhLFFBb0J4QjtBQUVZLFFBQUEsT0FBTyxHQUFHLEtBQUssQ0FBQyxJQUFJLENBQUMsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQyx3QkFBd0IsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQztBQUV6RyxJQUFZLGdCQU9YO0FBUEQsV0FBWSxnQkFBZ0I7SUFDMUIsdUNBQW1CLENBQUE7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