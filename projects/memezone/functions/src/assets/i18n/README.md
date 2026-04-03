The files in this folder use spintax to generate multiple versions of a string using one string. Spintax helps Google recognize every page as having unique content since strings are unlikely to be the same. Here's an example of the spintax used in this project:

INPUT:

|*Hey|Hello|Hi|Yo*| |*person|dude|gangsta*|

OUTPUT: (can end up being any of the following)

Hey person
Hey dude
Hey gangsta
Hello person
Hello dude
Hello gangsta
Hi person
Hi dude
Hi gangsta
Yo person
Yo dude
Yo gangsta

The spintax needs to be written differently for various sections of the website. In the .json file, the different sections are grouped together each with an indicator for what they are for. As an example you will see:

"category-popular-alt" - The section of the website is category-popular and the indicator for what it's for is alt.

## Sections

1. category-popular - This is used for all the category pages when the Popular bottom tab is selected. This is sorted by the number of views on YouTube but is subject to change in its algorithm. A couple examples are:
    * https://videoblobs.com/category/autos-vehicles/popular
    * https://videoblobs.com/category/sports/popular
2. category-latest - This is used for all the category pages when the Latest section. These videos are the most recently added videos. A couple examples are:
    * https://videoblobs.com/category/sports/latest
    * https://videoblobs.com/category/people-blogs/latest
3. category-trending - This is used for all the category pages in the Trending section. This section is currently using the same algorithm as the Popular section but the meta should be written for it in its future state. In its future state, it will be an algorithm based on what people are watching/favoriting. A couple examples are:
    * https://videoblobs.com/category/people-blogs/trending
    * https://videoblobs.com/category/education/trending
4. home - This is the home page. It will be a landing page with lots of call to actions. It will include a slideshow at the top as well as some actionable items below. Special care should be taken when writing this one. It is arguably the most important. The page is currently redirecting to /all/popular but it will have its own page eventually. The URL will be https://videoblobs.com
5. home-popular - This is just like category-popular except all of the categories are included. The URL is https://videoblobs.com/all/popular
6. home-latest - This is just like category-latest except all the categories are included. The URL is https://videoblobs.com/all/latest
7. home-trending - This is just like category-trending except all the categories are included. The URL is https://videoblobs.com/all/trending
8. legal-privacy - This is the Privacy Notice. The URL is https://videoblobs.com/privacy
9. legal-terms - This is the Terms of Service. The URL is https://videoblobs.com/terms
10. settings-general - When a user is logged in they can access this page. It contains General settings. It is available after you login here: https://videoblobs.com/settings/general. You can add new social media login accounts here as well as a few more things
11. settings-customize - After you login you can see the page here: https://videoblobs.com/settings/customize. This is where you can manage your notifications and set your avatar.
12. settings-security - After you login you can manage your security settings on this page such as changing your password, deleteing your account or viewing your account history. URL: https://videoblobs.com/settings/security
13. user-favorites - Logged in users which are automatically assigned a username (if they did not choose one during the login process) can view and manage the order of their favorites here. An example URL is: https://videoblobs.com/user/neutral-orange-flamingo/favorites (Note: if you can't access the page you might have to manually sign in and go to the favorites page)
14. user-favorites-none - This is a favorites page for a registered user that has no favorites.
15. user-following - This page which is not developed yet will show the users that a logged in user is following
16. user-following-none - This page which is not developed yet will be the following page for a user that is not following anyone yet
17. user-followers - This page which is not yet developed will show the users that are following a specific user
18. user-followers-none - This page which is not yet developed is just like user-followers except the user has no followers yet
19. user-history - This page shows the play history for a given user (e.g. https://videoblobs.com/user/neutral-orange-flamingo/playlists)
20. user-history-none - This page is a user-history page for a user that does not have any plays in their history yet
21. user-history-private - This page is a user-history page for a user that has not made their play history public
22. user-playlists - This page is where a users playlists will be visible
23. user-playlists-none - This page is where a users playlists would be visible but they have no playlists yet
24. search - This page is for the search page without a query
25. search-term - This page is for the search with a specific query (available for injection using the variables shown below)
26. video - This is an extremely important one that is not written yet. This is for all of the video pages so thousands of pages will use this one. Care has to be taken to write engaging meta descriptions that are applicable for the vast majority of the videos

## Types/Indicators

1. alt - This is for screen readers and is attached to the share image for a given page. It is used on Twitter and Facebook when sharing an image tied to a page. This should resemble the title/description and should be a maximum of 300 characters. Please get creative on this one.
2. desc - This is the main description of the page. It is shown in places like Google search results and in the RSS feed. It should be a maximum of 140 CHARACTERS and should probably one or two captivating sentences.
3. keywords - These are essentially words or phrases that you can add a # to share them on Twitter. The current keywords are very repetitive. Please use your creativity and make them all somewhat unique. Do some keyword research as well.
4. short - This is a short description used when sharing a page. It should be a MAXIMUM of 80 CHARACTERS LONG because in the share description there will also be keywords attached with # in front of them.
5. title - 60 CHARACTERS OR LESS - This should be a good title for the page. This is shown on the open tab, in search results, and in social shares as the title. Don't turn it into a sentence. An output could be something like "Watch Amazing Sports Clips | Video Blobs" or for a video you might just write "Watch {{ VideoTitleHere }}". The current titles in the en.json file are crap.

## Variables

For all of the sections, you should make heavy use of variables. These variables allow you to inject things like the number of views a video has or the search term (for the search-term Section). This is the list of variables you have at your disposal. To use the variable, see the en.json for examples. You simply copy the thing that looks like {0.variable} into the place where you want it to be injected.

1. For home-latest, home-popular, and home-trending you should use the following variables:
    * {0.count} - Number of all of the videos
    * {1.site} - Title of the site (e.g. "Video Blobs")
    * {2.language} - The language of the site (e.g. "English"). You may or may not want to use this. Keep in mind, that this site will be translated into multiple languages.
2. For category-latest, category-popular, and category-trending you can use the following variables:
    * {0.category} - The category (e.g. "Film & Animation)
    * {1.count} - The number of videos in the collection that belong to the category
    * {2.site} - Title of the site (e.g. "Video Blobs")
    * {3.language} - The language
3. For search and search-term, you can use the following:
    * {0.count} - The number of search results for that search term
    * {1.language} - The language the result is in
    * {2.term} - The search term
    * {3.site} - Title of the site (e.g. "Video Blobs")
4. For all the user pages, you can use:
    * {0.favorites} - The number of favorites that user has
    * {1.followers} - The number of followers that user has
    * {2.following} - The number of users that user is following
    * {3.playlists} - The number of playlists that user has
    * {4.plays} - The number of videos that user has played/the number of videos in their play history
    * {5.site} - Title of the site (e.g. "Video Blobs")
    * {6.username} - The username of the user. This is also in the URL
    * {7.language} - The language
5. For the video pages (e.g. the video Section), you can use the following variables:
    * {0.comments} - The number of comments on the video. This feature is not yet implemented.
    * {1.dislikes} - The number of dislikes that video received on YouTube
    * {2.favorites} - The number of favorites that video received on Video Blobs
    * {3.likes} - The number of likes that video received on YouTube
    * {4.plays} - The number of plays that video received on Video Blobs
    * {5.site} - Title of the site (e.g. "Video Blobs")
    * {6.views} - The number of views that video received on YouTube
    * {7.language} - The language