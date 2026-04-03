"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = site => {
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
function getHostname(site) {
    return site
        .replace('http://www.', '')
        .replace('https://www.', '')
        .replace('http://', '')
        .replace('https://', '');
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQuZGVmYXVsdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9lbnZpcm9ubWVudHMvZW52aXJvbm1lbnQuZGVmYXVsdC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFhLFFBQUEsV0FBVyxHQUFHLElBQUksQ0FBQyxFQUFFO0lBQ2hDLE9BQU87UUFDTCxPQUFPLEVBQUU7WUFDUCxPQUFPLEVBQUU7Z0JBQ1AsR0FBRyxFQUFFLGlCQUFpQjtnQkFDdEIsR0FBRyxFQUFFLDhCQUE4QjtnQkFDbkMsS0FBSyxFQUFFLDBCQUEwQjthQUNsQztZQUNELFNBQVMsRUFBRSxjQUFjO1lBQ3pCLElBQUksRUFBRSxVQUFVO1lBQ2hCLEdBQUcsRUFBRSx3QkFBd0I7U0FDOUI7UUFDRCxRQUFRLEVBQUU7WUFDUixPQUFPLEVBQUU7Z0JBQ1AsTUFBTSxFQUFFLElBQUksR0FBRyxxQkFBcUI7Z0JBQ3BDLElBQUksRUFBRSxJQUFJLEdBQUcsbUJBQW1CO2dCQUNoQyxJQUFJLEVBQUUsSUFBSSxHQUFHLG1CQUFtQjthQUNqQztZQUNELFdBQVcsRUFBRSxnRUFBZ0U7WUFDN0UsS0FBSyxFQUFFO2dCQUNMLE1BQU0sRUFBRSxJQUFJLEdBQUcsb0JBQW9CO2dCQUNuQyxTQUFTLEVBQUUsSUFBSSxHQUFHLHVCQUF1QjtnQkFDekMsVUFBVSxFQUFFLElBQUksR0FBRyx3QkFBd0I7Z0JBQzNDLFNBQVMsRUFBRSxJQUFJLEdBQUcsdUJBQXVCO2dCQUN6QyxTQUFTLEVBQUUsSUFBSSxHQUFHLHNCQUFzQjtnQkFDeEMsYUFBYSxFQUFFLElBQUksR0FBRywyQkFBMkI7Z0JBQ2pELGlCQUFpQixFQUFFLElBQUksR0FBRyxnQ0FBZ0M7Z0JBQzFELFdBQVcsRUFBRSxJQUFJLEdBQUcsd0JBQXdCO2dCQUM1QyxlQUFlLEVBQUUsSUFBSSxHQUFHLDZCQUE2QjtnQkFDckQsTUFBTSxFQUFFLElBQUksR0FBRyxtQkFBbUI7YUFDbkM7WUFDRCxNQUFNLEVBQUUsbUJBQW1CO1lBQzNCLElBQUksRUFBRSxJQUFJLEdBQUcsV0FBVztZQUN4QixLQUFLLEVBQUU7Z0JBQ0wsU0FBUyxFQUFFLElBQUksR0FBRyxzQkFBc0I7Z0JBQ3hDLFdBQVcsRUFBRSxJQUFJLEdBQUcsd0JBQXdCO2FBQzdDO1lBQ0QsSUFBSSxFQUFFO2dCQUNKLGlCQUFpQixFQUFFLElBQUksR0FBRywyQkFBMkI7YUFDdEQ7U0FDRjtRQUNELE1BQU0sRUFBRTtZQUNOLFVBQVUsRUFBRTtnQkFDVixRQUFRLEVBQUUsSUFBSSxHQUFHLHVDQUF1QztnQkFDeEQsTUFBTSxFQUFFLElBQUksR0FBRyxxQ0FBcUM7Z0JBQ3BELE1BQU0sRUFBRSxJQUFJLEdBQUcscUNBQXFDO2dCQUNwRCxTQUFTLEVBQUUsSUFBSSxHQUFHLHdDQUF3QztnQkFDMUQsUUFBUSxFQUFFLElBQUksR0FBRyx1Q0FBdUM7Z0JBQ3hELEtBQUssRUFBRSxJQUFJLEdBQUcsb0NBQW9DO2dCQUNsRCxPQUFPLEVBQUUsSUFBSSxHQUFHLHNDQUFzQztnQkFDdEQsS0FBSyxFQUFFLElBQUksR0FBRyxvQ0FBb0M7YUFDbkQ7WUFDRCxLQUFLLEVBQUUsSUFBSSxHQUFHLGtDQUFrQztZQUNoRCxRQUFRLEVBQUUsSUFBSSxHQUFHLDhCQUE4QjtZQUMvQyxhQUFhLEVBQUUsSUFBSSxHQUFHLHdDQUF3QztTQUMvRDtRQUNELFNBQVMsRUFBRTtZQUNULE9BQU8sRUFBRSxJQUFJO1lBQ2IsU0FBUyxFQUFFLENBQUMsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxDQUFDO1NBQ3hFO1FBQ0QsR0FBRyxFQUFFO1lBQ0gsR0FBRyxFQUFFLElBQUk7U0FDVjtRQUNELEtBQUssRUFBRTtZQUNMLFdBQVcsRUFBRSxJQUFJLEdBQUcsVUFBVTtTQUMvQjtRQUNELEdBQUcsRUFBRTtZQUNILElBQUk7WUFDSixhQUFhLEVBQUUsSUFBSSxHQUFHLGFBQWE7WUFDbkMsUUFBUSxFQUFFLFdBQVcsQ0FBQyxJQUFJLENBQUM7WUFDM0IsS0FBSyxFQUFFLGdCQUFnQixHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUM7WUFDM0MsS0FBSyxFQUFFLGdCQUFnQixHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUM7WUFDM0MsS0FBSyxFQUFFLGdCQUFnQixHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUM7WUFDM0MsTUFBTSxFQUFFLGlCQUFpQixHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUM7WUFDN0MsT0FBTyxFQUFFLGtCQUFrQixHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUM7U0FDaEQ7S0FDRixDQUFDO0FBQ0osQ0FBQyxDQUFDO0FBRUYsU0FBUyxXQUFXLENBQUMsSUFBWTtJQUMvQixPQUFPLElBQUk7U0FDUixPQUFPLENBQUMsYUFBYSxFQUFFLEVBQUUsQ0FBQztTQUMxQixPQUFPLENBQUMsY0FBYyxFQUFFLEVBQUUsQ0FBQztTQUMzQixPQUFPLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQztTQUN0QixPQUFPLENBQUMsVUFBVSxFQUFFLEVBQUUsQ0FBQyxDQUFDO0FBQzdCLENBQUMifQ==