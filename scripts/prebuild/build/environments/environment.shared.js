"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const environment_default_1 = require("./environment.default");
const url = 'https://videoblobs.com';
exports.environment = Object.assign({}, environment_default_1.environment(url), { algolia: {
        id: 'JVGPCM20EN',
        index: 'videoblobs',
        viewKey: '***REDACTED-SECRET***'
    }, android: {
        id: 'com.videoblobs.app',
        installer: 'com.videoblobs.app',
        link: language => 'https://play.google.com/store/apps/details?id=com.videoblobs.app&hl=' + language,
        minVersion: '1',
        prefix: 'vblobs://app'
    }, app: {
        author: 'Brian Zalewski',
        email: 'help@videoblobs.com',
        name: 'Video Blobs',
        shortName: 'Video Blobs',
        slug: 'videoblobs'
    }, facebook: {
        id: '1034918173382507',
        reviewLink: 'https://www.facebook.com/VideoBlobs/reviews/',
        version: 'v3.2'
    }, files: {
        CopyrightPolicyContentenmd: '1559516185078',
        PrivacyPolicyContentenmd: '1559516185101',
        TermsOfServiceContentenmd: '1559877848986'
    }, firebase: {
        apiKey: '***REDACTED-SECRET***',
        authDomain: 'video-blobs.firebaseapp.com',
        databaseURL: 'https://video-blobs.firebaseio.com',
        projectId: 'video-blobs',
        storageBucket: 'video-blobs.appspot.com',
        messagingSenderId: '486645527249',
        appId: '1:486645527249:web:4c2480196f889768',
        measurementId: 'G-2KTS5XFSGN'
    }, google: {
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
    }, ios: {
        id: '929750075',
        link: 'https://apps.apple.com/coming-soon/coming-soon',
        prefix: 'vblobs://app',
        scheme: 'vblobs'
    }, image: {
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
    }, limits: {
        comments: 20,
        grid: 14,
        history: 20,
        listResultTags: 5,
        media: 14,
        search: 14,
        tooltipMinWidth: 600
    }, meta: {
        geography: 'USA'
    }, networks: {
        Facebook: 'https://www.facebook.com/VideoBlobs/',
        Instagram: 'https://www.instagram.com/BlobFactory/',
        Pinterest: 'https://www.pinterest.com/VideoBlobs/',
        Tumblr: 'https://videoblobs.tumblr.com',
        Twitter: 'https://twitter.com/VideoBlobs',
        YouTube: 'https://www.youtube.com/channel/UCzmmfP0Zc8IkhYzQG27kj3Q'
    }, partners: {
        musicblobs: {
            name: 'Music Blobs',
            slug: 'musicblobs',
            url: 'https://musicblobs.com'
        }
    }, sentry: {
        dsn: 'https://7e9ef9f4debc4f8abe5c0446a6c43e74@sentry.io/1794380'
    }, shortLink: {
        url: 'https://vblobs.com'
    }, theme: {
        backgroundColor: '#263238',
        backgroundGradient: '#020E14',
        primaryColor: '#263238',
        secondaryColor: '#009ce6',
        themeColor: '#263238'
    }, twitter: {
        country: 'US',
        tags: ['free', 'vblobs', 'videoblobs'],
        url: 'https://twitter.com/VideoBlobs',
        user: 'VideoBlobs'
    } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQuc2hhcmVkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL2Vudmlyb25tZW50cy9lbnZpcm9ubWVudC5zaGFyZWQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSwrREFBMEU7QUFFMUUsTUFBTSxHQUFHLEdBQUcsd0JBQXdCLENBQUM7QUFFeEIsUUFBQSxXQUFXLHFCQUNuQixpQ0FBa0IsQ0FBQyxHQUFHLENBQUMsSUFDMUIsT0FBTyxFQUFFO1FBQ1AsRUFBRSxFQUFFLFlBQVk7UUFDaEIsS0FBSyxFQUFFLFlBQVk7UUFDbkIsT0FBTyxFQUFFLGtDQUFrQztLQUM1QyxFQUNELE9BQU8sRUFBRTtRQUNQLEVBQUUsRUFBRSxvQkFBb0I7UUFDeEIsU0FBUyxFQUFFLG9CQUFvQjtRQUMvQixJQUFJLEVBQUUsUUFBUSxDQUFDLEVBQUUsQ0FBQyxzRUFBc0UsR0FBRyxRQUFRO1FBQ25HLFVBQVUsRUFBRSxHQUFHO1FBQ2YsTUFBTSxFQUFFLGNBQWM7S0FDdkIsRUFDRCxHQUFHLEVBQUU7UUFDSCxNQUFNLEVBQUUsZ0JBQWdCO1FBQ3hCLEtBQUssRUFBRSxxQkFBcUI7UUFDNUIsSUFBSSxFQUFFLGFBQWE7UUFDbkIsU0FBUyxFQUFFLGFBQWE7UUFDeEIsSUFBSSxFQUFFLFlBQVk7S0FDbkIsRUFDRCxRQUFRLEVBQUU7UUFDUixFQUFFLEVBQUUsa0JBQWtCO1FBQ3RCLFVBQVUsRUFBRSw4Q0FBOEM7UUFDMUQsT0FBTyxFQUFFLE1BQU07S0FDaEIsRUFDRCxLQUFLLEVBQUU7UUFDTCwwQkFBMEIsRUFBRSxlQUFlO1FBQzNDLHdCQUF3QixFQUFFLGVBQWU7UUFDekMseUJBQXlCLEVBQUUsZUFBZTtLQUMzQyxFQUNELFFBQVEsRUFBRTtRQUNSLE1BQU0sRUFBRSx5Q0FBeUM7UUFDakQsVUFBVSxFQUFFLDZCQUE2QjtRQUN6QyxXQUFXLEVBQUUsb0NBQW9DO1FBQ2pELFNBQVMsRUFBRSxhQUFhO1FBQ3hCLGFBQWEsRUFBRSx5QkFBeUI7UUFDeEMsaUJBQWlCLEVBQUUsY0FBYztRQUNqQyxLQUFLLEVBQUUscUNBQXFDO1FBQzVDLGFBQWEsRUFBRSxjQUFjO0tBQzlCLEVBQ0QsTUFBTSxFQUFFO1FBQ04sU0FBUyxFQUFFO1lBQ1QsT0FBTyxFQUFFLGdCQUFnQjtZQUN6QixTQUFTLEVBQUUsRUFBRTtZQUNiLEdBQUcsRUFBRSxnQkFBZ0I7WUFDckIsS0FBSyxFQUFFLEVBQUU7WUFDVCxHQUFHLEVBQUUsRUFBRTtZQUNQLE9BQU8sRUFBRSxnQkFBZ0I7WUFDekIsR0FBRyxFQUFFLGdCQUFnQjtZQUNyQixPQUFPLEVBQUUsRUFBRTtTQUNaO1FBQ0QsVUFBVSxFQUFFLGtDQUFrQztRQUM5QyxXQUFXLEVBQUUsRUFBRTtLQUNoQixFQUNELEdBQUcsRUFBRTtRQUNILEVBQUUsRUFBRSxXQUFXO1FBQ2YsSUFBSSxFQUFFLGdEQUFnRDtRQUN0RCxNQUFNLEVBQUUsY0FBYztRQUN0QixNQUFNLEVBQUUsUUFBUTtLQUNqQixFQUNELEtBQUssRUFBRTtRQUNMLEtBQUssRUFBRTtZQUNMLEtBQUssRUFBRTtnQkFDTCxNQUFNLEVBQUUsR0FBRztnQkFDWCxLQUFLLEVBQUUsR0FBRzthQUNYO1lBQ0QsU0FBUyxFQUFFO2dCQUNULE1BQU0sRUFBRSxHQUFHO2dCQUNYLEtBQUssRUFBRSxHQUFHO2FBQ1g7U0FDRjtLQUNGLEVBQ0QsTUFBTSxFQUFFO1FBQ04sUUFBUSxFQUFFLEVBQUU7UUFDWixJQUFJLEVBQUUsRUFBRTtRQUNSLE9BQU8sRUFBRSxFQUFFO1FBQ1gsY0FBYyxFQUFFLENBQUM7UUFDakIsS0FBSyxFQUFFLEVBQUU7UUFDVCxNQUFNLEVBQUUsRUFBRTtRQUNWLGVBQWUsRUFBRSxHQUFHO0tBQ3JCLEVBQ0QsSUFBSSxFQUFFO1FBQ0osU0FBUyxFQUFFLEtBQUs7S0FDakIsRUFDRCxRQUFRLEVBQUU7UUFDUixRQUFRLEVBQUUsc0NBQXNDO1FBQ2hELFNBQVMsRUFBRSx3Q0FBd0M7UUFDbkQsU0FBUyxFQUFFLHVDQUF1QztRQUNsRCxNQUFNLEVBQUUsK0JBQStCO1FBQ3ZDLE9BQU8sRUFBRSxnQ0FBZ0M7UUFDekMsT0FBTyxFQUFFLDBEQUEwRDtLQUNwRSxFQUNELFFBQVEsRUFBRTtRQUNSLFVBQVUsRUFBRTtZQUNWLElBQUksRUFBRSxhQUFhO1lBQ25CLElBQUksRUFBRSxZQUFZO1lBQ2xCLEdBQUcsRUFBRSx3QkFBd0I7U0FDOUI7S0FDRixFQUNELE1BQU0sRUFBRTtRQUNOLEdBQUcsRUFBRSw0REFBNEQ7S0FDbEUsRUFDRCxTQUFTLEVBQUU7UUFDVCxHQUFHLEVBQUUsb0JBQW9CO0tBQzFCLEVBQ0QsS0FBSyxFQUFFO1FBQ0wsZUFBZSxFQUFFLFNBQVM7UUFDMUIsa0JBQWtCLEVBQUUsU0FBUztRQUM3QixZQUFZLEVBQUUsU0FBUztRQUN2QixjQUFjLEVBQUUsU0FBUztRQUN6QixVQUFVLEVBQUUsU0FBUztLQUN0QixFQUNELE9BQU8sRUFBRTtRQUNQLE9BQU8sRUFBRSxJQUFJO1FBQ2IsSUFBSSxFQUFFLENBQUMsTUFBTSxFQUFFLFFBQVEsRUFBRSxZQUFZLENBQUM7UUFDdEMsR0FBRyxFQUFFLGdDQUFnQztRQUNyQyxJQUFJLEVBQUUsWUFBWTtLQUNuQixJQUNEIn0=