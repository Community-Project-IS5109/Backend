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
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    let credential;
    if (serviceAccountJson) {
      let serviceAccount;
      try {
        serviceAccount = JSON.parse(serviceAccountJson);
      } catch {
        throw new Error(
          "FIREBASE_SERVICE_ACCOUNT must contain valid service-account JSON.",
        );
      }
      if (typeof serviceAccount.private_key === "string") {
        serviceAccount.private_key = serviceAccount.private_key.replace(
          /\\n/g,
          "\n",
        );
      }
      credential = cert(serviceAccount);
    } else {
      credential = applicationDefault();
    }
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
