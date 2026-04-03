export interface AlertData {
    buttons: AlertDataButton[];
    title: string;
    titleTranslateParams?: any;
    message: string;
    messageTranslateParams?: any;
}
export interface AlertDataButton {
    callback: any;
    cssClass?: string;
    role?: 'cancel' | 'destructive' | string;
    text: string;
}
export declare enum AppReviewType {
    Facebook = "Facebook",
    Google = "Google",
    iTunes = "iTunes",
    PlayStore = "Play Store"
}
export declare enum AppStatusCode {
    CommentDelete = "comment-delete",
    CommentEdit = "comment-edit",
    CommentPost = "comment-post",
    EmailDelete = "email-delete",
    EmailGroupAdd = "email-group-add",
    EmailGroupRemove = "email-group-remove",
    EmailMergeFields = "email-merge-fields",
    EmailSubscribe = "email-subscribe",
    EmailTagAdd = "email-tag-add",
    EmailTagRemove = "email-tag-remove",
    EmailUnknownError = "unknown-email-error",
    EmailUnsubscribe = "email-unsubscribe",
    EmailUpdate = "email-update",
    InvalidToken = "invalid-token",
    MetadataFailure = "metadata-failure",
    MissingData = "missing-data",
    PushSubscribe = "push-subscribe",
    PushUnsubscribe = "push-unsubscribe",
    Success = "success"
}
export declare const Avatars: string[];
export declare enum BookmarkProvider {
    AddThis = "AddThis",
    Evernote = "Evernote",
    FlipBoard = "FlipBoard",
    Instapaper = "Instapaper",
    Pinterest = "Pinterest",
    Pocket = "Pocket"
}
export declare const Browser: {
    notifications: {
        chrome: {
            en: string;
        };
    };
};
export declare enum Category {
    FilmAnimation = "Film & Animation",
    AutosVehicles = "Autos & Vehicles",
    Music = "Music",
    PetsAnimals = "Pets & Animals",
    Sports = "Sports",
    TravelEvents = "Travel & Events",
    Gaming = "Gaming",
    PeopleBlogs = "People & Blogs",
    Comedy = "Comedy",
    Entertainment = "Entertainment",
    NewsPolitics = "News & Politics",
    HowToStyle = "How-To & Style",
    Education = "Education",
    ScienceTechnology = "Science & Technology",
    NonProfitsActivism = "Non-Profits & Activism"
}
export declare const Categories: {
    icon: string;
    id: string;
    slug: string;
    title: Category;
}[];
export declare const CategoryIdSlugs: {};
export declare const CategoryIdMap: {};
export declare const CategoryMap: {};
export declare const CategoryIcons: {};
export interface CustomAnalyticsEventParams {
    event_category: string;
    event_label: string;
    value?: number;
    non_interaction?: boolean;
}
export declare const EmailGroups: string[];
export declare const EmailTags: string[];
export declare const IconMap: {
    AddThis: string;
    Blogger: string;
    Buffer: string;
    Digg: string;
    Facebook: string;
    Email: string;
    Evernote: string;
    FlipBoard: string;
    GitHub: string;
    Google: string;
    Instagram: string;
    Instapaper: string;
    LinkedIn: string;
    Native: string;
    Pinterest: string;
    Pocket: string;
    Reddit: string;
    Skype: string;
    Telegram: string;
    Tumblr: string;
    Twitter: string;
    YouTube: string;
};
export declare enum InAppNotification {
    GenericAlert = "alert",
    GenericModal = "modal",
    GenericToast = "toast"
}
export interface CommentData {
    attachment?: string;
    deleted?: boolean;
    deleteTime?: number;
    downvotes: number;
    editTime?: number;
    id: string;
    message: string;
    publishTime: number;
    rating: number;
    replies: number;
    upvotes: number;
    uuid: string;
}
export interface CommentDeleteDTO {
    commentId: string;
    conversationId: string;
}
export interface CommentEditDTO {
    attachment?: string;
    commentId: string;
    conversationId: string;
    message: string;
}
export interface CommentPostDTO {
    attachment?: string;
    conversationId: string;
    message: string;
    replyTo: string;
}
export declare enum CommentSort {
    Latest = "publishTime",
    Rating = "rating"
}
export declare enum DataSort {
    Favorites = "favorites",
    Finishes = "finishes",
    Latest = "lastUpdated",
    Plays = "plays",
    Popular = "views",
    Trending = "likes"
}
export declare const DebounceTimes: {
    Favorite: number;
    IonViewWillEnter: number;
    MediaFavoriteCountUpdate: number;
    UpdateMergeFields: number;
};
export interface EmailQueueItem {
    args: any;
    original: any;
    this: any;
}
export declare type LinkDefinition = {
    charset?: string;
    crossorigin?: string;
    href?: string;
    id?: string;
    hreflang?: string;
    media?: string;
    rel?: string;
    rev?: string;
    sizes?: string;
    target?: string;
    type?: string;
} & {
    [prop: string]: string;
};
export declare enum LoginProvider {
    Amazon = "Amazon",
    Discord = "Discord",
    Email = "Email",
    Facebook = "Facebook",
    GitHub = "GitHub",
    Google = "Google",
    Instagram = "Instagram",
    LinkedIn = "LinkedIn",
    Microsoft = "Microsoft",
    Mixi = "Mixi",
    Okta = "Okta",
    PayPal = "PayPal",
    Phone = "Phone",
    Pinterest = "Pinterest",
    Reddit = "Reddit",
    Spotify = "Spotify",
    Stripe = "Stripe",
    Tumblr = "Tumblr",
    Twitch = "Twitch",
    Twitter = "Twitter",
    Vimeo = "Vimeo",
    WordPress = "WordPress",
    Yahoo = "Yahoo"
}
export declare const LoginProviderCredential: {
    [LoginProvider.Facebook]: string;
    [LoginProvider.GitHub]: string;
    [LoginProvider.Google]: string;
    [LoginProvider.Microsoft]: string;
    [LoginProvider.Twitter]: string;
    [LoginProvider.Yahoo]: string;
};
export declare const LoginProviderCredentialId: {};
export declare const LoginProviderId: {
    [LoginProvider.Email]: string;
    [LoginProvider.Facebook]: string;
    [LoginProvider.GitHub]: string;
    [LoginProvider.Google]: string;
    [LoginProvider.Microsoft]: string;
    [LoginProvider.Pinterest]: string;
    [LoginProvider.Phone]: string;
    [LoginProvider.Twitter]: string;
    [LoginProvider.Vimeo]: string;
    [LoginProvider.WordPress]: string;
    [LoginProvider.Yahoo]: string;
};
export declare const LoginProviderName: {};
export interface RootCommentData {
    replies: number;
}
export interface UserCommentVote {
    downvote: boolean;
    uid: string;
    upvote: boolean;
}
export interface EmailDTO {
    email: string;
    mergeFields: MergeFieldsDTO;
}
export interface EmailGroupDTO extends EmailDTO {
    group: string;
}
export interface EmailTagDTO extends EmailDTO {
    tag: string;
}
export interface EmailUpdateDTO extends EmailDTO {
    newEmail: string;
}
export interface FederatedCredentialDTO {
    displayName: string;
    email: string;
    photoURL: string;
    provider: LoginProvider;
}
export interface MergeFieldsDTO {
    displayName?: string;
    language?: string;
    lastSeen?: number;
    phoneNumber?: string;
    photoURL?: string;
    uid?: string;
    username?: string;
}
export interface IPInfo {
    city?: string;
    country?: string;
    hostname?: string;
    ip?: string;
    loc?: string;
    org?: string;
    postal?: string;
    region?: string;
}
export declare const Languages: {
    ar: {
        icon: string;
        locale: string;
        nativeTitle: string;
        rtl: boolean;
        translateKey: string;
    };
    de: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    en: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    es: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    fr: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    it: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    ja: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    pt: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    ru: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
    zh: {
        icon: string;
        locale: string;
        nativeTitle: string;
        translateKey: string;
    };
};
export declare enum PageEvents {
    'Settings - Customize' = "user-settings-viewed",
    'Settings - General' = "user-settings-viewed",
    'Settings - Security' = "user-settings-viewed",
    'User - Favorites' = "user-favorites-viewed",
    'User - Playlists' = "user-playlists-viewed"
}
export declare enum PageType {
    Category = "Category",
    Favorites = "Favorites",
    History = "History",
    Playlists = "Playlists",
    Search = "Search",
    Settings = "Settings"
}
export interface PublicUserData {
    favorites: any;
    followers: any;
    following: any;
    lastSeen: number;
    publicHistory: boolean;
    photoURL: string;
    tracking: {
        comments: number;
        favorites: number;
        finishes: number;
        followers: number;
        following: number;
        playlists: number;
        plays: number;
        replies: number;
        shares: number;
    };
    uid: string;
    username: string;
}
export declare const Time: {
    Minute: number;
    Hour: number;
    Day: number;
    Week: number;
    Month: number;
};
export declare enum NotificationStatus {
    Subscribe = "subscribe-pending",
    Subscribed = "subscribed",
    SubscribeFailed = "subscribe-failed",
    Unsubscribe = "unsubscribe-pending",
    Unsubscribed = "unsubscribed",
    UnsubscribeFailed = "unsubscribe-failed"
}
export declare enum OfflineThread {
    Authentication = "Authentication",
    Default = "Default",
    EmailGroup = "EmailGroup",
    EmailTag = "EmailTag",
    MediaUpdates = "MediaUpdates",
    Notification = "Notification",
    SaveToken = "SaveToken"
}
export declare enum PostResponseActions {
    PushUserUpdateFailed = "push-user-update-failed"
}
export interface PushResponseDTO {
    action?: PostResponseActions;
    code: AppStatusCode;
    error?: any;
    failures: string[];
    successes: string[];
    token: string;
}
export declare enum ShareProvider {
    Blogger = "Blogger",
    Buffer = "Buffer",
    Digg = "Digg",
    Facebook = "Facebook",
    LinkedIn = "LinkedIn",
    Native = "Native",
    Pinterest = "Pinterest",
    Reddit = "Reddit",
    Skype = "Skype",
    Telegram = "Telegram",
    Tumblr = "Tumblr",
    Twitter = "Twitter"
}
export declare const StorageReference: {
    AvatarUpdate: (uid: any) => string;
};
export interface TopicResponse {
    successes: string[];
    failures: string[];
}
export declare enum TrackingCategory {
    Advertisement = "Advertisements",
    Authentication = "Authentication",
    Miscellaneous = "Miscellaneous",
    Settings = "Settings",
    Subscription = "Subscriptions"
}
export declare enum TrackingEvent {
    AccountDeleted = "account_deleted",
    Advertisement = "loaded_advertisement",
    AvatarChange = "avatar_changed",
    ConnectAccount = "connect_account",
    DisabledPublicHistory = "disabled_public_history",
    DisconnectAccount = "disconnect_account",
    EmailSubscribe = "email_subscribe",
    EmailUnsubscribe = "email_unsubscribe",
    EnabledPublicHistory = "enabled_public_history",
    ErrorMessage = "error_message_displayed",
    FacebookShareFailure = "facebook_share_failure",
    FacebookShareSuccess = "facebook_share_success",
    Feedback = "feedback_submitted",
    FinishPlaying = "finished_playing_media",
    FollowNetwork = "follow_network",
    JoinGroup = "join_group",
    Login = "login",
    Logout = "logout",
    PasswordChanged = "password_changed",
    ScreenView = "screen_view",
    Search = "search",
    SelectContent = "select_content",
    Share = "share",
    SignUp = "sign_up",
    TimingComplete = "timing_complete",
    TopicSubscribe = "join_group",
    TopicUnsubscribe = "topic_unsubscribe",
    UpdatedEmail = "updated_email",
    UpdatedFirstName = "updated_firstname",
    UpdatedUsername = "updated_username",
    ViewItem = "view_item",
    ViewItemList = "view_item_list",
    ViewPromotion = "view_promotion",
    ViewSearchResults = "view_search_results"
}
export declare enum TrackingLabel {
    ConnectAccountEmail = "Email"
}
export declare enum TrackingPromotionCategory {
    Misc = "Miscellaneous"
}
export declare enum TrackingPromotionName {
    Misc = "Miscellaneous"
}
export declare enum TrackingScreenView {
    FeedbackForm = "Feedback Form",
    LinkEmailForm = "Link E-mail Form"
}
export interface UserHistory {
    type: UserHistoryEvent;
    title?: string;
    params?: CustomAnalyticsEventParams;
    path?: string;
    provider?: string;
    term?: string;
    item_id?: string;
    item_name?: string;
    item_category?: string;
    group_id?: string;
}
export declare enum UserHistoryEvent {
    Event = "event",
    JoinGroup = "join_group",
    Login = "login",
    Share = "share",
    SignUp = "sign_up",
    ViewItem = "view_item",
    ViewSearchResults = "view_search_results"
}
export interface UserPlayDTO {
    category: string;
    media_id: string;
    name: string;
    path: string;
    time: number;
}
export interface UTMParameters {
    medium: string;
    name: string;
    source: string;
}
