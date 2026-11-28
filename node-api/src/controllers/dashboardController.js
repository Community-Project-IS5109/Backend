import { getFirebaseServices } from "../config/firebase.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getSummary = asyncHandler(async (req, res) => {
  const { db } = getFirebaseServices();
  const [production, sales, farmers, employees] = await Promise.all([
    db.collection("production").get(),
    db.collection("sales").get(),
    db.collection("farmers").get(),
    db.collection("employees").get(),
  ]);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const productionThisMonthKg = production.docs.reduce((total, document) => {
    const record = document.data();
    const recordDate = new Date(record.date);
    return recordDate >= monthStart
      ? total + (Number(record.greenLeafWeightKg) || 0)
      : total;
  }, 0);
  const revenueLkr = sales.docs.reduce((total, document) => {
    const record = document.data();
    return (
      total +
      (Number(record.totalLkr) ||
        Number(record.quantityKg) * Number(record.unitPriceLkr) ||
        0)
    );
  }, 0);

  const activeFarmers = farmers.docs.filter(
    (document) => document.data().active !== false,
  ).length;
  const activeEmployees = employees.docs.filter(
    (document) => document.data().active !== false,
  ).length;

  res.json({
    data: {
      productionThisMonthKg,
      revenueLkr,
      activeFarmers,
      activeEmployees,
      activeWorkforce: activeFarmers + activeEmployees,
    },
  });
});
