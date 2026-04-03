import * as admin from 'firebase-admin';

import { environment } from './environments/environment.prod';

const api = 'https://videoblobs.com/api';
const iftttKey = '***REDACTED-SECRET***';
const iftttMaker = 'https://maker.ifttt.com/trigger/';
const site = 'https://videoblobs.com';

export const AppConfig = {
  algolia: {
    apiKey: '***REDACTED-SECRET***',
    id: environment.algolia.id,
    index: environment.algolia.index
  },
  android: {
    deeplink: environment.android.prefix,
    id: environment.android.id
  },
  coconut: {
    key: '***REDACTED-SECRET***',
    webhook: api + '/coconut/webhook?videoId='
  },
  copyright: environment.company.copyright,
  digitalOcean: {
    space: {
      host: 'https://nyc3.digitaloceanspaces.com',
      key: '***REDACTED-SECRET***',
      name: 'videoblobs',
      secret: '***REDACTED-SECRET***'
    }
  },
  email: environment.app.email,
  facebook: {
    appId: environment.facebook.id,
    title: 'Video Blobs | Find FREE, Awesome Videos',
    url: environment.networks.Facebook,
    en: {
      shareTemplate: environment.url.site + '/assets/html/og-share.html'
    }
  },
  firebase: {
    accountKey: admin.credential.cert(require('./assets/serviceAccountKey.json')),
    app: environment.firebase
  },
  geography: environment.meta.geography,
  googleAnalytics: environment.google.analytics.unified,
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
      height: environment.image.sizes.cover.height,
      width: environment.image.sizes.cover.width
    },
    thumbnail: {
      height: environment.image.sizes.cover.height,
      width: environment.image.sizes.cover.width
    }
  },
  imageTypes: ['.jpg', '.webp', '-og.jpg', '-original.jpg', '-pinterest.jpg', '-thumbnail.jpg', '-thumbnail.webp'],
  ios: {
    deeplink: environment.ios.prefix,
    id: environment.ios.id
  },
  languages: environment.languages.supported,
  mailchimp: {
    listId: '2024e67058',
    key: '***REDACTED-SECRET***'
  },
  media: {
    defaultMimeType: 'video/mp4',
    slug: 'slug.video'
  },
  meta: {
    author: environment.app.author,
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
      badge: site + '/assets/icons/android-chrome-144x144.png', // TODO: For mini icon on Android
      icon: site + '/assets/icons/android-chrome-192x192.png',
      image: site + '/assets/images/default-push.jpg',
      link: site
    }
  },
  sentry: {
    dsn: 'https://9d1a2aa2b3864595a14db9aa31e36c05@sentry.io/1794388'
  },
  shortlink: {
    domainUriPrefix: environment.shortLink.url,
    androidMinPackageVersionCode: '1',
    iosAppStoreId: '',
    iosBundleId: '',
    iosCustomScheme: ''
  },
  splash: {
    primaryColor: environment.theme.backgroundColor,
    secondaryColor: environment.theme.backgroundGradient
  },
  storage: {
    image: 'image.' + environment.url.hostname,
    media: 'media.' + environment.url.hostname
  },
  title: environment.app.name,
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
    country: environment.twitter.country,
    title: 'Find FREE, Awesome Videos with Video Blobs',
    url: 'https://twitter.com/' + environment.twitter.user,
    user: '@' + environment.twitter.user
  },
  url: environment.url.site,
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
