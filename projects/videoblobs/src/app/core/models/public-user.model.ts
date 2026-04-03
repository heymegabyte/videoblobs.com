import { environment } from '@environment';
import { PublicUserData } from '@base/constants';

export class PublicUserModel {
  public exists = false;
  public favorites: any = {};
  public followers: any = {};
  public following: any = {};
  public lastSeen = 0;
  public publicHistory = false;
  public photoURL = '';
  public tracking = {
    comments: 0,
    favorites: 0,
    finishes: 0,
    followers: 0,
    following: 0,
    playlists: 0,
    plays: 0,
    shares: 0
  };
  public uid = '';
  public username = '';

  public populate(data: PublicUserData) {
    this.favorites = data.favorites ? data.favorites : {};
    this.followers = data.followers ? data.followers : {};
    this.following = data.following ? data.following : {};
    this.lastSeen = data.lastSeen ? data.lastSeen : 0;
    this.publicHistory = data.publicHistory ? data.publicHistory : false;
    this.photoURL = data.photoURL ? data.photoURL : environment.images.unknownAvatar;
    this.tracking.comments = data.tracking && data.tracking.comments ? data.tracking.comments : 0;
    this.tracking.favorites = data.tracking && data.tracking.favorites ? data.tracking.favorites : 0;
    this.tracking.finishes = data.tracking && data.tracking.finishes ? data.tracking.finishes : 0;
    this.tracking.followers = data.tracking && data.tracking.followers ? data.tracking.followers : 0;
    this.tracking.following = data.tracking && data.tracking.following ? data.tracking.following : 0;
    this.tracking.playlists = data.tracking && data.tracking.playlists ? data.tracking.playlists : 0;
    this.tracking.plays = data.tracking && data.tracking.plays ? data.tracking.plays : 0;
    this.tracking.shares = data.tracking && data.tracking.shares ? data.tracking.shares : 0;
    this.uid = data.uid ? data.uid : 'UnknownUID';
    this.username = data.username ? data.username : 'UnknownUser';
  }
}
