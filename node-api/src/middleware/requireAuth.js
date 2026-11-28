import { getFirebaseServices } from "../config/firebase.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.get("authorization") ?? "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "A Firebase bearer token is required." });
  }

  req.user = await getFirebaseServices().auth.verifyIdToken(token);
  next();
});
