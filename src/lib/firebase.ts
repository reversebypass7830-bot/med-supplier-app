import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAAW-FgqnbkR7cZEk_c7Qd6anfYqUb1N-g",
  authDomain: "devpharma-18d0b.firebaseapp.com",
  databaseURL: "https://devpharma-18d0b-default-rtdb.firebaseio.com",
  projectId: "devpharma-18d0b",
  storageBucket: "devpharma-18d0b.firebasestorage.app",
  messagingSenderId: "597940091129",
  appId: "1:597940091129:web:a6072601499ab7e2f84a28",
  measurementId: "G-CH2WYHXKL3"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// Messaging initialization might fail if not in browser or not supported
let messaging: any;
if (typeof window !== 'undefined') {
  try {
    messaging = getMessaging(app);
  } catch (err) {
    console.warn("FCM not supported in this environment");
  }
}

export { app, auth, db, messaging };
