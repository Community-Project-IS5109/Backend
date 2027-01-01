import { existsSync, readFileSync } from "node:fs";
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
    if (serviceAccountPath && !existsSync(serviceAccountPath)) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_PATH does not point to an existing file. " +
          "Set it to the downloaded service-account JSON path in node-api/.env, " +
          "or clear it and configure Google Application Default Credentials.",
      );
    }
    const credential = serviceAccountPath
      ? cert(JSON.parse(readFileSync(serviceAccountPath, "utf8")))
      : applicationDefault();
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const app =
      getApps()[0] ??
      initializeApp({
        credential,
        ...(projectId ? { projectId } : {}),
      });

    services = { auth: getAuth(app), db: getFirestore(app) };
  }

  return services;
}
