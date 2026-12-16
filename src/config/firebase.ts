import {
  initializeApp,
  cert,
  getApps,
  getApp,
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import { env } from "./env.js";

const privateKey = env.FIREBASE_PRIVATE_KEY
  .replace(/\\n/g, "\n")
  .trim();

const firebaseApp =
  getApps().length === 0
    ? initializeApp({
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
      })
    : getApp();

export const firestore = getFirestore(firebaseApp);

export async function connectFirestore(): Promise<void> {
  await firestore.collection("_health").limit(1).get();

  console.log("Firebase Firestore connected successfully");
}