import type { ServerResponse } from "node:http";
import { sessionCookie } from "../_lib/auth.js";
import { methodNotAllowed, sendJson, type ApiRequest } from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") {
    methodNotAllowed(res, "POST");
    return;
  }

  sendJson(res, 200, { authenticated: false }, { "Set-Cookie": sessionCookie("", 0) });
}
