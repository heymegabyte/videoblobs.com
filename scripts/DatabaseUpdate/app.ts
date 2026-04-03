import * as firebase from 'firebase-admin';

const credential = firebase.credential.cert(require('./serviceAccountKey.json'));
const app = firebase.initializeApp({
    credential,
    databaseURL: 'https://video-blobs.firebaseio.com',
  });
const db = app.firestore();
const storage = app.storage();

async function runUpdate() {
    const results = await db.collection('media').get();
    console.log(results.docs.length);
    let index = 0;
    results.docs.forEach(async doc => {
        index++;
        const data = doc.data();
        const id = doc.id;
        setTimeout(async () => {
        await db.collection('media').doc(id).set({ favorites: 0, plays: 0, finishes: 0 }, { merge: true });
        }, index * 11);
        console.log(id + ' completed');
    });
}

runUpdate();
