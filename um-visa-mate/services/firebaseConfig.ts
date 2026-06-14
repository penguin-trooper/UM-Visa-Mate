import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuration extracted from provided JSON
const firebaseConfig = {
  apiKey: "AIzaSyCJWLswwwjd-nRQNSWRABveuIZ3_waFyd8",
  authDomain: "umvisamate-93d7e.firebaseapp.com",
  projectId: "umvisamate-93d7e",
  storageBucket: "umvisamate-93d7e.firebasestorage.app",
  messagingSenderId: "901516416113",
  appId: "1:901516416113:android:2cbb279cba0cd7099b77d0" 
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
