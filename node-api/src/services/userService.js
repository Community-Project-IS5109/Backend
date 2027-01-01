import { getFirebaseServices } from "../config/firebase.js";

const usersCollection = "users";

export async function getUserProfile(uid) {
  const snapshot = await getFirebaseServices()
    .db.collection(usersCollection)
    .doc(uid)
    .get();
  return snapshot.exists ? { uid: snapshot.id, ...snapshot.data() } : null;
}

export async function createPendingUser({ uid, email, name, requestedRole }) {
  const now = new Date().toISOString();
  const profile = {
    uid,
    email,
    name,
    requestedRole,
    role: null,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  await getFirebaseServices()
    .db.collection(usersCollection)
    .doc(uid)
    .create(profile);
  return profile;
}

export async function listPendingUsers() {
  const snapshot = await getFirebaseServices()
    .db.collection(usersCollection)
    .where("status", "==", "pending")
    .get();

  return snapshot.docs
    .map((document) => ({ uid: document.id, ...document.data() }))
    .sort((left, right) =>
      (left.createdAt ?? "").localeCompare(right.createdAt ?? ""),
    );
}

export async function approvePendingUser(uid, role, approvedBy) {
  const db = getFirebaseServices().db;
  const reference = db.collection(usersCollection).doc(uid);
  const now = new Date().toISOString();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists) return null;
    if (snapshot.data().status !== "pending") return false;

    transaction.update(reference, {
      role,
      status: "approved",
      approvedBy,
      approvedAt: now,
      updatedAt: now,
    });
    return {
      uid,
      ...snapshot.data(),
      role,
      status: "approved",
      approvedBy,
      approvedAt: now,
      updatedAt: now,
    };
  });
}

export async function rejectPendingUser(uid, rejectedBy) {
  const db = getFirebaseServices().db;
  const reference = db.collection(usersCollection).doc(uid);
  const now = new Date().toISOString();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists) return null;
    if (snapshot.data().status !== "pending") return false;

    transaction.update(reference, {
      status: "rejected",
      rejectedBy,
      rejectedAt: now,
      updatedAt: now,
    });
    return {
      uid,
      ...snapshot.data(),
      status: "rejected",
      rejectedBy,
      rejectedAt: now,
      updatedAt: now,
    };
  });
}
