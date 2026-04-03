import * as queryString from 'query-string';

import { AppConfig } from '../../app.config';

export interface ShortLinkData {
    campaign?: string;
    description: string;
    image: string;
    medium?: string;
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
      },
      iosInfo: {
        iosBundleId: string;
        iosFallbackLink?: string;
        iosCustomScheme: string;
        iosIpadFallbackLink?: string;
        iosIpadBundleId?: string;
        iosAppStoreId: string;
      },
      navigationInfo?: {
        enableForcedRedirect?: boolean;
      },
      analyticsInfo: {
        googlePlayAnalytics: {
          utmSource: string;
          utmMedium: string;
          utmCampaign?: string;
          utmTerm?: string;
          utmContent?: string;
          gclid?: string;
        },
        itunesConnectAnalytics?: {
          at?: string;
          ct?: string;
          mt?: string;
          pt?: string;
        }
      },
      socialMetaTagInfo: {
        socialTitle: string;
        socialDescription: string;
        socialImageLink: string;
      }
    };
    suffix: {
      option: 'SHORT' | 'UNGUESSABLE'
    };
  }

export class ShortLink {
    parameters: ShortLinkParameters;

    constructor(data: ShortLinkData) {
      this.parameters = {
        dynamicLinkInfo: {
            domainUriPrefix: AppConfig.shortlink.domainUriPrefix,
            link: generateUtmUrl(data),
            androidInfo: {
                androidPackageName: AppConfig.android.id,
                androidMinPackageVersionCode: AppConfig.shortlink.androidMinPackageVersionCode
            },
            iosInfo: {
                iosBundleId: AppConfig.shortlink.iosBundleId,
                iosCustomScheme: AppConfig.shortlink.iosCustomScheme,
                iosAppStoreId: AppConfig.shortlink.iosAppStoreId
            },
            analyticsInfo: {
                googlePlayAnalytics: {
                    utmSource: 'videoblobs',
                    utmMedium: 'shortlink'
                }
            },
            socialMetaTagInfo: {
                socialTitle: data.title,
                socialDescription: data.description,
                socialImageLink: data.image,
            }
        },
        suffix: {
            option: 'SHORT'
        }
    };
  }
}

// TODO track source
function generateUtmUrl(data: any) {
    const params: any = {};
    params.utm_source = data.source ? data.source : 'meta';
    params.utm_medium = data.medium ? data.medium : 'shortlink';
    params.utm_campaign = data.campaign ? data.campaign : 'megabyte';
    const stringified = queryString.stringify(params);
    return data.url + '?' + stringified;
}
