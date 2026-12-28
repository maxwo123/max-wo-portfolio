import { exportContentFile, type SiteContent } from "./data/content";

type SessionState = {
  authenticated: boolean;
  configured: boolean;
};

type EditKind = "single" | "multiline";

const editQuery = "edit";

let contentRef: SiteContent | null = null;
let defaultsRef: SiteContent | null = null;
let dirty = false;
let savedFlash = false;
let editing = false;
let session: SessionState = { authenticated: false, configured: true };
let onChange: (() => void) | null = null;

export function setEditorContent(content: SiteContent, defaults: SiteContent) {
  contentRef = content;
  defaultsRef = defaults;
}

export function setEditorRenderer(renderer: () => void) {
  onChange = renderer;
}

export function isEditMode() {
  return editing && session.authenticated;
}

export function wantsEditMode() {
  const params = new URLSearchParams(window.location.search);
  return window.location.pathname === "/edit" || params.get(editQuery) === "1" || sessionStorage.getItem("portfolio-edit") === "1";
}

export function editHref(href: string) {
  if (!isEditMode() || !href.startsWith("/")) return href;
  const url = new URL(href, window.location.origin);
  url.searchParams.set(editQuery, "1");
  return `${url.pathname}${url.search}`;
}

function setPath(path: string, value: string) {
  if (!contentRef || !path) return;
  const parts = path.split(".");
  let cursor: unknown = contentRef;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (!cursor || typeof cursor !== "object") return;
    cursor = (cursor as Record<string, unknown>)[parts[index]];
  }
  if (!cursor || typeof cursor !== "object") return;
  (cursor as Record<string, unknown>)[parts[parts.length - 1]] = value;
  dirty = true;
  savedFlash = false;
  updateBar();
}

function getPath(path: string): string {
  if (!contentRef || !path) return "";
  let cursor: unknown = contentRef;
  for (const part of path.split(".")) {
    if (!cursor || typeof cursor !== "object") return "";
    cursor = (cursor as Record<string, unknown>)[part];
  }
  return typeof cursor === "string" ? cursor : "";
}

function markDirtyFromDom() {
  dirty = true;
  savedFlash = false;
  updateBar();
}

async function readSession(): Promise<SessionState> {
  try {
    const response = await fetch("/api/auth/session", { credentials: "same-origin" });
    if (!response.ok) return { authenticated: false, configured: false };
    const data = (await response.json()) as SessionState;
    return {
      authenticated: Boolean(data.authenticated),
      configured: Boolean(data.configured),
    };
  } catch {
    return { authenticated: false, configured: false };
  }
}

export async function refreshSession() {
  session = await readSession();
  return session;
}

function enterEditUrl() {
  const path = window.location.pathname === "/edit" ? "/" : window.location.pathname;
  const url = new URL(path, window.location.origin);
  url.searchParams.set(editQuery, "1");
  window.history.replaceState({}, "", `${url.pathname}${url.search}`);
}

function leaveEditUrl() {
  sessionStorage.removeItem("portfolio-edit");
  const path = window.location.pathname === "/edit" ? "/" : window.location.pathname;
  window.history.replaceState({}, "", path);
}

function updateBar() {
  const status = document.querySelector("[data-edit-status]");
  const save = document.querySelector<HTMLButtonElement>("[data-edit-save]");
  if (!status || !save) return;
  status.textContent = dirty ? "Unsaved changes" : savedFlash ? "Saved" : "All changes saved";
  save.classList.toggle("has-unsaved", dirty);
}

function closePopover() {
  document.querySelector(".edit-popover")?.remove();
}

