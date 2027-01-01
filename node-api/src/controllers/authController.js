import { getFirebaseServices } from "../config/firebase.js";
import {
  createIdentityUser,
  refreshIdentityToken,
  signInIdentityUser,
} from "../services/firebaseIdentityService.js";
import { createPendingUser, getUserProfile } from "../services/userService.js";

const allowedRequestedRoles = new Set(["manager", "data_entry"]);

function httpError(status, code, message, expose = false) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  error.expose = expose;
  return error;
}

function validateCredentials(email, password) {
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    throw httpError(400, "INVALID_EMAIL", "Enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw httpError(
      400,
      "INVALID_PASSWORD",
      "Password must be at least 8 characters.",
    );
  }
}

function firebaseError(error, operation) {
  const code = error.firebaseCode ?? "";
  if (code === "FIREBASE_WEB_API_KEY_MISSING") {
    return httpError(
      500,
      "FIREBASE_CONFIG_MISSING",
      "Firebase Authentication is not configured. Set FIREBASE_WEB_API_KEY in node-api/.env.",
      true,
    );
  }
  if (code === "EMAIL_EXISTS") {
    return httpError(
      409,
      "EMAIL_EXISTS",
      "An account already exists for this email.",
    );
  }
  if (code === "WEAK_PASSWORD") {
    return httpError(400, "WEAK_PASSWORD", "Choose a stronger password.");
  }
  if (code === "INVALID_EMAIL") {
    return httpError(400, "INVALID_EMAIL", "Enter a valid email address.");
  }
  if (code === "TOO_MANY_ATTEMPTS_TRY_LATER") {
    return httpError(
      429,
      "TOO_MANY_ATTEMPTS",
      "Too many attempts. Try again later.",
    );
  }
  if (code === "OPERATION_NOT_ALLOWED") {
    return httpError(
      503,
      "AUTH_PROVIDER_DISABLED",
      "Email and password sign-in is not enabled for this Firebase project.",
    );
  }
  if (!code || code === "SERVICE_UNAVAILABLE" || code === "INTERNAL_ERROR") {
    return httpError(
      503,
      "AUTH_PROVIDER_UNAVAILABLE",
      "Authentication is temporarily unavailable.",
    );
  }
  if (operation === "login") {
    return httpError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }
  return httpError(
    500,
    "SIGNUP_FAILED",
    "Could not create the account at this time.",
  );
}

export async function signUp(req, res) {
  const { name, email, password, requestedRole } = req.body ?? {};
  validateCredentials(email, password);
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    throw httpError(
      400,
      "INVALID_NAME",
      "Enter your name (up to 100 characters).",
    );
  }
  if (!allowedRequestedRoles.has(requestedRole)) {
    throw httpError(
      400,
      "INVALID_ROLE",
      "Choose Manager or Data Entry. Admin access is assigned separately.",
    );
  }

  let identity;
  try {
    identity = await createIdentityUser({
      email: email.trim().toLowerCase(),
      password,
      displayName: name.trim(),
    });
  } catch (error) {
    throw firebaseError(error, "signup");
  }

  try {
    const profile = await createPendingUser({
      uid: identity.localId,
      email: identity.email,
      name: name.trim(),
      requestedRole,
    });
    return res.status(202).json({
      data: { uid: profile.uid, email: profile.email, status: profile.status },
    });
  } catch (error) {
    try {
      await getFirebaseServices().auth.deleteUser(identity.localId);
    } catch (cleanupError) {
      console.error(
        "Could not remove Firebase account after failed signup profile write.",
        cleanupError,
      );
    }
    throw error;
  }
}

export async function logIn(req, res) {
  const { email, password } = req.body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw httpError(
      400,
      "MISSING_CREDENTIALS",
      "Email and password are required.",
    );
  }

  let identity;
  try {
    identity = await signInIdentityUser({
      email: email.trim().toLowerCase(),
      password,
    });
  } catch (error) {
    throw firebaseError(error, "login");
  }

  const profile = await getUserProfile(identity.localId);
  if (!profile || profile.status !== "approved") {
    const pending = profile?.status === "pending";
    throw httpError(
      403,
      pending ? "ACCOUNT_PENDING" : "ACCOUNT_NOT_APPROVED",
      pending
        ? "Your account is waiting for administrator approval."
        : "This account has not been approved for access.",
    );
  }

  return res.json({
    data: {
      idToken: identity.idToken,
      refreshToken: identity.refreshToken,
      expiresIn: identity.expiresIn,
      user: publicProfile(profile),
    },
  });
}

export async function refreshSession(req, res) {
  const { refreshToken } = req.body ?? {};
  if (typeof refreshToken !== "string" || !refreshToken) {
    throw httpError(
      400,
      "MISSING_REFRESH_TOKEN",
      "A refresh token is required.",
    );
  }

  let identity;
  try {
    identity = await refreshIdentityToken(refreshToken);
  } catch {
    throw httpError(
      401,
      "INVALID_REFRESH_TOKEN",
      "Your session has expired. Please sign in again.",
    );
  }

  const profile = await getUserProfile(identity.user_id);
  if (!profile || profile.status !== "approved") {
    throw httpError(
      403,
      "ACCOUNT_NOT_APPROVED",
      "This account is not approved for access.",
    );
  }

  return res.json({
    data: {
      idToken: identity.id_token,
      refreshToken: identity.refresh_token,
      expiresIn: identity.expires_in,
      user: publicProfile(profile),
    },
  });
}

export function getCurrentUser(req, res) {
  return res.json({ data: publicProfile(req.user) });
}

function publicProfile(profile) {
  const { uid, email, name, role, status } = profile;
  return { uid, email, name, role, status };
}
