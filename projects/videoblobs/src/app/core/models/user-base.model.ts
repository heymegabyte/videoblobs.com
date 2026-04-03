export class UserBaseModel {
  public creationTime = '';
  public device = {};
  public displayName = '';
  public email = {};
  public favorites = {};
  public features = {};
  public followers = {};
  public following = {};
  public lastSeen = 0;
  public location = {};
  public phoneNumber = '';
  public photoURL = '';
  public preferences = {};
  public preferredLanguage = '';
  public provider = {};
  public tags = {};
  public topics = {};
  public tracking = {
    comments: 0,
    favorites: 0,
    finishes: 0,
    followers: 0,
    following: 0,
    initialized: false,
    playlists: 0,
    plays: 0,
    shares: 0
  };
  public uid = '';
  public username = '';
}
