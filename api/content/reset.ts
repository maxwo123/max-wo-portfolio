import type { ServerResponse } from "node:http";
import { isAuthenticated } from "../_lib/auth.js";
import { defaultContent, resetStoredContent, supabaseConfig, writeSecret } from "../_lib/content.js";
import { methodNotAllowed, sendJson, type ApiRequest } from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== "POST") {
    methodNotAllowed(res, "POST");
    return;
  }

  if (!isAuthenticated(req)) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }

  if (!supabaseConfig() || !writeSecret()) {
    sendJson(res, 503, { error: "Supabase storage is not configured." });
    return;
  }

  try {
    await resetStoredContent();
    sendJson(res, 200, defaultContent());
  } catch {
    sendJson(res, 502, { error: "Could not reset content in Supabase." });
  }
}
