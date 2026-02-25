// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCV7kJK-7GTRzdNOPXIwshGtAwcimAYzhI",
  authDomain: "pahanpuri.firebaseapp.com",
  projectId: "pahanpuri",
  storageBucket: "pahanpuri.firebasestorage.app",
  messagingSenderId: "8175959805",
  appId: "1:8175959805:web:6d30d1773401c82a6e0894",
  measurementId: "G-ZRJTQ81J56"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);