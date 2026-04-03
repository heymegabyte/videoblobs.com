export const environment = site => {
  return {
    company: {
      address: {
        one: '63 James Street',
        two: 'Morristown, New Jersey 07960',
        three: 'United States of America'
      },
      copyright: 'Megabyte LLC',
      name: 'Megabyte',
      url: 'https://megabyte.space'
    },
    endpoint: {
      comment: {
        delete: site + '/api/comment/delete',
        edit: site + '/api/comment/edit',
        post: site + '/api/comment/post'
      },
      dynamicLink: 'https://firebasedynamiclinks.googleapis.com/v1/shortLinks?key=',
      email: {
        addTag: site + '/api/email/add-tag',
        joinGroup: site + '/api/email/join-group',
        leaveGroup: site + '/api/email/leave-group',
        removeTag: site + '/api/email/remove-tag',
        subscribe: site + '/api/email/subscribe',
        subscribeUser: site + '/api/email/subscribe-user',
        updateMergeFields: site + '/api/email/update-merge-fields',
        unsubscribe: site + '/api/email/unsubscribe',
        unsubscribeUser: site + '/api/email/unsubscribe-user',
        update: site + '/api/email/update'
      },
      ipinfo: 'https://ipinfo.io',
      meta: site + '/api/meta',
      topic: {
        subscribe: site + '/api/topic/subscribe',
        unsubscribe: site + '/api/topic/unsubscribe'
      },
      user: {
        getUniqueUsername: site + '/api/user/unique-username'
      }
    },
    images: {
      credential: {
        facebook: site + '/assets/icons/credential/facebook.png',
        github: site + '/assets/icons/credential/github.png',
        google: site + '/assets/icons/credential/google.png',
        microsoft: site + '/assets/icons/credential/microsoft.png',
        password: site + '/assets/icons/credential/password.png',
        phone: site + '/assets/icons/credential/phone.png',
        twitter: site + '/assets/icons/credential/twitter.png',
        yahoo: site + '/assets/icons/credential/yahoo.png'
      },
      share: site + '/assets/images/default-share.jpg',
      sharealt: site + '/assets/images/alt-share.jpg',
      unknownAvatar: site + '/assets/images/avatars/unknown.min.png'
    },
    languages: {
      default: 'en',
      supported: ['en', 'es', 'pt', 'de', 'fr', 'ru', 'it', 'ar', 'ja', 'zh']
    },
    rss: {
      url: site
    },
    share: {
      fallbackUrl: site + '/welcome'
    },
    url: {
      site,
      advertisement: site + '/assets/ads',
      hostname: getHostname(site),
      image: 'https://image.' + getHostname(site),
      media: 'https://media.' + getHostname(site),
      share: 'https://share.' + getHostname(site),
      stream: 'https://stream.' + getHostname(site),
      uploads: 'https://uploads.' + getHostname(site)
    }
  };
};

function getHostname(site: string) {
  return site
    .replace('http://www.', '')
    .replace('https://www.', '')
    .replace('http://', '')
    .replace('https://', '');
}
