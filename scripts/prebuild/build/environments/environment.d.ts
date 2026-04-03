export declare const environment: {
    enableTracing: boolean;
    features: {
        serviceWorker: boolean;
    };
    logger: {
        debug: boolean;
        initialized: boolean;
        method: boolean;
    };
    origin: string;
    production: boolean;
    updateCheckInterval: number;
    algolia: {
        id: string;
        index: string;
        viewKey: string;
    };
    android: {
        id: string;
        installer: string;
        link: (language: any) => string;
        minVersion: string;
        prefix: string;
    };
    app: {
        author: string;
        email: string;
        name: string;
        shortName: string;
        slug: string;
    };
    facebook: {
        id: string;
        reviewLink: string;
        version: string;
    };
    files: {
        CopyrightPolicyContentenmd: string;
        PrivacyPolicyContentenmd: string;
        TermsOfServiceContentenmd: string;
    };
    firebase: {
        apiKey: string;
        authDomain: string;
        databaseURL: string;
        projectId: string;
        storageBucket: string;
        messagingSenderId: string;
        appId: string;
        measurementId: string;
    };
    google: {
        analytics: {
            android: string;
            androidtv: string;
            ios: string;
            linux: string;
            mac: string;
            unified: string;
            web: string;
            windows: string;
        };
        reviewLink: string;
        webClientId: string;
    };
    ios: {
        id: string;
        link: string;
        prefix: string;
        scheme: string;
    };
    image: {
        sizes: {
            cover: {
                height: number;
                width: number;
            };
            thumbnail: {
                height: number;
                width: number;
            };
        };
    };
    limits: {
        comments: number;
        grid: number;
        history: number;
        listResultTags: number;
        media: number;
        search: number;
        tooltipMinWidth: number;
    };
    meta: {
        geography: string;
    };
    networks: {
        Facebook: string;
        Instagram: string;
        Pinterest: string;
        Tumblr: string;
        Twitter: string;
        YouTube: string;
    };
    partners: {
        musicblobs: {
            name: string;
            slug: string;
            url: string;
        };
    };
    sentry: {
        dsn: string;
    };
    shortLink: {
        url: string;
    };
    theme: {
        backgroundColor: string;
        backgroundGradient: string;
        primaryColor: string;
        secondaryColor: string;
        themeColor: string;
    };
    twitter: {
        country: string;
        tags: string[];
        url: string;
        user: string;
    };
    company: {
        address: {
            one: string;
            two: string;
            three: string;
        };
        copyright: string;
        name: string;
        url: string;
    };
    endpoint: {
        comment: {
            delete: string;
            edit: string;
            post: string;
        };
        dynamicLink: string;
        email: {
            addTag: string;
            joinGroup: string;
            leaveGroup: string;
            removeTag: string;
            subscribe: string;
            subscribeUser: string;
            updateMergeFields: string;
            unsubscribe: string;
            unsubscribeUser: string;
            update: string;
        };
        ipinfo: string;
        meta: string;
        topic: {
            subscribe: string;
            unsubscribe: string;
        };
        user: {
            getUniqueUsername: string;
        };
    };
    images: {
        credential: {
            facebook: string;
            github: string;
            google: string;
            microsoft: string;
            password: string;
            phone: string;
            twitter: string;
            yahoo: string;
        };
        share: string;
        sharealt: string;
        unknownAvatar: string;
    };
    languages: {
        default: string;
        supported: string[];
    };
    rss: {
        url: any;
    };
    share: {
        fallbackUrl: string;
    };
    url: {
        site: any;
        advertisement: string;
        hostname: string;
        image: string;
        media: string;
        share: string;
        stream: string;
        uploads: string;
    };
};
export default environment;
