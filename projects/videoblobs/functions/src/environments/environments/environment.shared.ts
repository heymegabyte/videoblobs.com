import { environment as defaultEnvironment } from './environment.default';

const url = 'https://videoblobs.com';

export const environment = {
  ...defaultEnvironment(url),
  algolia: {
    id: 'JVGPCM20EN',
    index: 'videoblobs',
    viewKey: '***REDACTED-SECRET***'
  },
  android: {
    id: 'com.videoblobs.app',
    installer: 'com.videoblobs.app',
    link: language => 'https://play.google.com/store/apps/details?id=com.videoblobs.app&hl=' + language,
    minVersion: '1',
    prefix: 'vblobs://app'
  },
  app: {
    author: 'Brian Zalewski',
    email: 'help@videoblobs.com',
    name: 'Video Blobs',
    shortName: 'Video Blobs',
    slug: 'videoblobs'
  },
  facebook: {
    id: '1034918173382507',
    reviewLink: 'https://www.facebook.com/VideoBlobs/reviews/',
    version: 'v3.2'
  },
  files: {
    CopyrightPolicyContentenmd: '1559516185078',
    PrivacyPolicyContentenmd: '1559516185101',
    TermsOfServiceContentenmd: '1559877848986'
  },
  firebase: {
    apiKey: '***REDACTED-SECRET***',
    authDomain: 'video-blobs.firebaseapp.com',
    databaseURL: 'https://video-blobs.firebaseio.com',
    projectId: 'video-blobs',
    storageBucket: 'video-blobs.appspot.com',
    messagingSenderId: '486645527249',
    appId: '1:486645527249:web:4c2480196f889768',
    measurementId: 'G-2KTS5XFSGN'
  },
  google: {
    analytics: {
      android: 'UA-33859815-14',
      androidtv: '',
      ios: 'UA-33859815-13',
      linux: '',
      mac: '',
      unified: 'UA-33859815-15',
      web: 'UA-33859815-11',
      windows: ''
    },
    reviewLink: 'https://g.page/VideoBlobs/review',
    webClientId: ''
  },
  ios: {
    id: '929750075',
    link: 'https://apps.apple.com/coming-soon/coming-soon',
    prefix: 'vblobs://app',
    scheme: 'vblobs'
  },
  image: {
    sizes: {
      cover: {
        height: 495,
        width: 880
      },
      thumbnail: {
        height: 195,
        width: 349
      }
    }
  },
  limits: {
    comments: 20,
    grid: 16,
    history: 20,
    listResultTags: 5,
    media: 14,
    search: 14,
    tooltipMinWidth: 600
  },
  meta: {
    geography: 'USA'
  },
  networks: {
    Facebook: 'https://www.facebook.com/VideoBlobs/',
    Instagram: 'https://www.instagram.com/BlobFactory/',
    Pinterest: 'https://www.pinterest.com/VideoBlobs/',
    Tumblr: 'https://videoblobs.tumblr.com',
    Twitter: 'https://twitter.com/VideoBlobs',
    YouTube: 'https://www.youtube.com/channel/UCzmmfP0Zc8IkhYzQG27kj3Q'
  },
  partners: {
    musicblobs: {
      name: 'Music Blobs',
      slug: 'musicblobs',
      url: 'https://musicblobs.com'
    }
  },
  sentry: {
    dsn: 'https://7e9ef9f4debc4f8abe5c0446a6c43e74@sentry.io/1794380'
  },
  shortLink: {
    url: 'https://vblobs.com'
  },
  theme: {
    backgroundColor: '#263238',
    backgroundGradient: '#020E14',
    primaryColor: '#263238',
    secondaryColor: '#009ce6',
    themeColor: '#263238'
  },
  twitter: {
    country: 'US',
    tags: ['free', 'vblobs', 'videoblobs'],
    url: 'https://twitter.com/VideoBlobs',
    user: 'VideoBlobs'
  }
};
