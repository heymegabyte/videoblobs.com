import { Injectable } from '@angular/core';
import { MergeFieldsDTO } from '@base/constants';
import { Subject } from 'rxjs';
import { UserBaseModel } from '@base/core/models/user-base.model';

export interface UserProxy {
  creationTime: number;
  birthdate?: string;
  device: any;
  displayName: string;
  email: any;
  favorites: any;
  features: any;
  followers: any;
  following: any;
  gender?: 'male' | 'female' | 'other';
  idToken: any;
  initialized: boolean;
  lastSeen: number;
  location: any;
  phoneNumber: string;
  photoURL: string;
  preferences: any;
  preferredLanguage: string;
  profiles: {
    githubBlog?: string;
    githubLink?: string;
    googleLink?: string;
    twitterHandle?: string;
  };
  provider: any;
  ref: firebase.User;
  tags: any;
  topics: any;
  tracking: {
    comments: number;
    favorites: number;
    finishes: number;
    followers: number;
    following: number;
    initialized: boolean;
    playlists: number;
    plays: number;
    shares: number;
    androidReview?: number;
    facebookReview?: number;
    failedInitialEmailGroups?: number;
    googleReview?: number;
    itunesReview?: number;
    requestPermission?: number;
    signup?: boolean;
    signupProvider?: string;
  };
  uid: string;
  username: string;
  $: Subject<null>;
  favorites$: Subject<null>;
  preferences$: Subject<null>;
  tags$: Subject<null>;
  topics$: Subject<null>;
  mergeFields: {
    displayName?: string;
    lastSeen?: number;
    preferredLanguage?: string;
    phoneNumber?: string;
    photoURL?: string;
    uid?: string;
    username?: string;
  };
  slug: string;
  reset: Function;
}

@Injectable({
  providedIn: 'root'
})
export class UserBase {
  public static $ = new Subject();
  public static creationTime: number;
  public static device: any = {};
  public static displayName: string;
  public static email: any = {};
  public static favorites: any = {};
  public static favorites$: Subject<null> = new Subject();
  public static features: any = {};
  public static followers: any = {};
  public static following: any = {};
  public static idToken: string; // Not part of UserBaseModel
  public static lastSeen: number;
  public static location: any = {};
  public static phoneNumber: string;
  public static photoURL: string;
  public static preferences: any = {};
  public static preferences$: Subject<null> = new Subject();
  public static preferredLanguage: 'en' | 'es' | 'fr' | 'jp' | 'zh';
  public static provider: any = {};
  public static ref: firebase.User;
  public static tags: any = {};
  public static tags$: Subject<null> = new Subject();
  public static topics: any = {};
  public static topics$: Subject<null> = new Subject();
  public static tracking: any = {};
  public static uid: string;
  public static username: string;

  // TODO make sure all fields exist
  public static get mergeFields(): MergeFieldsDTO {
    return Object.assign(
      {},
      !!User.displayName && { displayName: User.displayName },
      !!User.lastSeen && { lastSeen: User.lastSeen },
      !!User.preferredLanguage && { language: User.preferredLanguage },
      !!User.phoneNumber && { phoneNumber: User.phoneNumber },
      !!User.photoURL && { photoURL: User.photoURL },
      !!User.uid && { uid: User.uid },
      !!User.username && { username: User.username }
    );
  }

  public static get slug() {
    return UserBase.username ? UserBase.username : UserBase.uid;
  }

  public static reset() {
    const base = new UserBaseModel();
    for (const key of Object.keys(base)) {
      this[key] = base[key];
    }
  }
}

function setMeta(target: any, value: any) {
  Object.defineProperty(target, 'metadata', { value });
}

const handler = {
  apply: (target, that, args) => {
    UserBase.apply(that, args);
  },
  get: (target, name) => {
    if (typeof target[name] === 'object' && target[name] !== null) {
      switch (name) {
        case 'favorites':
          setMeta(target[name], 'favorites');
          break;
        case 'preferences':
          setMeta(target[name], 'preferences');
          break;
        case 'tags':
          setMeta(target[name], 'tags');
          break;
        case 'topics':
          setMeta(target[name], 'topics');
          break;
      }
      return new Proxy(target[name], handler);
    } else {
      return target[name];
    }
  },
  set: (target, name, value) => {
    if (typeof value !== 'undefined' && target[name] !== value) {
      target[name] = value;
      UserBase.$.next();
      switch (target.metadata) {
        case 'favorites':
          UserBase.favorites$.next();
          break;
        case 'preferences':
          UserBase.preferences$.next();
          break;
        case 'tags':
          UserBase.tags$.next();
          break;
        case 'topics':
          UserBase.topics$.next();
          break;
      }
    }
    return true;
  }
};

export const User: UserProxy = new Proxy(UserBase, handler);
User.reset();
