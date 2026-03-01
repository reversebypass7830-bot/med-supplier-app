importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAAW-FgqnbkR7cZEk_c7Qd6anfYqUb1N-g",
  authDomain: "devpharma-18d0b.firebaseapp.com",
  databaseURL: "https://devpharma-18d0b-default-rtdb.firebaseio.com",
  projectId: "devpharma-18d0b",
  storageBucket: "devpharma-18d0b.firebasestorage.app",
  messagingSenderId: "597940091129",
  appId: "1:597940091129:web:a6072601499ab7e2f84a28",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/favicon.ico'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
