importScripts('/assets/js/firebase-app.js');
importScripts('/assets/js/firebase-messaging.js');

firebase.initializeApp({
  'messagingSenderId': '406916999690'
});

const messaging = firebase.messaging();