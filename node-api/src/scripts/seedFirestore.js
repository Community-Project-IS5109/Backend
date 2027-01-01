import "dotenv/config";
import process from "node:process";
import { getApps } from "firebase-admin/app";
import { getFirebaseServices } from "../config/firebase.js";

const today = new Date().toISOString();
const dateOnly = today.slice(0, 10);

const mockRecords = {
  farmers: [
    {
      id: "mock-farmer-001",
      data: {
        farmerId: "F-1001",
        fullName: "Nimal Perera",
        village: "Nuwara Eliya",
        teaGrowingAreaHa: 1.8,
        active: true,
      },
    },
    {
      id: "mock-farmer-002",
      data: {
        farmerId: "F-1002",
        fullName: "Kumari Fernando",
        village: "Hatton",
        teaGrowingAreaHa: 2.4,
        active: true,
      },
    },
  ],
  employees: [
    {
      id: "mock-employee-001",
      data: {
        employeeId: "E-2001",
        fullName: "Saman Silva",
        position: "Factory Manager",
        active: true,
      },
    },
    {
      id: "mock-employee-002",
      data: {
        employeeId: "E-2002",
        fullName: "Ayesha Jayasinghe",
        position: "Quality Inspector",
        active: true,
      },
    },
  ],
  production: [
    {
      id: "mock-production-001",
      data: {
        date: dateOnly,
        batchNumber: "BATCH-2027-001",
        greenLeafWeightKg: 1250,
        farmerId: "F-1001",
      },
    },
    {
      id: "mock-production-002",
      data: {
        date: dateOnly,
        batchNumber: "BATCH-2027-002",
        greenLeafWeightKg: 980,
        farmerId: "F-1002",
      },
    },
  ],
  sales: [
    {
      id: "mock-sale-001",
      data: {
        saleDate: dateOnly,
        batchId: "BATCH-2027-001",
        teaType: "Black Tea",
        marketType: "Local",
        quantityKg: 420,
        unitPriceLkr: 1850,
      },
    },
    {
      id: "mock-sale-002",
      data: {
        saleDate: dateOnly,
        batchId: "BATCH-2027-002",
        teaType: "Green Tea",
        marketType: "Export",
        quantityKg: 310,
        unitPriceLkr: 2400,
      },
    },
  ],
};

async function seedFirestore() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("Set FIREBASE_PROJECT_ID in node-api/.env before seeding.");
  }

  const entries = Object.entries(mockRecords).flatMap(([collection, records]) =>
    records.map((record) => ({ collection, ...record })),
  );

  if (process.argv.includes("--dry-run")) {
    console.log(`Dry run: ${entries.length} mock documents are ready to seed.`);
    for (const { collection, id } of entries) {
      console.log(`${collection}/${id}`);
    }
    return;
  }

  const { db } = getFirebaseServices();
  const batch = db.batch();
  for (const { collection, id, data } of entries) {
    const reference = db.collection(collection).doc(id);
    batch.set(
      reference,
      {
        ...data,
        createdAt: today,
        updatedAt: today,
        createdBy: "mock-seed",
      },
      { merge: true },
    );
  }

  await batch.commit();
  console.log(`Seeded ${entries.length} mock documents into ${projectId}.`);
}

try {
  await seedFirestore();
} catch (error) {
  console.error("Firestore mock data seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await getApps()[0]?.delete();
}
