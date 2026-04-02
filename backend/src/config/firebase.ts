import admin from "firebase-admin";
import fs from "node:fs";
import path from "node:path";
import { env } from "./env";

type ServiceAccountJson = admin.ServiceAccount & {
  project_id?: string;
};

function loadServiceAccount(): ServiceAccountJson {
  const candidates = [
    path.resolve(process.cwd(), "src/firebase-service-account.json"),
    path.resolve(process.cwd(), "dist/firebase-service-account.json"),
  ];

  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) {
      continue;
    }

    return JSON.parse(fs.readFileSync(candidate, "utf-8")) as ServiceAccountJson;
  }

  throw new Error(
    "Firebase service account file not found. Put it in backend/src/firebase-service-account.json"
  );
}

const serviceAccount = loadServiceAccount();

function normalizeBucketName(bucketName: string | undefined): string {
  if (!bucketName) {
    return "";
  }

  return bucketName
    .trim()
    .replace(/^gs:\/\//, "")
    .replace(/^https?:\/\/storage.googleapis.com\//, "")
    .replace(/\/+$/, "");
}

function resolveStorageBucket(): string {
  const explicitBucketName = normalizeBucketName(env.FIREBASE_STORAGE_BUCKET);

  if (explicitBucketName) {
    return explicitBucketName;
  }

  const projectId = typeof serviceAccount.project_id === "string"
    ? serviceAccount.project_id.trim()
    : "";

  if (projectId) {
    return `${projectId}.firebasestorage.app`;
  }

  return "";
}

const storageBucket = resolveStorageBucket();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    ...(storageBucket ? { storageBucket } : {}),
  });
}

export const firebaseAdmin = admin;
export const db = admin.firestore();
export const firebaseAuth = admin.auth();
export const storage = admin.storage();
export const defaultStorageBucketName = storageBucket;