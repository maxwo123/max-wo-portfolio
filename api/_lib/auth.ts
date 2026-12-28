import crypto from "node:crypto";
import type { IncomingMessage } from "node:http";

export const cookieName = "mw_admin";
export const sessionMaxAgeSeconds = 604800;

export function adminPassword(): string {
  const value = process.env.ADMIN_PASSWORD;
  return typeof value === "string" && value.length > 0 ? value : "";
}

export function passwordsMatch(submitted: string, expected: string): boolean {
  const left = crypto.createHash("sha256").update(submitted).digest();
  const right = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(left, right);
}

function signTimestamp(timestamp: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(timestamp).digest("base64url");
}

export function makeSessionToken(secret: string): string {
  const timestamp = String(Date.now());
  return `${timestamp}.${signTimestamp(timestamp, secret)}`;
}

function readCookie(header: string | undefined, name: string): string {
  if (!header) return "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return "";
}

function signaturesMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isAuthenticated(req: IncomingMessage): boolean {
  const secret = adminPassword();
  if (!secret) return false;
  const token = readCookie(req.headers.cookie, cookieName);
  if (!token.includes(".")) return false;
  const separator = token.indexOf(".");
  const timestamp = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!timestamp || !signature) return false;
  const issuedAt = Number(timestamp);
  if (!Number.isFinite(issuedAt)) return false;
  const ageMs = Date.now() - issuedAt;
  if (ageMs < 0 || ageMs > sessionMaxAgeSeconds * 1000) return false;
  return signaturesMatch(signature, signTimestamp(timestamp, secret));
}

export function sessionCookie(value: string, maxAge: number): string {
  const secure = process.env.VERCEL || process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${cookieName}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
