// src/lib/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { browserSessionPersistence, initializeAuth, signInAnonymously } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDvbQRE17f3q_Ijre-aCwN0ZQXJAh8Wgp4",
  authDomain: "sambungkata-7220a.firebaseapp.com",
  projectId: "sambungkata-7220a",
  storageBucket: "sambungkata-7220a.firebasestorage.app",
  messagingSenderId: "731781511864",
  appId: "1:731781511864:web:ef08debe740a1f6ca6124d",
  measurementId: "G-475JJ47JGH",
  // databaseURL biasanya dibutuhkan jika region bukan us-central1
  databaseURL: "https://sambungkata-7220a-default-rtdb.asia-southeast1.firebasedatabase.app" 
};

// Initialize Firebase (Prevent multiple initializations in Next.js)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getDatabase(app);

// Analytics hanya jalan di client
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) getAnalytics(app);
  });
}

// Identitas tanpa akun, berlaku per tab, supaya aturan database bisa membedakan pemain.
let auth;
async function signInPlayer() {
  auth ??= initializeAuth(app, { persistence: browserSessionPersistence });
  await auth.authStateReady();
  return (auth.currentUser ?? (await signInAnonymously(auth)).user).uid;
}

export { db, signInPlayer };
