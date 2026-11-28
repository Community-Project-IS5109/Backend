import { getFirebaseServices } from "../config/firebase.js";

export async function listRecords(collectionName, limit) {
  const snapshot = await getFirebaseServices()
    .db.collection(collectionName)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
}

export async function getRecord(collectionName, id) {
  const document = await getFirebaseServices()
    .db.collection(collectionName)
    .doc(id)
    .get();
  return document.exists ? { id: document.id, ...document.data() } : null;
}

export async function createRecord(collectionName, data, userId) {
  const now = new Date().toISOString();
  const reference = await getFirebaseServices()
    .db.collection(collectionName)
    .add({
      ...data,
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
    });

  return {
    id: reference.id,
    ...data,
    createdAt: now,
    updatedAt: now,
    createdBy: userId,
  };
}

export async function updateRecord(collectionName, id, data) {
  const reference = getFirebaseServices().db.collection(collectionName).doc(id);
  const existing = await reference.get();
  if (!existing.exists) return null;

  const update = { ...data, updatedAt: new Date().toISOString() };
  await reference.update(update);
  return { id, ...existing.data(), ...update };
}

export async function deleteRecord(collectionName, id) {
  const reference = getFirebaseServices().db.collection(collectionName).doc(id);
  const existing = await reference.get();
  if (!existing.exists) return false;

  await reference.delete();
  return true;
}
