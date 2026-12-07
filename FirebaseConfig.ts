// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAQorHT67U5jDwanWjdtYHamj_x0VV3jg0",
  authDomain: "test-366ad.firebaseapp.com",
  projectId: "test-366ad",
  storageBucket: "test-366ad.firebasestorage.app",
  messagingSenderId: "883982983466",
  appId: "1:883982983466:web:bef61bd116aba088e47e53",
  measurementId: "G-RKRF8RGZFX"
};

// Konfigurasi OAuth Client ID untuk Google & Facebook Login (tanpa input token manual)
// Isi dari Google Cloud Console / Firebase Authentication & Meta Developers Console
export const OAUTH_CONFIG = {
  googleWebClientId: "",
  googleAndroidClientId: "",
  googleIosClientId: "",
  facebookAppId: "",
};

// Initialize Firebase
export const FIREBASE_APP = initializeApp(firebaseConfig);
export const FIREBASE_AUTH = getAuth(FIREBASE_APP);
export const FIREBASE_DB = getFirestore(FIREBASE_APP);
