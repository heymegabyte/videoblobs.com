"use strict";
exports.__esModule = true;
var app_config_1 = require("../../app.config");
exports.MetaDefault = {
    android: {
        alternate: 'android-app://' + app_config_1.AppConfig.android.id + '/app',
        id: app_config_1.AppConfig.android.id,
        name: app_config_1.AppConfig.title,
        url: app_config_1.AppConfig.android.deeplink
    },
    author: 'bZ',
    canonical: app_config_1.AppConfig.url,
    color: {
        primary: {
            hex: app_config_1.AppConfig.splash.primaryColor,
            radialHex: app_config_1.AppConfig.splash.secondaryColor
        }
    },
    contact: app_config_1.AppConfig.email,
    copyright: app_config_1.AppConfig.copyright,
    description: app_config_1.AppConfig.meta.description,
    facebookAppId: app_config_1.AppConfig.facebook.appId,
    ga: app_config_1.AppConfig.googleAnalytics,
    geography: app_config_1.AppConfig.geography,
    image: app_config_1.AppConfig.url + '/assets/images/default-share.jpg',
    ios: {
        id: app_config_1.AppConfig.ios.id,
        name: app_config_1.AppConfig.title,
        url: app_config_1.AppConfig.ios.deeplink
    },
    keywords: '',
    language: 'en',
    microsoft: {
        task: {
            one: {
                description: app_config_1.AppConfig.meta.microsoft.taskOne,
                icon: app_config_1.AppConfig.url + '/assets/icons/ms-task-video.ico',
                key: 'microsoft-task-one-description',
                url: app_config_1.AppConfig.url
            },
            two: {
                description: app_config_1.AppConfig.meta.microsoft.taskTwo,
                icon: app_config_1.AppConfig.url + '/assets/icons/ms-task-search.ico',
                key: 'microsoft-task-two-description',
                url: app_config_1.AppConfig.url + '/search'
            },
            three: {
                description: app_config_1.AppConfig.meta.microsoft.taskThree,
                icon: app_config_1.AppConfig.url + '/assets/icons/ms-task-facebook.ico',
                key: 'microsoft-task-three-description',
                url: app_config_1.AppConfig.facebook.url
            },
            four: {
                description: app_config_1.AppConfig.meta.microsoft.taskFour,
                icon: app_config_1.AppConfig.url + '/assets/icons/ms-task-twitter.ico',
                key: 'microsoft-task-four-description',
                url: app_config_1.AppConfig.twitter.url
            }
        },
        tooltip: app_config_1.AppConfig.meta.microsoft.tooltip
    },
    name: app_config_1.AppConfig.title,
    og: {
        alt: app_config_1.AppConfig.meta.shareAlt,
        description: app_config_1.AppConfig.meta.shortDescription,
        image: app_config_1.AppConfig.url + '/assets/images/default-share.jpg',
        name: app_config_1.AppConfig.title,
        title: app_config_1.AppConfig.facebook.title,
        type: 'website',
        url: app_config_1.AppConfig
    },
    opensearch: {
        language: '',
        title: app_config_1.AppConfig.title + ' Open Search'
    },
    path: {
        en: '',
        es: '/es',
        fr: '/fr',
        ja: '/ja',
        zh: '/zh'
    },
    prefix: 'og: http://og.me/ns# fb: http://ogp.me/ns/fb# video: http://ogp.me/ns/video# article: \
    http://ogp.me/ns/article# profile: http://ogp.me/ns/profile#',
    rss: app_config_1.AppConfig.url + '/rss.xml',
    shortlink: app_config_1.AppConfig.meta.shortlink,
    title: app_config_1.AppConfig.meta.title,
    twitter: {
        alt: app_config_1.AppConfig.meta.shareAlt,
        country: app_config_1.AppConfig.twitter.country,
        creator: app_config_1.AppConfig.twitter.user,
        description: app_config_1.AppConfig.meta.shortDescription,
        image: app_config_1.AppConfig.url + '/assets/images/default-share.jpg',
        site: app_config_1.AppConfig.twitter.user,
        title: app_config_1.AppConfig.twitter.title,
        url: app_config_1.AppConfig.url
    },
    url: app_config_1.AppConfig.url
};
