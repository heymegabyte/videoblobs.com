export interface ImgurResult {
    id: string;
    title: string;
    description: string;
    datetime: string;
    cover: string;
    cover_width: number;
    cover_height: number;
    account_url: string;
    account_id: number;
    privacy: 'hidden' | string;
    layout: 'blog' | string;
    views: number;
    link: string;
    ups: number;
    downs: number;
    points: number;
    score: number;
    is_album: boolean;
    vote: any;
    favorite: boolean;
    nsfw: boolean;
    section: string;
    comment_count: number;
    favorite_count: number;
    topic: string;
    topic_id: number;
    images_count: number;
    in_gallery: boolean;
    is_ad: boolean;
    tags: ImgurTag[];
    ad_type: number;
    ad_url: string;
    in_most_viral: boolean;
    include_album_ads: boolean;
    images: ImgurImage[];
    ad_config: {
        highRiskFlags: string[];
        safeFlags: string[];
        showsAds: boolean;
        unsafeFlags: string[];
    };
}

export interface ImgurTag {
    accent: string;
    background_hash: string;
    background_is_animated: boolean;
    description: string;
    description_annotations: any;
    display_name: string;
    followers: number;
    following: boolean;
    is_promoted: boolean;
    is_whitelisted: boolean;
    logo_destination_url: null | string;
    logo_hash: null | string;
    name: string;
    thumbnail_hash: null | string;
    thmbnail_is_animated: boolean;
    total_items: number;
}

export interface ImgurImage {
    account_id: null | number;
    account_url: null | string;
    ad_type: number;
    ad_url: string;
    animated: boolean;
    bandwidth: number;
    comment_count: null | number;
    datetime: number;
    description: null | string;
    downs: null | number;
    edited: string;
    favorite: boolean;
    favorite_count: null | number;
    has_sound: boolean;
    height: number;
    id: string;
    in_gallery: boolean;
    in_most_viral: boolean;
    is_ad: boolean;
    link: string;
    nsfw: null | boolean;
    points: null | number;
    score: null | number;
    section: null | string;
    size: number;
    tags: [];
    title: null | string;
    type: 'image/jpeg' | string;
    ups: null | number;
    views: number;
    vote: any;
    width: number;
}
