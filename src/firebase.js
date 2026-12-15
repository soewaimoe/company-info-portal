import { initializeApp } from "firebase/app";
import { browserSessionPersistence, getAuth, setPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig, isFirebaseConfigured } from "./firebase/config";

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export { isFirebaseConfigured };
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

let sessionPersistencePromise;

export function initializeAuthPersistence() {
  if (!auth) {
    return Promise.reject(new Error("Firebase Auth is not configured."));
  }
  if (!sessionPersistencePromise) {
    sessionPersistencePromise = setPersistence(auth, browserSessionPersistence);
  }
  return sessionPersistencePromise;
}
