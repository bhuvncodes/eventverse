import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "eventverse-6b2ef.firebaseapp.com",
  projectId: "eventverse-6b2ef",
  storageBucket: "eventverse-6b2ef.firebasestorage.app",
  messagingSenderId: "813371705491",
  appId: "1:813371705491:web:4a87f0f49e3f4b790fe566",
  measurementId: "G-TE5GKTB2PM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Authentication and Firestore references
export const auth = getAuth(app);
export const db = getFirestore(app);
