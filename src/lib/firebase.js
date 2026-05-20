import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyANxVD1egP1-ZXWaj79n4tvjuk3xdcjPvY",
  authDomain: "cinedesk-66e12.firebaseapp.com",
  projectId: "cinedesk-66e12",
  storageBucket: "cinedesk-66e12.firebasestorage.app",
  messagingSenderId: "748466621018",
  appId: "1:748466621018:web:ed2b3a4aea69a50cd5e663",
  measurementId: "G-CGZPZ005QC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize analytics (only in browser)
if (typeof window !== "undefined") {
  getAnalytics(app);
}

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

export { auth, db, googleProvider, facebookProvider };
