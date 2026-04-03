import { Router, RoutesRecognized } from '@angular/router';
import { debounceTime, distinctUntilChanged, filter, flatMap, map } from 'rxjs/operators';

import { AngularFirestore } from '@angular/fire/firestore';
import { BehaviorSubject } from 'rxjs';
import { DataService } from '@base/core/services/data.service';
import { Injectable } from '@angular/core';
import { LoggerService } from '@base/core/services/logger.service';
import { PublicUserModel } from '@base/core/models/public-user.model';
import { Service } from '@base/core/decorators/service.decorator';
import { Timeout } from '@base/core/decorators/timeout.decorator';
import { User } from '@base/core/user.static';
import { Util } from '@base/core/services/util.service';
import { environment } from '@environment';

@Service()
@Injectable({
  providedIn: 'root'
})
export class PublicUser {
  public static userDataAvailable$ = new BehaviorSubject(null);

  public static exists: boolean;
  public static favorites: any;
  public static followers: any;
  public static following: any;
  public static lastSeen: number;
  public static photoURL: string;
  public static publicHistory: boolean;
  public static tracking = {
    comments: 0,
    favorites: 0,
    finishes: 0,
    followers: 0,
    following: 0,
    playlists: 0,
    plays: 0,
    shares: 0
  };
  public static uid: string;
  public static username: string;

  public static get currentUser() {
    return {
      favorites: User.favorites,
      followers: User.followers,
      following: User.following,
      lastSeen: User.lastSeen,
      photoURL: User.photoURL,
      tracking: {
        comments: User.tracking.comments,
        favorites: User.tracking.favorites,
        finishes: User.tracking.finishes,
        followers: User.tracking.followers,
        following: User.tracking.following,
        playlists: User.tracking.playlists,
        plays: User.tracking.plays,
        shares: User.tracking.shares
      },
      uid: User.uid,
      username: User.username
    };
  }

  public static get slug() {
    return PublicUser.username ? PublicUser.username : PublicUser.uid;
  }

  constructor(
    private dataService: DataService,
    private db: AngularFirestore,
    private log: LoggerService,
    private router: Router
  ) {
    this.log.init('PublicUser initialized');
    this.reset();
    this.router.events
      .pipe(
        filter(val => val instanceof RoutesRecognized),
        map((val: RoutesRecognized) => {
          const slug = val.state.root.firstChild.firstChild.params.uid;
          if (!slug) {
            // Wait for animations to finish
            this.delayedReset();
          }
          return slug;
        }), // TODO Currently possible to sign in and go to UID... add history state update for case
        distinctUntilChanged(),
        filter(val => !!val),
        flatMap(slug => {
          this.reset();
          return this.dataService.getPublicUserBySlug(slug).pipe(
            debounceTime(1000),
            map(docs => docs[0])
          );
        })
      )
      .subscribe((data: any) => {
        if (data) {
          this.log.debug('Public user data:', data);
          this.processUserData(data);
        } else {
          PublicUser.exists = false;
          this.log.debug('No public user data available.');
        }
        PublicUser.userDataAvailable$.next(data ? PublicUser.currentUser : null);
      });
  }

  public async getPublicUsers(uids: string[]) {
    const promises = [];
    const uniqueUids = Array.from(new Set(uids));
    for (const uid of uniqueUids) {
      if (!Util.publicUsers[uid]) {
        promises.push(this.dataService.getPublicUser(uid));
      }
    }
    const publicUsers = await Promise.all(promises);
    const time = new Date().getTime();
    for (const publicUser of publicUsers) {
      if (publicUser.photoURL) {
        publicUser.time = time;
        Util.publicUsers[publicUser.uid] = publicUser;
        Util.publicUsers[publicUser.username] = publicUser;
      }
    }
  }

  @Timeout(500)
  private delayedReset() {
    this.reset();
  }

  private processUserData(data: PublicUserModel) {
    PublicUser.exists = true;
    PublicUser.favorites = data.favorites ? data.favorites : {};
    PublicUser.followers = data.followers ? data.followers : {};
    PublicUser.following = data.following ? data.following : {};
    if (PublicUser.lastSeen < data.lastSeen) {
      PublicUser.lastSeen = data.lastSeen ? data.lastSeen : 0;
    }
    PublicUser.publicHistory = data.publicHistory ? data.publicHistory : false;
    PublicUser.photoURL = data.photoURL ? data.photoURL : environment.images.unknownAvatar;
    const favorites = Object.keys(PublicUser.favorites).filter(val => PublicUser.favorites[val].status).length;
    const followers = Object.keys(PublicUser.followers).filter(val => PublicUser.followers[val].status).length;
    const following = Object.keys(PublicUser.following).filter(val => PublicUser.following[val].status).length;
    PublicUser.tracking = {
      favorites,
      followers,
      following,
      comments: data.tracking.comments ? data.tracking.comments : 0,
      finishes: data.tracking.finishes ? data.tracking.finishes : 0,
      playlists: data.tracking.playlists ? data.tracking.playlists : 0,
      plays: data.tracking.plays ? data.tracking.plays : 0,
      shares: data.tracking.shares ? data.tracking.shares : 0
    };
    PublicUser.uid = data.uid ? data.uid : 'UnknownUID';
    PublicUser.username = data.username ? data.username : 'UnknownUser';
  }

  private reset() {
    const model = new PublicUserModel();
    for (const key of Object.keys(model)) {
      PublicUser[key] = model[key];
    }
  }
}
