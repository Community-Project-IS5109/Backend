import process from "node:process";

const identityToolkitUrl = "https://identitytoolkit.googleapis.com/v1";
const secureTokenUrl = "https://securetoken.googleapis.com/v1";

function configurationError() {
  const error = new Error(
    "FIREBASE_WEB_API_KEY is not configured on the backend.",
  );
  error.firebaseCode = "FIREBASE_WEB_API_KEY_MISSING";
  error.status = 500;
  return error;
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));
  if (response.ok) return payload;

  const error = new Error(
    payload.error?.message ?? "Firebase Authentication request failed.",
  );
  error.firebaseCode = payload.error?.message?.split(" : ")[0];
  error.status = response.status;
  throw error;
}

export async function createIdentityUser({ email, password, displayName }) {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) throw configurationError();

  return parseResponse(
    await fetch(
      `${identityToolkitUrl}/accounts:signUp?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          displayName,
          returnSecureToken: true,
        }),
      },
    ),
  );
}

export async function signInIdentityUser({ email, password }) {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) throw configurationError();

  return parseResponse(
    await fetch(
      `${identityToolkitUrl}/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    ),
  );
}

export async function refreshIdentityToken(refreshToken) {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) throw configurationError();

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  return parseResponse(
    await fetch(`${secureTokenUrl}/token?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    }),
  );
}
