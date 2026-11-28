import { readFileSync } from "node:fs";
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import process from "node:process";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let services;

export function getFirebaseServices() {
  if (!services) {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    const credential = serviceAccountPath
      ? cert(JSON.parse(readFileSync(serviceAccountPath, "utf8")))
      : applicationDefault();
    const app = getApps()[0] ?? initializeApp({ credential });

    services = { auth: getAuth(app), db: getFirestore(app) };
  }

  return services;
}
