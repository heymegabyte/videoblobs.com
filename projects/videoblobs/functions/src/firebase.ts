import * as functions from 'firebase-functions';

import { CommentData, CommentService, VoteData } from './comment/comment.service';
import { EmailService } from './email/email.service';
import { main, server } from './main';
import { SocialService } from './social/social.service';
import { YouTubeService } from './video/youtube/youtube.service';
// import { CoconutService } from './video/coconut/coconut.service';

export const API = functions.https.onRequest(server);

export const CommentOnCreate = functions.firestore
  .document('comments/{conversationId}/messages/{messageId}')
  .onCreate(async (snapshot, context) => {
    const app = await main;
    const data: CommentData | any = snapshot.data();
    await app.get(CommentService).commentCreated(context.params.conversationId, data);
  });

export const CommentOnUpdate = functions.firestore
  .document('comments/{conversationId}/messages/{messageId}')
  .onUpdate(async (change, context) => {
    const app = await main;
    const after: CommentData | any = change.after.data();
    const before: CommentData | any = change.before.data();
    await app
      .get(CommentService)
      .commentUpdated(context.params.conversationId, context.params.messageId, before, after);
  });

export const CommentRating = functions.firestore
  .document('comments/{conversationId}/messages/{messageId}/votes/{uid}')
  .onWrite(async (change, context) => {
    const app = await main;
    const after: VoteData | any = change.after.data();
    const before: VoteData | any = change.before.data();
    await app.get(CommentService).updateRating(context.params.conversationId, context.params.messageId, before, after);
  });

export const DailyJob = functions.pubsub.topic('daily-tick').onPublish(async () => {
  const app = await main;
  await app.get(SocialService).dailyPost();
});
/*async function testDailyJob() {
  const app = await main;
  await app.get(SocialService).dailyPost();
}

testDailyJob();*/

export const NewUser = functions.auth.user().onCreate(async user => {
  const app = await main;
  const mergeFields = {
    displayName: user.displayName,
    phoneNumber: user.phoneNumber,
    photoURL: user.photoURL,
    uid: user.uid
  };
  await app.get(EmailService).subscribe({
    mergeFields,
    email: user.email
  });
});

export const YouTubeScraper = functions.pubsub.topic('fourteen-minute-tick').onPublish(async () => {
  const app = await main;
  await app.get(YouTubeService).processNextTerm();
});

/*async function testScraper() {
  const app = await main;
  await app.get(YouTubeService).processNextTerm();
}

testScraper();*/

/*async function testPinterest() {
  const app = await main;
  const image = await app.get(SocialService).acquirePinterestShareImage('--sQshdkpj0', 'Hey yo this is a title', 53949343, 344395353, 34345, 'en');
  await app.get(SocialService).postPinterest({
    canonical: 'https://videoblobs.com/video/Tanner%20Fox%20-%20We%\
    20Do%20It%20Best%20(Official%20Music%20Video)%20feat.%20Dylan%20Matthew%20%26%20Taylor%20Alesia-HSu21_qc2kA',
    description: 'Hey yo this is a test pinterest desc',
    image: 'https://videoblobs.com/assets/share/default.jpg',
    imagealt: 'Pinterest image alt',
    keywords: 'hey yo',
    path: 'video/Tanner%20Fox%20-%20We%20Do%20It%20Best%20(Official%20Music%20Video)%20feat.%20Dylan%20Matthew%20%26%20Taylor%20Alesia-HSu21_qc2kA',
    shortdesc: 'Test short desc',
    shorturl: 'https://vblobs.com/twitter',
    title: 'Holla atcha boy'
  }, image, '--sQshdkpj0');
}

testPinterest(); */
