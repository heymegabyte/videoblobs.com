import * as admin from 'firebase-admin';

const api = 'https://videoblobs.com/api';
const iftttKey = '***REDACTED-SECRET***';
const iftttMaker = 'https://maker.ifttt.com/trigger/';

export const AppConfig = {
    algolia: {
        apiKey: '***REDACTED-SECRET***',
        id: 'JVGPCM20EN',
        index: 'videoblobs'
    },
    android: {
        deeplink: 'vblobs://app',
        id: 'com.videoblobs.app'
    },
    appId: 'app.videoblobs.com',
    coconut: {
        key: '***REDACTED-SECRET***',
        webhook: api + '/coconut/webhook?videoId='
    },
    copyright: 'Megabyte LLC',
    digitalOcean: {
        space: {
            host: 'https://nyc3.digitaloceanspaces.com',
            key: '***REDACTED-SECRET***',
            name: 'videoblobs',
            secret: '***REDACTED-SECRET***'
        }
    },
    email: 'help@videoblobs.com',
    facebook: {
        appId: '1034918173382507',
        title: 'Video Blobs | Find FREE, Awesome Videos',
        url: 'https://www.facebook.com/VideoBlobs',
        en: {
           shareTemplate: 'https://videoblobs.com/assets/html/og-share.html'
        }
    },
    firebase: {
        accountKey: admin.credential.cert(require('./assets/serviceAccountKey.json')),
        app: {
            apiKey: '***REDACTED-SECRET***',
            authDomain: 'video-blobs.firebaseapp.com',
            databaseURL: 'https://video-blobs.firebaseio.com',
            projectId: 'video-blobs',
            storageBucket: 'video-blobs.appspot.com',
            messagingSenderId: '486645527249',
        }
    },
    geography: 'USA',
    googleAnalytics: 'UA-33859815-15',
    ifttt: {
        // TODO Template
        blogger: iftttMaker + 'blogger_post/with/key/' + iftttKey,
        facebook: iftttMaker + 'facebook_post/with/key/' + iftttKey,
        // TODO Finish this
        reddit: iftttMaker + 'reddit_post/with/key/' + iftttKey,
        tumblr: iftttMaker + 'tumblr_post_video/with/key/' + iftttKey,
        twitter: iftttMaker + 'twitter_post/with/key/' + iftttKey,
        wordpress: iftttMaker + 'wordpress_post/with/key/' + iftttKey
    },
    ios: {
        deeplink: 'vblobs://app',
        id: '929750075'
    },
    languages: ['en', 'es', 'fr', 'ja', 'zh'],
    localeMap: {
        en: 'en-US',
        es: 'es-ES',
        fr: 'fr-FR',
        jp: 'jp-JP',
        zh: 'zh-CN'
    },
    mailchimp: {
        listId: '2024e67058',
        key: '***REDACTED-SECRET***',
    },
    meta: {
        description: 'Want to find the best new music before it\'s on the radio? Music Blobs is a new music \
        finding service that\'s currently in beta but open to the public. Listen to the next Cardi B single \
        before the rest of your friends!',
        microsoft: {
            taskOne: 'Browse through the latest videos on Video Blobs',
            taskTwo: 'Search for videos on Video Blobs',
            taskThree: 'Video Blobs on Facebook',
            taskFour: 'Video Blobs on Twitter',
            tooltip: 'Find FREE, Awesome Videos with Video Blobs'
        },
        shareAlt: 'Find the best FREE Creative Commons videos with Video Blobs',
        shortDescription: '',
        shortlink: '',
        title: 'Find FREE, Awesome Videos | Video Blobs'
    },
    pinterest: {
        en: {
            key: 'Ak6I9_0TGDuF4Vn__KDu7iTfgmLxFbdGzNRUvVJF2WPNwSCtIwjiQDAAAfBIRgw4zfPAoKAAAAAA',
            shareTemplate: 'https://videoblobs.com/assets/html/pinterest-share.html'
        }
    },
    shortlink: {
        domainUriPrefix: 'https://vblobs.com',
        androidMinPackageVersionCode: '1',
        iosAppStoreId: '',
        iosBundleId: '',
        iosCustomScheme: ''
    },
    splash: {
        primaryColor: '#263238',
        secondaryColor: '#020E14'
    },
    storage: {
        image: 'image.videoblobs.com',
        media: 'media.videoblobs.com'
    },
    title: 'Video Blobs',
    tmp: '/tmp/',
    ttl: {
        category: 259200000,
        home: 21600000,
        privacy: 86400000,
        settings: 31536000000,
        terms: 86400000,
        user: 604800000,
        video: 2592000000
    },
    twitter: {
        country: 'US',
        title: 'Find FREE, Awesome Videos with Video Blobs',
        url: 'https://twitter.com/VideoBlobs',
        user: '@VideoBlobs'
    },
    url: 'https://videoblobs.com',
    youtube: {
        key: '***REDACTED-SECRET***',
        keys: [
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***',
            '***REDACTED-SECRET***'
        ]
    },
};
