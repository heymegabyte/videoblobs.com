"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const admin = tslib_1.__importStar(require("firebase-admin"));
const environment_prod_1 = require("./environments/environment.prod");
const api = 'https://videoblobs.com/api';
const iftttKey = '***REDACTED-SECRET***';
const iftttMaker = 'https://maker.ifttt.com/trigger/';
const site = 'https://videoblobs.com';
exports.AppConfig = {
    algolia: {
        apiKey: '***REDACTED-SECRET***',
        id: environment_prod_1.environment.algolia.id,
        index: environment_prod_1.environment.algolia.index
    },
    android: {
        deeplink: environment_prod_1.environment.android.prefix,
        id: environment_prod_1.environment.android.id
    },
    coconut: {
        key: '***REDACTED-SECRET***',
        webhook: api + '/coconut/webhook?videoId='
    },
    copyright: environment_prod_1.environment.company.copyright,
    digitalOcean: {
        space: {
            host: 'https://nyc3.digitaloceanspaces.com',
            key: '***REDACTED-SECRET***',
            name: 'videoblobs',
            secret: '***REDACTED-SECRET***'
        }
    },
    email: environment_prod_1.environment.app.email,
    facebook: {
        appId: environment_prod_1.environment.facebook.id,
        title: 'Video Blobs | Find FREE, Awesome Videos',
        url: environment_prod_1.environment.networks.Facebook,
        en: {
            shareTemplate: environment_prod_1.environment.url.site + '/assets/html/og-share.html'
        }
    },
    firebase: {
        accountKey: admin.credential.cert(require('./assets/serviceAccountKey.json')),
        app: environment_prod_1.environment.firebase
    },
    geography: environment_prod_1.environment.meta.geography,
    googleAnalytics: environment_prod_1.environment.google.analytics.unified,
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
    imageSizes: {
        cover: {
            height: environment_prod_1.environment.image.sizes.cover.height,
            width: environment_prod_1.environment.image.sizes.cover.width
        },
        thumbnail: {
            height: environment_prod_1.environment.image.sizes.cover.height,
            width: environment_prod_1.environment.image.sizes.cover.width
        }
    },
    imageTypes: ['.jpg', '.webp', '-og.jpg', '-original.jpg', '-pinterest.jpg', '-thumbnail.jpg', '-thumbnail.webp'],
    ios: {
        deeplink: environment_prod_1.environment.ios.prefix,
        id: environment_prod_1.environment.ios.id
    },
    languages: environment_prod_1.environment.languages.supported,
    mailchimp: {
        listId: '2024e67058',
        key: '***REDACTED-SECRET***'
    },
    media: {
        defaultMimeType: 'video/mp4',
        slug: 'slug.video'
    },
    meta: {
        author: environment_prod_1.environment.app.author,
        description: 'Want to find the best new music before it\'s on the radio? Music Blobs is a new music finding service that\'s currently in beta but open to the public. Listen to the next Cardi B single before the rest of your friends!',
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
        },
        viewports: {
            1: {
                width: 600,
                height: 900
            },
            2: {
                width: 600,
                height: 337
            },
            3: {
                width: 600,
                height: 671
            },
            4: {
                width: 600,
                height: 671
            }
        }
    },
    push: {
        default: {
            badge: site + '/assets/icons/android-chrome-144x144.png',
            icon: site + '/assets/icons/android-chrome-192x192.png',
            image: site + '/assets/images/default-push.jpg',
            link: site
        }
    },
    sentry: {
        dsn: 'https://9d1a2aa2b3864595a14db9aa31e36c05@sentry.io/1794388'
    },
    shortlink: {
        domainUriPrefix: environment_prod_1.environment.shortLink.url,
        androidMinPackageVersionCode: '1',
        iosAppStoreId: '',
        iosBundleId: '',
        iosCustomScheme: ''
    },
    splash: {
        primaryColor: environment_prod_1.environment.theme.backgroundColor,
        secondaryColor: environment_prod_1.environment.theme.backgroundGradient
    },
    storage: {
        image: 'image.' + environment_prod_1.environment.url.hostname,
        media: 'media.' + environment_prod_1.environment.url.hostname
    },
    title: environment_prod_1.environment.app.name,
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
        country: environment_prod_1.environment.twitter.country,
        title: 'Find FREE, Awesome Videos with Video Blobs',
        url: 'https://twitter.com/' + environment_prod_1.environment.twitter.user,
        user: '@' + environment_prod_1.environment.twitter.user
    },
    url: environment_prod_1.environment.url.site,
    wasabi: {
        accessKey: '***REDACTED-SECRET***',
        options: {
            partSize: 10 * 1024 * 1024,
            queueSize: 10
        },
        secretKey: '***REDACTED-SECRET***'
    },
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
    }
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXBwLmNvbmZpZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy9hcHAuY29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDhEQUF3QztBQUV4QyxzRUFBOEQ7QUFFOUQsTUFBTSxHQUFHLEdBQUcsNEJBQTRCLENBQUM7QUFDekMsTUFBTSxRQUFRLEdBQUcsd0JBQXdCLENBQUM7QUFDMUMsTUFBTSxVQUFVLEdBQUcsa0NBQWtDLENBQUM7QUFDdEQsTUFBTSxJQUFJLEdBQUcsd0JBQXdCLENBQUM7QUFFekIsUUFBQSxTQUFTLEdBQUc7SUFDdkIsT0FBTyxFQUFFO1FBQ1AsTUFBTSxFQUFFLGtDQUFrQztRQUMxQyxFQUFFLEVBQUUsOEJBQVcsQ0FBQyxPQUFPLENBQUMsRUFBRTtRQUMxQixLQUFLLEVBQUUsOEJBQVcsQ0FBQyxPQUFPLENBQUMsS0FBSztLQUNqQztJQUNELE9BQU8sRUFBRTtRQUNQLFFBQVEsRUFBRSw4QkFBVyxDQUFDLE9BQU8sQ0FBQyxNQUFNO1FBQ3BDLEVBQUUsRUFBRSw4QkFBVyxDQUFDLE9BQU8sQ0FBQyxFQUFFO0tBQzNCO0lBQ0QsT0FBTyxFQUFFO1FBQ1AsR0FBRyxFQUFFLG9DQUFvQztRQUN6QyxPQUFPLEVBQUUsR0FBRyxHQUFHLDJCQUEyQjtLQUMzQztJQUNELFNBQVMsRUFBRSw4QkFBVyxDQUFDLE9BQU8sQ0FBQyxTQUFTO0lBQ3hDLFlBQVksRUFBRTtRQUNaLEtBQUssRUFBRTtZQUNMLElBQUksRUFBRSxxQ0FBcUM7WUFDM0MsR0FBRyxFQUFFLHNCQUFzQjtZQUMzQixJQUFJLEVBQUUsWUFBWTtZQUNsQixNQUFNLEVBQUUsb0NBQW9DO1NBQzdDO0tBQ0Y7SUFDRCxLQUFLLEVBQUUsOEJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSztJQUM1QixRQUFRLEVBQUU7UUFDUixLQUFLLEVBQUUsOEJBQVcsQ0FBQyxRQUFRLENBQUMsRUFBRTtRQUM5QixLQUFLLEVBQUUseUNBQXlDO1FBQ2hELEdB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