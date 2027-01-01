import "dotenv/config";
import process from "node:process";
import { getApps } from "firebase-admin/app";
import { getFirebaseServices } from "../config/firebase.js";

async function seedAdmin() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const name = process.env.INITIAL_ADMIN_NAME?.trim() || "Forest Hill Admin";

  if (!email || !password || password.length < 8) {
    throw new Error(
      "Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (at least 8 characters) in node-api/.env.",
    );
  }
  if (!process.env.FIREBASE_PROJECT_ID) {
    throw new Error(
      "Set FIREBASE_PROJECT_ID in node-api/.env before bootstrapping the admin.",
    );
  }

  const { auth, db } = getFirebaseServices();
  let user;
  try {
    user = await auth.getUserByEmail(email);
    user = await auth.updateUser(user.uid, { disabled: false });
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    user = await auth.createUser({ email, password, displayName: name });
  }

  const reference = db.collection("users").doc(user.uid);
  const existing = await reference.get();
  const now = new Date().toISOString();
  await reference.set(
    {
      uid: user.uid,
      email: user.email,
      name: user.displayName || name,
      requestedRole: null,
      role: "admin",
      status: "approved",
      approvedBy: "bootstrap",
      approvedAt: existing.data()?.approvedAt ?? now,
      createdAt: existing.data()?.createdAt ?? now,
      updatedAt: now,
    },
    { merge: true },
  );

  console.log(`Admin account is ready for ${email}.`);
  if (existing.exists) {
    console.log("The existing Firebase Auth password was not changed.");
  }
}

try {
  await seedAdmin();
} catch (error) {
  console.error("Admin bootstrap failed:", error.message);
  process.exitCode = 1;
} finally {
  await getApps()[0]?.delete();
}
