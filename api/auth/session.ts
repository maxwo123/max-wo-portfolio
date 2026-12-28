import type { ServerResponse } from "node:http";
import { adminPassword, isAuthenticated } from "../_lib/auth.js";
import { methodNotAllowed, sendJson, type ApiRequest } from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "GET") {
    methodNotAllowed(res, "GET");
    return;
  }

  sendJson(res, 200, {
    authenticated: isAuthenticated(req),
    configured: Boolean(adminPassword()),
  });
}
