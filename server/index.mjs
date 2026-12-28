import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const contentPath = path.join(dataDir, "content.json");
const secretPath = path.join(dataDir, "session-secret");
const distDir = path.join(root, "dist");
const prod = process.argv.includes("--prod");
const port = Number(process.env.PORT || 4173);
const host = "127.0.0.1";
const cookieName = "mw_admin";
const maxBodyBytes = 250_000;

function ensureDataDir() {
  fs.mkdirSync(dataDir, { recursive: true });
}

function sessionSecret() {
  ensureDataDir();
  if (fs.existsSync(secretPath)) return fs.readFileSync(secretPath, "utf8").trim();
  const secret = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretPath, secret, { mode: 0o600 });
  return secret;
}

function adminPassword() {
  const value = process.env.ADMIN_PASSWORD;
  return typeof value === "string" && value.length > 0 ? value : "";
}

function safeEqual(left, right) {
  const a = crypto.createHash("sha256").update(left).digest();
  const b = crypto.createHash("sha256").update(right).digest();
  return crypto.timingSafeEqual(a, b);
}

function sign(payload) {
  return crypto.createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readCookies(header) {
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return cookies;
}

function isAuthenticated(req) {
  const token = readCookies(req.headers.cookie)[cookieName];
  if (!token || !token.includes(".")) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

function cookieHeader(req, value, maxAge) {
  const forwarded = String(req.headers["x-forwarded-proto"] || "");
  const secure = forwarded.split(",")[0].trim() === "https" ? "; Secure" : "";
  return `${cookieName}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}

function send(res, status, body, headers = {}) {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": typeof body === "string" ? "text/plain; charset=utf-8" : "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers,
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBodyBytes) {
        reject(new Error("too_large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function loadDefaults() {
  const result = await build({
    absWorkingDir: root,
    entryPoints: [path.join(root, "src/data/content.ts")],
    bundle: true,
    format: "esm",
    write: false,
    platform: "neutral",
  });
  const code = result.outputFiles[0].text;
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  const mod = await import(moduleUrl);
  return {
    content: {
      site: mod.site,
      nav: mod.nav,
      home: mod.home,
      quickFacts: mod.quickFacts,
      projectsPage: mod.projectsPage,
      labPage: mod.labPage,
      expertisePage: mod.expertisePage,
      contactPage: mod.contactPage,
      footer: mod.footer,
      notFound: mod.notFound,
      commandPalette: mod.commandPalette,
    },
    mergeContent: mod.mergeContent,
  };
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateContent(value, defaults) {
  if (!isPlainObject(value)) return "Content must be an object.";
  for (const key of Object.keys(defaults)) {
    if (!(key in value)) return `Missing ${key}.`;
  }
  const checks = [
    [value.site, "site"],
    [value.nav, "nav"],
    [value.home, "home"],
    [value.quickFacts, "quickFacts"],
    [value.projectsPage, "projectsPage"],
    [value.labPage, "labPage"],
    [value.expertisePage, "expertisePage"],
    [value.contactPage, "contactPage"],
    [value.footer, "footer"],
    [value.notFound, "notFound"],
    [value.commandPalette, "commandPalette"],
  ];
  for (const [section, name] of checks) {
    if (!isPlainObject(section)) return `${name} must be an object.`;
  }
  if (!Array.isArray(value.nav.items)) return "Navigation content is invalid.";
  if (!Array.isArray(value.home.philosophy?.paragraphs) || !Array.isArray(value.home.workflow?.steps)) {
    return "Home content is invalid.";
  }
  if (!Array.isArray(value.home.work?.items)) return "Home content is invalid.";
  if (!Array.isArray(value.quickFacts.rows) || !Array.isArray(value.projectsPage.items)) return "Page content is invalid.";
  if (!Array.isArray(value.labPage.steps) || !Array.isArray(value.expertisePage.items)) return "Page content is invalid.";
  if (value.home.work.items.length !== defaults.home.work.items.length) return "Home story list length cannot change here.";
  if (value.projectsPage.items.length !== defaults.projectsPage.items.length) return "Project list length cannot change here.";
  if (value.labPage.steps.length !== defaults.labPage.steps.length) return "Lab step list length cannot change here.";
  if (value.expertisePage.items.length !== defaults.expertisePage.items.length) return "Expertise list length cannot change here.";
  return "";
}

function readSavedContent(defaults) {
  if (!fs.existsSync(contentPath)) return defaults;
  try {
    const parsed = JSON.parse(fs.readFileSync(contentPath, "utf8"));
    const merged = mergeContent(parsed);
    return validateContent(merged, defaults) ? defaults : merged;
  } catch {
    return defaults;
  }
}

function writeSavedContent(content) {
  ensureDataDir();
  const temporary = `${contentPath}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(content, null, 2)}\n`);
  fs.renameSync(temporary, contentPath);
}

const loaded = await loadDefaults();
const defaults = loaded.content;
const mergeContent = loaded.mergeContent;

async function handleApi(req, res) {
  const url = new URL(req.url || "/", `http://${host}`);
  const route = url.pathname;

  if (route === "/api/content" && req.method === "GET") {
    send(res, 200, readSavedContent(defaults));
    return;
  }

  if (route === "/api/auth/session" && req.method === "GET") {
    send(res, 200, {
      authenticated: isAuthenticated(req),
      configured: Boolean(adminPassword()),
    });
    return;
  }

  if (route === "/api/auth/login" && req.method === "POST") {
    if (!adminPassword()) {
      send(res, 503, { error: "ADMIN_PASSWORD needs to be set in environment secrets." });
      return;
    }
    let body;
    try {
      body = JSON.parse(await readBody(req) || "{}");
    } catch {
      send(res, 400, { error: "Send a JSON password." });
      return;
    }
    const password = typeof body.password === "string" ? body.password : "";
    if (!password || !safeEqual(password, adminPassword())) {
      send(res, 401, { error: "That password did not match." });
      return;
    }
    send(res, 200, { authenticated: true }, { "Set-Cookie": cookieHeader(req, makeToken(), 7 * 24 * 60 * 60) });
    return;
  }

  if (route === "/api/auth/logout" && req.method === "POST") {
    send(res, 200, { authenticated: false }, { "Set-Cookie": cookieHeader(req, "", 0) });
    return;
  }

  if ((route === "/api/content" || route === "/api/content/reset") && req.method === "POST") {
    if (!isAuthenticated(req)) {
      send(res, 401, { error: "Unauthorized" });
      return;
    }
    if (route === "/api/content/reset") {
      if (fs.existsSync(contentPath)) fs.unlinkSync(contentPath);
      send(res, 200, defaults);
      return;
    }
    let body;
    try {
      body = JSON.parse(await readBody(req) || "null");
    } catch (error) {
      send(res, error instanceof Error && error.message === "too_large" ? 413 : 400, { error: "Send valid JSON content." });
      return;
    }
    const problem = validateContent(body, defaults);
    if (problem) {
      send(res, 400, { error: problem });
      return;
    }
    writeSavedContent(body);
    send(res, 200, body);
    return;
  }

  send(res, 404, { error: "Not found" });
}

function contentType(filePath) {
  const ext = path.extname(filePath);
  return (
    {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".svg": "image/svg+xml",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".pdf": "application/pdf",
      ".woff2": "font/woff2",
      ".json": "application/json",
    }[ext] || "application/octet-stream"
  );
}

function serveProduction(req, res) {
  const url = new URL(req.url || "/", `http://${host}`);
  const requested = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(distDir, requested === "/" ? "index.html" : requested);
  if (!filePath.startsWith(distDir)) {
    send(res, 403, "Forbidden");
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { "Content-Type": contentType(filePath) });
    fs.createReadStream(filePath).pipe(res);
    return;
  }
  const indexPath = path.join(distDir, "index.html");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  fs.createReadStream(indexPath).pipe(res);
}

const vite = prod
  ? null
  : await (await import("vite")).createServer({
      root,
      server: { middlewareMode: true },
      appType: "spa",
    });

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  if (url.startsWith("/api/")) {
    handleApi(req, res).catch(() => send(res, 500, { error: "Server error" }));
    return;
  }
  if (vite) {
    vite.middlewares(req, res, () => {
      res.statusCode = 404;
      res.end("Not found");
    });
    return;
  }
  serveProduction(req, res);
});

server.listen(port, host, () => {
  console.log(`Portfolio server running at http://${host}:${port}`);
  if (!adminPassword()) console.log("ADMIN_PASSWORD is not set. Edit Mode login is disabled.");
});
