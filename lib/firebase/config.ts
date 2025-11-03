/**
 * Firebase configuration and initialization
 * Singleton pattern to avoid multiple Firebase instances
 */

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Validate environment variables
// if (typeof window !== "undefined") {
//   const requiredEnvVars = [
//     "NEXT_PUBLIC_FIREBASE_API_KEY",
//     "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
//     "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
//     "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
//   ];

//   const missingVars = requiredEnvVars.filter(
//     (varName) => !process.env[varName]
//   );

//   if (missingVars.length > 0) {
//     console.error(
//       `Missing required environment variables: ${missingVars.join(", ")}`
//     );
//   }
// }

// Initialize Firebase (avoid multiple instances)
let app: FirebaseApp;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Always initialize services (works on both client and server)
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
export default app;
