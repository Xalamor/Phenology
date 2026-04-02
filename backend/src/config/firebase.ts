import admin from "firebase-admin";
import serviceAccount from "../firebase-service-account.json";
import { env } from "./env";

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    storageBucket: env.FIREBASE_STORAGE_BUCKET,
  });
}

export const firebaseAdmin = admin;
export const db = admin.firestore();
export const firebaseAuth = admin.auth();
export const storage = admin.storage();