import { environment } from '@environment';
import { Util } from '@base/core/services/util.service';

export interface ShortLinkData {
  description: string;
  image: string;
  medium?: string;
  name?: string;
  source?: string;
  title: string;
  url: string;
}

export interface ShortLinkParameters {
  dynamicLinkInfo: {
    domainUriPrefix: string;
    link: string;
    androidInfo: {
      androidPackageName: string;
      androidFallbackLink?: string;
      androidMinPackageVersionCode: string;
    };
    iosInfo: {
      iosBundleId: string;
      iosFallbackLink?: string;
      iosCustomScheme: string;
      iosIpadFallbackLink?: string;
      iosIpadBundleId?: string;
      iosAppStoreId: string;
    };
    navigationInfo?: {
      enableForcedRedirect?: boolean;
    };
    analyticsInfo: {
      googlePlayAnalytics: {
        utmSource: string;
        utmMedium: string;
        utmCampaign?: string;
        utmTerm?: string;
        utmContent?: string;
        gclid?: string;
      };
      itunesConnectAnalytics?: {
        at?: string;
        ct?: string;
        mt?: string;
        pt?: string;
      };
    };
    socialMetaTagInfo: {
      socialTitle: string;
      socialDescription: string;
      socialImageLink: string;
    };
  };
  suffix: {
    option: 'SHORT' | 'UNGUESSABLE';
  };
}

export class ShortLink {
  parameters: ShortLinkParameters;

  constructor(data: ShortLinkData) {
    this.parameters = {
      dynamicLinkInfo: {
        domainUriPrefix: environment.shortLink.url,
        link: Util.generateUtmUrl(data.url, data.source, data.medium, data.name),
        androidInfo: {
          androidPackageName: environment.android.id,
          androidMinPackageVersionCode: environment.android.minVersion
        },
        iosInfo: {
          iosBundleId: environment.ios.id,
          iosCustomScheme: environment.ios.scheme,
          iosAppStoreId: environment.ios.id
        },
        analyticsInfo: {
          googlePlayAnalytics: {
            utmSource: data.source ? data.source : 'videoblobs',
            utmMedium: data.medium ? data.medium : 'shortlink',
            utmCampaign: data.name ? data.name : 'none'
          }
        },
        socialMetaTagInfo: {
          socialTitle: data.title,
          socialDescription: data.description,
          socialImageLink: data.image
        }
      },
      suffix: {
        option: 'SHORT'
      }
    };
  }
}
