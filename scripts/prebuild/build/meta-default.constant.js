"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_config_1 = require("./app.config");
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
    image: app_config_1.AppConfig.url + '/assets/images/share/default-share.jpg',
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
                icon: app_config_1.AppConfig.url + '/assets/icons/task-icon/ms-task-video.ico',
                key: 'microsoft-task-one-description',
                url: app_config_1.AppConfig.url
            },
            two: {
                description: app_config_1.AppConfig.meta.microsoft.taskTwo,
                icon: app_config_1.AppConfig.url + '/assets/icons/task-icon/ms-task-search.ico',
                key: 'microsoft-task-two-description',
                url: app_config_1.AppConfig.url + '/search'
            },
            three: {
                description: app_config_1.AppConfig.meta.microsoft.taskThree,
                icon: app_config_1.AppConfig.url + '/assets/icons/task-icon/ms-task-facebook.ico',
                key: 'microsoft-task-three-description',
                url: app_config_1.AppConfig.facebook.url
            },
            four: {
                description: app_config_1.AppConfig.meta.microsoft.taskFour,
                icon: app_config_1.AppConfig.url + '/assets/icons/task-icon/ms-task-twitter.ico',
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
        image: app_config_1.AppConfig.url + '/assets/images/share/default-share.jpg',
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
    prefix: 'og: http://og.me/ns# fb: http://ogp.me/ns/fb# video: http://ogp.me/ns/video# article: http://ogp.me/ns/article# profile: http://ogp.me/ns/profile#',
    rss: app_config_1.AppConfig.url + '/rss.xml',
    shortlink: app_config_1.AppConfig.meta.shortlink,
    title: app_config_1.AppConfig.meta.title,
    twitter: {
        alt: app_config_1.AppConfig.meta.shareAlt,
        country: app_config_1.AppConfig.twitter.country,
        creator: app_config_1.AppConfig.twitter.user,
        description: app_config_1.AppConfig.meta.shortDescription,
        image: app_config_1.AppConfig.url + '/assets/images/share/default-share.jpg',
        site: app_config_1.AppConfig.twitter.user,
        title: app_config_1.AppConfig.twitter.title,
        url: app_config_1.AppConfig.url
    },
    url: app_config_1.AppConfig.url
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWV0YS1kZWZhdWx0LmNvbnN0YW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL21ldGEtZGVmYXVsdC5jb25zdGFudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLDZDQUF5QztBQUU1QixRQUFBLFdBQVcsR0FBRztJQUN2QixPQUFPLEVBQUU7UUFDTCxTQUFTLEVBQUUsZ0JBQWdCLEdBQUcsc0JBQVMsQ0FBQyxPQUFPLENBQUMsRUFBRSxHQUFHLE1BQU07UUFDM0QsRUFBRSxFQUFFLHNCQUFTLENBQUMsT0FBTyxDQUFDLEVBQUU7UUFDeEIsSUFBSSxFQUFFLHNCQUFTLENBQUMsS0FBSztRQUNyQixHQUFHLEVBQUUsc0JBQVMsQ0FBQyxPQUFPLENBQUMsUUFBUTtLQUNsQztJQUNELE1BQU0sRUFBRSxJQUFJO0lBQ1osU0FBUyxFQUFFLHNCQUFTLENBQUMsR0FBRztJQUN4QixLQUFLLEVBQUU7UUFDSCxPQUFPLEVBQUU7WUFDTCxHQUFHLEVBQUUsc0JBQVMsQ0FBQyxNQUFNLENBQUMsWUFBWTtZQUNsQyxTQUFTLEVBQUUsc0JBQVMsQ0FBQyxNQUFNLENBQUMsY0FBYztTQUM3QztLQUNKO0lBQ0QsT0FBTyxFQUFFLHNCQUFTLENBQUMsS0FBSztJQUN4QixTQUFTLEVBQUUsc0JBQVMsQ0FBQyxTQUFTO0lBQzlCLFdBQVcsRUFBRSxzQkFBUyxDQUFDLElBQUksQ0FBQyxXQUFXO0lBQ3ZDLGFBQWEsRUFBRSxzQkFBUyxDQUFDLFFBQVEsQ0FBQyxLQUFLO0lBQ3ZDLEVBQUUsRUFBRSxzQkFBUyxDQUFDLGVBQWU7SUFDN0IsU0FBUyxFQUFFLHNCQUFTLENBQUMsU0FBUztJQUM5QixLQUFLLEVBQUUsc0JBQVMsQ0FBQyxHQUFHLEdBQUcsd0NBQXdDO0lBQy9ELEdBQUcsRUFBRTtRQUNELEVBQUUsRUFBRSxzQkFBUyxDQUFDLEdBQUcsQ0FBQyxFQUFFO1FBQ3BCLElBQUksRUFBRSxzQkFBUyxDQUFDLEtBQUs7UUFDckIsR0FBRyxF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