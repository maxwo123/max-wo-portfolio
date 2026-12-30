import { defaultContent, mergeContent, type SiteContent } from "../../src/data/content.js";

export type { SiteContent };

const contentId = "default";

export function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "") ?? "";
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
  if (!url || !key) return null;
  return { url, key };
}

export function writeSecret(): string {
  const value = process.env.SUPABASE_WRITE_SECRET;
  return typeof value === "string" && value.length > 0 ? value : "";
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function validateContent(value: unknown, defaults: SiteContent): string {
  if (!isPlainObject(value)) return "Content must be an object.";
  for (const key of Object.keys(defaults)) {
    if (!(key in value)) return `Missing ${key}.`;
  }
  const checks: Array<[unknown, string]> = [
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
  const nav = value.nav as Record<string, unknown>;
  const home = value.home as Record<string, unknown>;
  const quickFacts = value.quickFacts as Record<string, unknown>;
  const projectsPage = value.projectsPage as Record<string, unknown>;
  const labPage = value.labPage as Record<string, unknown>;
  const expertisePage = value.expertisePage as Record<string, unknown>;
  const philosophy = home.philosophy;
  const workflow = home.workflow;
  const work = home.work;
  if (!Array.isArray(nav.items)) return "Navigation content is invalid.";
  if (!isPlainObject(philosophy) || !Array.isArray(philosophy.paragraphs)) return "Home content is invalid.";
  if (!isPlainObject(workflow) || !Array.isArray(workflow.steps)) return "Home content is invalid.";
  if (!isPlainObject(work) || !Array.isArray(work.items)) return "Home content is invalid.";
  if (!Array.isArray(quickFacts.rows) || !Array.isArray(projectsPage.items)) return "Page content is invalid.";
  if (!Array.isArray(labPage.steps) || !Array.isArray(expertisePage.items)) return "Page content is invalid.";
  if (work.items.length !== defaults.home.work.items.length) return "Home story list length cannot change here.";
  if (projectsPage.items.length !== defaults.projectsPage.items.length) return "Project list length cannot change here.";
  if (labPage.steps.length !== defaults.labPage.steps.length) return "Lab step list length cannot change here.";
  if (expertisePage.items.length !== defaults.expertisePage.items.length) {
    return "Expertise list length cannot change here.";
  }
  for (const item of work.items) {
    if (!isPlainObject(item) || !Array.isArray(item.paragraphs) || !Array.isArray(item.links)) {
      return "Home story content is invalid.";
    }
    if (item.skills !== undefined && !Array.isArray(item.skills)) {
      return "Home story content is invalid.";
    }
  }
  return "";
}

function supabaseHeaders(key: string): Record<string, string> {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

export async function readStoredContent(): Promise<SiteContent> {
  const defaults = defaultContent();
  const config = supabaseConfig();
  if (!config) return defaults;

  const response = await fetch(
    `${config.url}/rest/v1/portfolio_content?id=eq.${contentId}&select=content`,
    { headers: supabaseHeaders(config.key) },
  );
  if (!response.ok) {
    throw new Error(`Supabase read failed with status ${response.status}.`);
  }
  const rows = (await response.json()) as Array<{ content?: unknown }>;
  const stored = rows[0]?.content;
  if (!stored) return defaults;
  const merged = mergeContent(stored);
  return validateContent(merged, defaults) ? defaults : merged;
}

export async function upsertStoredContent(content: SiteContent): Promise<void> {
  const config = supabaseConfig();
  const secret = writeSecret();
  if (!config || !secret) {
    throw new Error("Supabase write is not configured.");
  }
  const response = await fetch(`${config.url}/rest/v1/rpc/upsert_portfolio_content`, {
    method: "POST",
    headers: supabaseHeaders(config.key),
    body: JSON.stringify({ p_secret: secret, p_content: content }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Supabase upsert failed with status ${response.status}.`);
  }
}

export async function resetStoredContent(): Promise<void> {
  const config = supabaseConfig();
  const secret = writeSecret();
  if (!config || !secret) {
    throw new Error("Supabase write is not configured.");
  }
  const response = await fetch(`${config.url}/rest/v1/rpc/reset_portfolio_content`, {
    method: "POST",
    headers: supabaseHeaders(config.key),
    body: JSON.stringify({ p_secret: secret }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Supabase reset failed with status ${response.status}.`);
  }
}

export { defaultContent, mergeContent };
