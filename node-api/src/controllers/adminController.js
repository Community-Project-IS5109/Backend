import { getFirebaseServices } from "../config/firebase.js";
import {
  approvePendingUser,
  listPendingUsers,
  rejectPendingUser,
} from "../services/userService.js";

const assignableRoles = new Set(["manager", "data_entry"]);

function httpError(status, code, message) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

export async function getPendingUsers(req, res) {
  res.json({ data: await listPendingUsers() });
}

export async function approveUser(req, res) {
  const { role } = req.body ?? {};
  if (!assignableRoles.has(role)) {
    throw httpError(
      400,
      "INVALID_ROLE",
      "Approved users must be assigned Manager or Data Entry.",
    );
  }

  const profile = await approvePendingUser(req.params.uid, role, req.user.uid);
  if (!profile)
    throw httpError(404, "USER_NOT_FOUND", "Signup request not found.");
  if (profile === false)
    throw httpError(
      409,
      "REQUEST_ALREADY_REVIEWED",
      "This signup request was already reviewed.",
    );

  await getFirebaseServices().auth.updateUser(req.params.uid, {
    disabled: false,
  });
  res.json({ data: profile });
}

export async function rejectUser(req, res) {
  const profile = await rejectPendingUser(req.params.uid, req.user.uid);
  if (!profile)
    throw httpError(404, "USER_NOT_FOUND", "Signup request not found.");
  if (profile === false)
    throw httpError(
      409,
      "REQUEST_ALREADY_REVIEWED",
      "This signup request was already reviewed.",
    );

  try {
    await getFirebaseServices().auth.updateUser(req.params.uid, {
      disabled: true,
    });
  } catch (error) {
    console.error("Could not disable rejected Firebase account.", error);
  }
  res.json({ data: { uid: profile.uid, status: profile.status } });
}
