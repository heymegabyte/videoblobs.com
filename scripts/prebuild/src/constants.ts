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

export enum AppReviewType {
  Facebook = 'Facebook',
  Google = 'Google',
  iTunes = 'iTunes',
  PlayStore = 'Play Store'
}

export enum AppStatusCode {
  CommentDelete = 'comment-delete',
  CommentEdit = 'comment-edit',
  CommentPost = 'comment-post',
  EmailDelete = 'email-delete',
  EmailGroupAdd = 'email-group-add',
  EmailGroupRemove = 'email-group-remove',
  EmailMergeFields = 'email-merge-fields',
  EmailSubscribe = 'email-subscribe',
  EmailTagAdd = 'email-tag-add',
  EmailTagRemove = 'email-tag-remove',
  EmailUnknownError = 'unknown-email-error',
  EmailUnsubscribe = 'email-unsubscribe',
  EmailUpdate = 'email-update',
  InvalidToken = 'invalid-token',
  MetadataFailure = 'metadata-failure',
  MissingData = 'missing-data',
  PushSubscribe = 'push-subscribe',
  PushUnsubscribe = 'push-unsubscribe',
  Success = 'success'
}

export const Avatars = Array.from({ length: 24 }, (v, k) => '/assets/avatars/funny-' + (k + 1) + '.png');

export enum BookmarkProvider {
  AddThis = 'AddThis',
  Evernote = 'Evernote',
  FlipBoard = 'FlipBoard',
  Instapaper = 'Instapaper',
  Pinterest = 'Pinterest',
  Pocket = 'Pocket'
}

export const Browser = {
  notifications: {
    chrome: {
      en: 'chrome://settings/content/notifications'
    }
  }
};

export enum Category {
  FilmAnimation = 'Film & Animation',
  AutosVehicles = 'Autos & Vehicles',
  Music = 'Music',
  PetsAnimals = 'Pets & Animals',
  Sports = 'Sports',
  TravelEvents = 'Travel & Events',
  Gaming = 'Gaming',
  PeopleBlogs = 'People & Blogs',
  Comedy = 'Comedy',
  Entertainment = 'Entertainment',
  NewsPolitics = 'News & Politics',
  HowToStyle = 'How-To & Style',
  Education = 'Education',
  ScienceTechnology = 'Science & Technology',
  NonProfitsActivism = 'Non-Profits & Activism'
}

