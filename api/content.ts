import type { ServerResponse } from "node:http";
import { isAuthenticated } from "./_lib/auth.js";
import {
  defaultContent,
  readStoredContent,
  supabaseConfig,
  upsertStoredContent,
  validateContent,
  writeSecret,
  type SiteContent,
} from "./_lib/content.js";
import { methodNotAllowed, readJsonBody, sendJson, type ApiRequest } from "./_lib/http.js";

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === "GET") {
    try {
      sendJson(res, 200, await readStoredContent());
    } catch {
      sendJson(res, 200, defaultContent());
    }
    return;
  }

  if (req.method !== "POST") {
    methodNotAllowed(res, "GET, POST");
    return;
  }

  if (!isAuthenticated(req)) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, error instanceof Error && error.message === "too_large" ? 413 : 400, {
      error: "Send valid JSON content.",
    });
    return;
  }

  const defaults = defaultContent();
  const problem = validateContent(body, defaults);
  if (problem) {
    sendJson(res, 400, { error: problem });
    return;
  }

  if (!supabaseConfig() || !writeSecret()) {
    sendJson(res, 503, { error: "Supabase storage is not configured." });
    return;
  }

  try {
    await upsertStoredContent(body as SiteContent);
    sendJson(res, 200, body);
  } catch {
    sendJson(res, 502, { error: "Could not save content to Supabase." });
  }
}
