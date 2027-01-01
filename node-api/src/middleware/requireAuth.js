import { getFirebaseServices } from "../config/firebase.js";
import { getUserProfile } from "../services/userService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.get("authorization") ?? "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "A Firebase bearer token is required." });
  }

  let decoded;
  try {
    decoded = await getFirebaseServices().auth.verifyIdToken(token, true);
  } catch {
    const error = new Error("The Firebase bearer token is invalid or expired.");
    error.status = 401;
    return next(error);
  }

  const profile = await getUserProfile(decoded.uid);
  if (!profile || profile.status !== "approved") {
    const error = new Error("This account is not approved for access.");
    error.status = 403;
    error.code =
      profile?.status === "pending"
        ? "ACCOUNT_PENDING"
        : "ACCOUNT_NOT_APPROVED";
    return next(error);
  }

  req.user = profile;
  next();
});