export const Categories = [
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

export const CategoryIdSlugs = {};
for (const obj of Categories) {
  CategoryIdSlugs[obj.id] = obj.slug;
}

export const CategoryIdMap = {};
for (const obj of Categories) {
  CategoryIdMap[obj.id] = obj.title;
}

export const CategoryMap = {};
for (const obj of Categories) {
  CategoryMap[obj.slug] = obj.title;
}

export const CategoryIcons = {};
for (const obj of Categories) {
  CategoryIcons[obj.slug] = obj.icon;
}

export interface CustomAnalyticsEventParams {
  event_category: string;
  event_label: string;
  value?: number;
  non_interaction?: boolean;
}

export const EmailGroups = [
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

export const EmailTags = [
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

export const IconMap = {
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

export enum InAppNotification {
  GenericAlert = 'alert',
  GenericModal = 'modal',
  GenericToast = 'toast'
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

export enum CommentSort {
  Latest = 'publishTime',
  Rating = 'rating'
}

export enum DataSort {
  Favorites = 'favorites',
  Finishes = 'finishes',
  Latest = 'lastUpdated',
  Plays = 'plays',
  Popular = 'views',
  Trending = 'likes'
}

export const DebounceTimes = {
  Favorite: 333,
  IonViewWillEnter: 50,
  MediaFavoriteCountUpdate: 1400,
  UpdateMergeFields: 5000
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

// No spaces
export enum LoginProvider {
  Amazon = 'Amazon',
  Discord = 'Discord',
  Email = 'Email',
  Facebook = 'Facebook',
  GitHub = 'GitHub',
  Google = 'Google',
  Instagram = 'Instagram',
  LinkedIn = 'LinkedIn',
  Microsoft = 'Microsoft',
  Mixi = 'Mixi',
  Okta = 'Okta',
  PayPal = 'PayPal',
  Phone = 'Phone',
  Pinterest = 'Pinterest',
  Reddit = 'Reddit',
  Spotify = 'Spotify',
  Stripe = 'Stripe',
  Tumblr = 'Tumblr',
  Twitch = 'Twitch',
  Twitter = 'Twitter',
  Vimeo = 'Vimeo',
  WordPress = 'WordPress',
  Yahoo = 'Yahoo'
}

export const LoginProviderCredential = {
  [LoginProvider.Facebook]: 'https://www.facebook.com',
  [LoginProvider.GitHub]: 'https://github.com',
  [LoginProvider.Google]: 'https://accounts.google.com',
  [LoginProvider.Microsoft]: 'https://login.microsoftonline.com',
  [LoginProvider.Twitter]: 'https://twitter.com',
  [LoginProvider.Yahoo]: 'https://login.yahoo.com'
};

export const LoginProviderCredentialId = {};
for (const provider in LoginProviderCredential) {
  if (typeof provider === 'string') {
    LoginProviderCredentialId[LoginProviderCredential[provider]] = provider;
  }
}

export const LoginProviderId = {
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

export const LoginProviderName = {};
for (const key in LoginProviderId) {
  if (typeof key === 'string') {
    LoginProviderName[LoginProviderId[key]] = key;
  }
}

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

export const Languages = {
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

export enum PageEvents {
  'Settings - Customize' = 'user-settings-viewed',
  'Settings - General' = 'user-settings-viewed',
  'Settings - Security' = 'user-settings-viewed',
  'User - Favorites' = 'user-favorites-viewed',
  'User - Playlists' = 'user-playlists-viewed'
}

export enum PageType {
  Category = 'Category',
  Favorites = 'Favorites',
  History = 'History',
  Playlists = 'Playlists',
  Search = 'Search',
  Settings = 'Settings'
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

export const Time = {
  Minute: 1000 * 60,
  Hour: 1000 * 60 * 60,
  Day: 1000 * 60 * 60 * 24,
  Week: 1000 * 60 * 60 * 24 * 7,
  Month: 1000 * 60 * 60 * 24 * 30
};

export enum NotificationStatus {
  Subscribe = 'subscribe-pending',
  Subscribed = 'subscribed',
  SubscribeFailed = 'subscribe-failed',
  Unsubscribe = 'unsubscribe-pending',
  Unsubscribed = 'unsubscribed',
  UnsubscribeFailed = 'unsubscribe-failed'
}

export enum OfflineThread {
  Authentication = 'Authentication',
  Default = 'Default',
  EmailGroup = 'EmailGroup',
  EmailTag = 'EmailTag',
  MediaUpdates = 'MediaUpdates',
  Notification = 'Notification',
  SaveToken = 'SaveToken'
}

export enum PostResponseActions {
  PushUserUpdateFailed = 'push-user-update-failed'
}

export interface PushResponseDTO {
  action?: PostResponseActions;
  code: AppStatusCode;
  error?: any;
  failures: string[];
  successes: string[];
  token: string;
}

export enum ShareProvider {
  Blogger = 'Blogger',
  Buffer = 'Buffer',
  Digg = 'Digg',
  Facebook = 'Facebook',
  LinkedIn = 'LinkedIn',
  Native = 'Native',
  Pinterest = 'Pinterest',
  Reddit = 'Reddit',
  Skype = 'Skype',
  Telegram = 'Telegram',
  Tumblr = 'Tumblr',
  Twitter = 'Twitter'
}

export const StorageReference = {
  AvatarUpdate: uid => 'avatar-update-' + uid
};

export interface TopicResponse {
  successes: string[];
  failures: string[];
}

export enum TrackingCategory {
  Advertisement = 'Advertisements',
  Authentication = 'Authentication',
  Miscellaneous = 'Miscellaneous',
  Settings = 'Settings',
  Subscription = 'Subscriptions'
}

export enum TrackingEvent {
  AccountDeleted = 'account_deleted',
  Advertisement = 'loaded_advertisement',
  AvatarChange = 'avatar_changed',
  ConnectAccount = 'connect_account', // Custom - for adding an additional account for login
  DisabledPublicHistory = 'disabled_public_history',
  DisconnectAccount = 'disconnect_account', // Custom - for removing additional accounts for login
  EmailSubscribe = 'email_subscribe',
  EmailUnsubscribe = 'email_unsubscribe',
  EnabledPublicHistory = 'enabled_public_history',
  ErrorMessage = 'error_message_displayed',
  FacebookShareFailure = 'facebook_share_failure',
  FacebookShareSuccess = 'facebook_share_success',
  Feedback = 'feedback_submitted',
  FinishPlaying = 'finished_playing_media',
  FollowNetwork = 'follow_network', // Custom event for opening link to social media site
  JoinGroup = 'join_group',
  Login = 'login',
  Logout = 'logout',
  PasswordChanged = 'password_changed',
  ScreenView = 'screen_view', // For Google Analytics only - Firebase uses setScreenName
  Search = 'search',
  SelectContent = 'select_content',
  Share = 'share',
  SignUp = 'sign_up',
  TimingComplete = 'timing_complete', // For GA
  TopicSubscribe = 'join_group',
  TopicUnsubscribe = 'topic_unsubscribe',
  UpdatedEmail = 'updated_email',
  UpdatedFirstName = 'updated_firstname',
  UpdatedUsername = 'updated_username',
  ViewItem = 'view_item',
  ViewItemList = 'view_item_list',
  ViewPromotion = 'view_promotion',
  ViewSearchResults = 'view_search_results'
}

export enum TrackingLabel {
  ConnectAccountEmail = 'Email'
}

export enum TrackingPromotionCategory {
  Misc = 'Miscellaneous'
}

export enum TrackingPromotionName {
  Misc = 'Miscellaneous'
}

export enum TrackingScreenView {
  FeedbackForm = 'Feedback Form',
  LinkEmailForm = 'Link E-mail Form'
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

export enum UserHistoryEvent {
  Event = 'event',
  JoinGroup = 'join_group',
  Login = 'login',
  Share = 'share',
  SignUp = 'sign_up',
  ViewItem = 'view_item',
  ViewSearchResults = 'view_search_results'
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
