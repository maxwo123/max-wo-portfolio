import type { ServerResponse } from "node:http";
import {
  adminPassword,
  makeSessionToken,
  passwordsMatch,
  sessionCookie,
  sessionMaxAgeSeconds,
} from "../_lib/auth.js";
import { methodNotAllowed, readJsonBody, sendJson, type ApiRequest } from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") {
    methodNotAllowed(res, "POST");
    return;
  }

  const expected = adminPassword();
  if (!expected) {
    sendJson(res, 503, { error: "Admin password not configured" });
    return;
  }

  let body: unknown;
  try {
    body = (await readJsonBody(req)) ?? {};
  } catch {
    sendJson(res, 400, { error: "Send a JSON password." });
    return;
  }

  const password =
    body && typeof body === "object" && "password" in body && typeof body.password === "string"
      ? body.password
      : "";
  if (!password || !passwordsMatch(password, expected)) {
    sendJson(res, 401, { error: "That password did not match." });
    return;
  }

  sendJson(
    res,
    200,
    { authenticated: true },
    { "Set-Cookie": sessionCookie(makeSessionToken(expected), sessionMaxAgeSeconds) },
  );
}