function openLinkPopover(anchor: HTMLAnchorElement) {
  closePopover();
  const labelPath = anchor.dataset.labelPath || "";
  const hrefPath = anchor.dataset.hrefPath || "";
  if (!labelPath && !hrefPath) return;
  const link = { label: getPath(labelPath) || anchor.textContent || "", href: getPath(hrefPath) || anchor.getAttribute("href") || "" };
  const popover = document.createElement("form");
  popover.className = "edit-popover";
  popover.innerHTML = `
    <label>Label <input name="label" type="text" value="" /></label>
    <label>URL <input name="href" type="text" value="" /></label>
    <div class="edit-popover-actions">
      <button type="submit">Apply</button>
      <button type="button" data-close-popover>Cancel</button>
    </div>
  `;
  const labelInput = popover.querySelector<HTMLInputElement>('input[name="label"]');
  const hrefInput = popover.querySelector<HTMLInputElement>('input[name="href"]');
  if (labelInput) labelInput.value = link.label ?? anchor.textContent ?? "";
  if (hrefInput) hrefInput.value = link.href ?? anchor.getAttribute("href") ?? "";
  document.body.append(popover);
  const rect = anchor.getBoundingClientRect();
  popover.style.top = `${Math.min(window.innerHeight - 180, rect.bottom + 8)}px`;
  popover.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left))}px`;
  labelInput?.focus();

  popover.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextLabel = labelInput?.value.trim() || link.label || "";
    const nextHref = hrefInput?.value.trim() || link.href || "";
    setPath(labelPath, nextLabel);
    setPath(hrefPath, nextHref);
    const cardPath = anchor.dataset.cardPath;
    if (cardPath) setPath(cardPath, nextHref);
    anchor.textContent = nextLabel;
    anchor.setAttribute("href", nextHref);
    markDirtyFromDom();
    closePopover();
    onChange?.();
  });
  popover.querySelector("[data-close-popover]")?.addEventListener("click", () => closePopover());
}

function bindEditableFields() {
  document.querySelectorAll<HTMLElement>("[data-edit]").forEach((node) => {
    node.addEventListener("click", (event) => {
      if (!isEditMode()) return;
      if (node.closest("a[data-edit-link], .site-nav a, .brand, .command-trigger")) return;
      const tab = node.closest(".scheme-tab");
      if (tab && tab.getAttribute("aria-selected") !== "true") return;
      event.preventDefault();
      event.stopPropagation();
      const kind = (node.dataset.editKind || "single") as EditKind;
      node.contentEditable = "true";
      node.spellcheck = kind === "multiline";
      node.focus();
    });
    node.addEventListener("input", () => {
      if (!isEditMode()) return;
      markDirtyFromDom();
    });
    node.addEventListener("keydown", (event) => {
      if (node.dataset.editKind !== "multiline" && event.key === "Enter") {
        event.preventDefault();
        node.blur();
      }
    });
    node.addEventListener("blur", () => {
      if (!isEditMode()) return;
      node.contentEditable = "false";
      const path = node.dataset.edit;
      if (!path) return;
      const value = node.innerText.replace(/\n+$/, "");
      if (getPath(path) !== value) setPath(path, value);
      node.textContent = value;
    });
  });
}

function bindEditLinks() {
  document.querySelectorAll<HTMLAnchorElement>("[data-edit-link]").forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      if (!isEditMode()) return;
      event.preventDefault();
      event.stopPropagation();
      openLinkPopover(anchor);
    });
  });
}

function renderSignIn(message = "") {
  const app = document.querySelector("#app");
  if (!app) return;
  const configuredMessage = session.configured
    ? "Enter the admin password to edit the portfolio."
    : "ADMIN_PASSWORD needs to be set in environment secrets before Edit Mode can be unlocked.";
  app.innerHTML = `
    <main class="admin-signin">
      <form class="admin-card" data-admin-login>
        <p class="section-kicker">Admin</p>
        <h1>Sign in to edit</h1>
        <p>${configuredMessage}</p>
        ${
          session.configured
            ? `<label>Password <input name="password" type="password" autocomplete="current-password" required /></label>
               <button class="btn btn-primary" type="submit">Unlock Edit Mode</button>`
            : ""
        }
        <p class="admin-error" data-admin-error>${message}</p>
        <a href="/">Back to portfolio</a>
      </form>
    </main>
  `;
  const form = app.querySelector<HTMLFormElement>("[data-admin-login]");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = new FormData(form).get("password");
    const error = form.querySelector("[data-admin-error]");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      if (error) error.textContent = data.error || "Could not sign in.";
      return;
    }
    session.authenticated = true;
    sessionStorage.setItem("portfolio-edit", "1");
    enterEditUrl();
    editing = true;
    onChange?.();
  });
}

function renderBar() {
  document.querySelector(".edit-bar")?.remove();
  if (!isEditMode()) return;
  const bar = document.createElement("div");
  bar.className = "edit-bar";
  bar.innerHTML = `
    <strong>Edit Mode</strong>
    <span data-edit-status>All changes saved</span>
    <button type="button" class="btn btn-primary" data-edit-save>Save</button>
    <button type="button" class="btn btn-secondary" data-edit-reset>Reset to Default</button>
    <button type="button" class="btn btn-secondary" data-edit-export>Export content.ts</button>
    <button type="button" class="btn btn-secondary" data-edit-exit>Log Out / Exit Edit Mode</button>
  `;
  document.body.append(bar);
  updateBar();

  bar.querySelector("[data-edit-save]")?.addEventListener("click", async () => {
    document.querySelectorAll<HTMLElement>('[contenteditable="true"]').forEach((node) => node.blur());
    if (!contentRef) return;
    const response = await fetch("/api/content", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contentRef),
    });
    if (response.status === 401) {
      session.authenticated = false;
      editing = false;
      renderSignIn("Sign in again to save.");
      return;
    }
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      const status = bar.querySelector("[data-edit-status]");
      if (status) status.textContent = data.error || "Save failed";
      return;
    }
    dirty = false;
    savedFlash = true;
    updateBar();
  });

  bar.querySelector("[data-edit-reset]")?.addEventListener("click", async () => {
    if (!window.confirm("Reset all text to the defaults in src/data/content.ts?")) return;
    const response = await fetch("/api/content/reset", { method: "POST", credentials: "same-origin" });
    if (!response.ok || !defaultsRef || !contentRef) return;
    window.location.reload();
  });

  bar.querySelector("[data-edit-export]")?.addEventListener("click", () => {
    if (!contentRef) return;
    const blob = new Blob([exportContentFile(contentRef)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "content.ts";
    link.click();
    URL.revokeObjectURL(url);
  });

  bar.querySelector("[data-edit-exit]")?.addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    session.authenticated = false;
    editing = false;
    dirty = false;
    leaveEditUrl();
    onChange?.();
  });
}

export async function prepareEditMode() {
  session = await readSession();
  const requested = wantsEditMode() || window.location.pathname === "/edit";
  if (!requested) {
    editing = false;
    document.body.classList.remove("edit-mode");
    return { blocked: false };
  }
  if (!session.authenticated) {
    editing = false;
    document.body.classList.remove("edit-mode");
    renderSignIn();
    return { blocked: true };
  }
  editing = true;
  sessionStorage.setItem("portfolio-edit", "1");
  if (window.location.pathname === "/edit") enterEditUrl();
  document.body.classList.add("edit-mode");
  return { blocked: false };
}

export function mountEditor() {
  document.body.classList.toggle("edit-mode", isEditMode());
  closePopover();
  renderBar();
  if (!isEditMode()) return;
  bindEditableFields();
  bindEditLinks();
}

export function bindEditShortcut() {
  document.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || event.key.toLowerCase() !== "e") return;
    event.preventDefault();
    sessionStorage.setItem("portfolio-edit", "1");
    const url = new URL(window.location.href);
    url.searchParams.set(editQuery, "1");
    window.history.replaceState({}, "", `${url.pathname}${url.search}`);
    onChange?.();
  });
}
