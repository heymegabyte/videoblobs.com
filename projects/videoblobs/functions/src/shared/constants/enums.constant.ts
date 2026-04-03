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
    EmailUnsubscribe = 'email-unsubscribe',
    EmailUpdate = 'email-update',
    InvalidToken = 'invalid-token',
    MetadataFailure = 'metadata-failure',
    MissingData = 'missing-data',
    PushSubscribe = 'push-subscribe',
    PushUnsubscribe = 'push-unsubscribe',
    Success = 'success',
    UnknownEmailError = 'unknown-email-error'
}

export enum FileType {
    JPG = 'image/jpeg',
    PNG = 'image/png',
    MP4 = 'video/mp4',
    WEBP = 'image/webp'
}

export enum Language {
    Chinese = 'zh',
    English = 'en',
    French = 'fr',
    Japanese = 'ja',
    Spanish = 'es',
    Unknown = 'na'
}

export const LanguageLookup = {
    en: Language.English,
    es: Language.Spanish,
    fr: Language.French,
    ja: Language.Japanese,
    na: Language.Unknown,
    zh: Language.Chinese
};

export enum MediaHost {
    Google = 'google',
    Wasabi = 'wasabi'
}

export enum MediaLicense {
    CC = 'CC',
    Unknown = 'Unknown'
}

export enum MediaProvider {
    Unknown = 'UNKNOWN',
    YouTube = 'megabyte-youtube'
}

export const MediaProviderLookup = {
    'megabyte-youtube': MediaProvider.YouTube
};

export enum PostResponseActions {
    PushUserUpdateFailed = 'push-user-update-failed'
}
