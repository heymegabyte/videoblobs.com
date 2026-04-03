import { AppConfig } from './app.config';

export const MetaDefault = {
    android: {
        alternate: 'android-app://' + AppConfig.android.id + '/app',
        id: AppConfig.android.id,
        name: AppConfig.title,
        url: AppConfig.android.deeplink
    },
    author: 'bZ',
    canonical: AppConfig.url,
    color: {
        primary: {
            hex: AppConfig.splash.primaryColor,
            radialHex: AppConfig.splash.secondaryColor
        }
    },
    contact: AppConfig.email,
    copyright: AppConfig.copyright,
    description: AppConfig.meta.description,
    facebookAppId: AppConfig.facebook.appId,
    ga: AppConfig.googleAnalytics,
    geography: AppConfig.geography,
    image: AppConfig.url + '/assets/images/share/default-share.jpg',
    ios: {
        id: AppConfig.ios.id,
        name: AppConfig.title,
        url: AppConfig.ios.deeplink
    },
    keywords: '',
    language: 'en',
    microsoft: {
        task: {
            one: {
                description: AppConfig.meta.microsoft.taskOne,
                icon: AppConfig.url + '/assets/icons/task-icon/ms-task-video.ico',
                key: 'microsoft-task-one-description',
                url: AppConfig.url
            },
            two: {
                description: AppConfig.meta.microsoft.taskTwo,
                icon: AppConfig.url + '/assets/icons/task-icon/ms-task-search.ico',
                key: 'microsoft-task-two-description',
                url: AppConfig.url + '/search'
            },
            three: {
                description: AppConfig.meta.microsoft.taskThree,
                icon: AppConfig.url + '/assets/icons/task-icon/ms-task-facebook.ico',
                key: 'microsoft-task-three-description',
                url: AppConfig.facebook.url
            },
            four: {
                description: AppConfig.meta.microsoft.taskFour,
                icon: AppConfig.url + '/assets/icons/task-icon/ms-task-twitter.ico',
                key: 'microsoft-task-four-description',
                url: AppConfig.twitter.url
            }
        },
        tooltip: AppConfig.meta.microsoft.tooltip
    },
    name: AppConfig.title,
    og: {
        alt: AppConfig.meta.shareAlt,
        description: AppConfig.meta.shortDescription,
        image: AppConfig.url + '/assets/images/share/default-share.jpg',
        name: AppConfig.title,
        title: AppConfig.facebook.title,
        type: 'website',
        url: AppConfig
    },
    opensearch: {
        language: '',
        title: AppConfig.title + ' Open Search'
    },
    path: {
        en: '',
        es: '/es',
        fr: '/fr',
        ja: '/ja',
        zh: '/zh'
    },
    prefix: 'og: http://og.me/ns# fb: http://ogp.me/ns/fb# video: http://ogp.me/ns/video# article: http://ogp.me/ns/article# profile: http://ogp.me/ns/profile#',
    rss: AppConfig.url + '/rss.xml',
    shortlink: AppConfig.meta.shortlink,
    title: AppConfig.meta.title,
    twitter: {
        alt: AppConfig.meta.shareAlt,
        country: AppConfig.twitter.country,
        creator: AppConfig.twitter.user,
        description: AppConfig.meta.shortDescription,
        image: AppConfig.url + '/assets/images/share/default-share.jpg',
        site: AppConfig.twitter.user,
        title: AppConfig.twitter.title,
        url: AppConfig.url
    },
    url: AppConfig.url
};
