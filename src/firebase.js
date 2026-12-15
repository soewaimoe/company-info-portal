import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig, isFirebaseConfigured } from "./firebase/config";

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export { isFirebaseConfigured };
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;