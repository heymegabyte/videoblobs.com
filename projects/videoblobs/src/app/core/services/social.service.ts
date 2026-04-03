import { Injectable } from '@angular/core';
import { LoginProvider } from '@base/constants';
import { Service } from '@base/core/decorators/service.decorator';
import { User } from '@base/core/user.static';

@Service()
@Injectable({
  providedIn: 'root'
})
export class SocialService {
  constructor() {}

  public processProfile(provider: LoginProvider, profile: any) {
    switch (provider) {
      case LoginProvider.Facebook:
        this.facebookProfile(profile);
        break;
      case LoginProvider.GitHub:
        this.githubProfile(profile);
        break;
      case LoginProvider.Google:
        this.googleProfile(profile);
        break;
      case LoginProvider.Microsoft:
        this.microsoftProfile(profile);
        break;
      case LoginProvider.Twitter:
        this.twitterProfile(profile);
        break;
      case LoginProvider.Yahoo:
        this.yahooProfile(profile);
        break;
    }
  }

  private facebookProfile(profile: any) {}

  private githubProfile(profile: any) {
    if (profile.blog) {
      User.profiles.githubBlog = profile.blog;
    }
    if (profile.html_url) {
      User.profiles.githubLink = profile.html_url;
    }
  }

  private googleProfile(profile: any) {
    if (profile.gender) {
      User.gender = profile.gender;
    }
    if (profile.link) {
      User.profiles.googleLink = profile.link;
    }
    if (profile.locale) {
      this.profilePreferredLanguage(profile.locale);
    }
    if (profile.verified_email) {
      this.profileVerifiedEmail(profile.email);
    }
  }

  private microsoftProfile(profile: any) {
    if (profile.preferredLanguage) {
      this.profilePreferredLanguage(profile.preferredLanguage);
    }
    if (profile.mobilePhone) {
      // TODO
    }
  }

  private profileNotificationPreference(preferred: boolean) {}

  private profilePreferredLanguage(language: string) {}

  private profileVerifiedEmail(email: string) {}

  private twitterEntities(urlEntities: any[]) {}

  private twitterProfile(profile: any) {
    if (profile.screen_name) {
      User.profiles.twitterHandle = profile.screen_name;
    }
    if (profile.lang) {
      this.profilePreferredLanguage(profile.lang);
    }
    if (profile.notifications) {
      this.profileNotificationPreference(profile.notifications);
    }
    if (profile.verified) {
      this.profileVerifiedEmail(profile.email);
    }
    if (profile.entities && profile.entities.url && profile.entities.url.urls && profile.entities.url.urls.length) {
      this.twitterEntities(profile.entities.url.urls);
    }
  }

  private async yahooProfile(profile: any) {
    if (profile.birthdate) {
      User.birthdate = profile.birthdate;
    }
    if (profile.email_verified) {
      this.profileVerifiedEmail(profile.email);
    }
    if (profile.locale) {
      this.profilePreferredLanguage(profile.locale);
    }
    if (!User.email && profile.email) {
      User.email.address = profile.email;
      await User.ref.updateEmail(profile.email);
    }
    if (!User.photoURL && profile.picture) {
      await User.ref.updateProfile({
        photoURL: profile.picture
      });
      User.photoURL = profile.picture;
    }
  }
}
