import { AppConfig } from '../../app.config';

export interface PushData {
    data: any;
}

export interface PushMessage {
    body: string;
    image?: string;
    link?: string;
    title: string;
}

export interface PushMessageWithData {
    body: string;
    data: any;
    image?: string;
    link?: string;
    title: string;
}

export enum PushType {
    Data,
    Message,
    MessageWithData,
}

export class PushNotification {
    public analyticsLabel = 'Default_Label'; // 'Default Label' with space failed.. maybe requires no spaces
    public androidIcon = 'stock_ticker_update';
    public androidIconColor = '#f45342';
    public badge = AppConfig.push.default.badge; // 72x72 or larger
    private body: string;
    private icon = AppConfig.push.default.icon;
    private image: string; // 1024 x 512 for web https://documentation.onesignal.com/docs/web-push-notification-icons
    public iOSBadge = 42;
    public link = AppConfig.push.default.link;
    public priority: 'normal' | 'high' = 'normal';
    private title: string;
    public ttl = 604800000; // 1 week
    private type: PushType;
    private data: any;

    constructor(type: PushType, data: PushData | PushMessage | PushMessageWithData | any) {
        this.type = type;
        if (type === PushType.Data) {
            this.data = data.data;
        } else if (type === PushType.Message) {
            this.body = data.body;
            this.image = data.image ? data.image : AppConfig.push.default.image;
            this.link = data.link ? data.link : AppConfig.push.default.link;
            this.title = data.title;
        } else if (type === PushType.MessageWithData) {
            this.body = data.body;
            this.data = data.data;
            this.image = data.image ? data.image : AppConfig.push.default.image;
            this.link = data.link ? data.link : AppConfig.push.default.link;
            this.title = data.title;
        }
    }

    public conditionMessage(condition: string) {
        const val = this.baseMessage;
        val.condition = condition;
        return val;
    }

    public tokenMessage(token: string | string[]) {
        const val = this.baseMessage;
        if (Array.isArray(token)) {
            val.tokens = token;
        } else {
            val.token = token;
        }
        return val;
    }

    public topicMessage(topic: string) {
        const val = this.baseMessage;
        val.topic = topic;
        return val;
    }

    private get baseMessage() {
        const val: any = {};
        if (
            this.type === PushType.Message
            || this.type === PushType.MessageWithData
        ) {
            val.notification = {
                title: this.title,
                body: this.body,
                image: this.image
            };
        }
        if (this.data) {
            val.data = this.data;
        }
        val.android = this.androidOptions;
        val.apns = this.apnsOptions;
        val.fcm_options = this.fcmOptions;
        val.webpush = this.webpushOptions;
        return val;
    }

    private get androidOptions() {
        return {
            // collapse_key: this.collapseKey, TODO
            ttl: this.ttl,
            priority: this.priority,
            notification: this.androidNotification
        };
    }

    public get androidNotification() {
        // TODO: Set this up properly
        // https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#AndroidNotification
        return {
            // icon: this.icon,
            // color: this.androidIconColor,
        };
    }

    private get apnsOptions() {
        // TODO: Set this up properly
        // https://firebase.google.com/docs/reference/fcm/rest/v1/projects.messages#ApnsConfig
        return {
        };
    }

    private get fcmOptions() {
        return {
            analytics_label: this.analyticsLabel
        };
    }

    private get webpushFcmOptions() {
        return {
            link: this.link
        };
    }

    private get webpushOptions() {
        return {
            notification: {
                // https://developers.google.com/web/fundamentals/push-notifications/display-a-notification
                // actions: this.webpushActions, TODO
                badge: this.badge,
                icon: this.icon,
                // lang: this.language, TODO
                renotify: true,
                requireInteraction: true,
                silent: false
                // tag: this.tag TODO
            },
            fcm_options: this.webpushFcmOptions
        };
    }
}
