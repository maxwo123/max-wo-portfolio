import "./styles.css";
import { defaultContent, type SiteContent } from "./data/content";
import {
  bindEditShortcut,
  editHref,
  isEditMode,
  mountEditor,
  prepareEditMode,
  setEditorContent,
  setEditorRenderer,
} from "./editor";

type Action = {
  href: string;
  label: string;
  kind?: string;
  download?: boolean;
};

const app = document.querySelector<HTMLElement>("#app");
const defaults = defaultContent();
let content: SiteContent = defaultContent();

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function editable(path: string, value: string, kind: "single" | "multiline" = "single"): string {
  return `<span class="editable" data-edit="${escapeHtml(path)}" data-edit-kind="${kind}">${escapeHtml(value)}</span>`;
}

function normalizePath(pathname: string): string {
  if (pathname === "/edit") return "/";
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname || "/";
}

function externalAttrs(href: string): string {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return ' rel="noopener noreferrer" target="_blank"';
  }
  return "";
}

function linkHtml(
  href: string,
  label: string,
  className = "",
  download = false,
  labelPath = "",
  hrefPath = "",
): string {
  const downloadAttr = download ? ` download="${escapeHtml(content.site.resumeDownloadName)}"` : "";
  const classAttr = className ? ` class="${className}"` : "";
  const editAttr = labelPath
    ? ` data-edit-link="1" data-label-path="${escapeHtml(labelPath)}" data-href-path="${escapeHtml(hrefPath)}"`
    : "";
  const visibleHref = editHref(href);
  return `<a${classAttr} href="${escapeHtml(visibleHref)}"${downloadAttr}${externalAttrs(href)}${editAttr}>${escapeHtml(label)}</a>`;
}

function renderHeader(path: string): string {
  const items = content.nav.items
    .map((item, index) => {
      const current = item.href === path ? ' aria-current="page"' : "";
      return `<a href="${escapeHtml(editHref(item.href))}"${current}>${editable(`nav.items.${index}.label`, item.label)}</a>`;
    })
    .join("");

  return `
    <a class="skip-link" href="#main">${editable("site.skipLabel", content.site.skipLabel)}</a>
    <header class="site-header">
      <div class="wrap nav-bar">
        <a class="brand" href="${escapeHtml(editHref("/"))}">${editable("nav.brand", content.nav.brand)}</a>
        <button
          class="nav-toggle"
          type="button"
          aria-controls="site-nav"
          aria-expanded="false"
          aria-label="${escapeHtml(content.site.menuOpenLabel)}"
        >
          <span></span>
        </button>
        <nav class="site-nav" id="site-nav" aria-label="Primary">
          ${items}
          ${linkHtml(content.site.resumeHref, content.site.resumeLabel, "btn btn-primary btn-nav", true, "site.resumeLabel", "site.resumeHref")}
        </nav>
      </div>
    </header>
  `;
}

function renderFooter(): string {
  return `
    <footer class="site-footer">
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <h2>${editable("footer.heading", content.footer.heading)}</h2>
            <p>${editable("footer.body", content.footer.body, "multiline")}</p>
          </div>
          <div class="footer-actions">
            <a class="btn btn-primary" href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="footer.emailLabel" data-href-path="site.email">${editable("footer.emailLabel", content.footer.emailLabel)}</a>
            ${linkHtml(content.site.resumeHref, content.footer.resumeLabel, "btn btn-secondary", true, "footer.resumeLabel", "site.resumeHref")}
            ${linkHtml(content.site.githubUrl, content.footer.githubLabel, "btn btn-secondary", false, "footer.githubLabel", "site.githubUrl")}
          </div>
        </div>
        <p class="footer-note">${editable("footer.note", content.footer.note)}</p>
      </div>
    </footer>
  `;
}

function renderActions(actions: Action[]): string {
  return actions
    .map((action, index) => {
      const kind = action.kind === "primary" ? "btn btn-primary" : "btn btn-secondary";
      return linkHtml(
        action.href,
        action.label,
        kind,
        Boolean(action.download),
        `home.actions.${index}.label`,
        `home.actions.${index}.href`,
      );
    })
    .join("");
}

function renderHome(): string {
  const philosophy = content.home.philosophy.paragraphs
    .map((paragraph, index) => `<p>${editable(`home.philosophy.paragraphs.${index}`, paragraph, "multiline")}</p>`)
    .join("");
  const steps = content.home.workflow.steps
    .map(
      (step, index) => `
        <li class="workflow-step">
          <span class="workflow-index">${String(index + 1).padStart(2, "0")}</span>
          <h3>${editable(`home.workflow.steps.${index}.title`, step.title)}</h3>
          <p>${editable(`home.workflow.steps.${index}.body`, step.body, "multiline")}</p>
        </li>
      `,
    )
    .join("");
  const explore = content.home.explore.links
    .map((item, index) =>
      linkHtml(item.href, item.label, "", false, `home.explore.links.${index}.label`, `home.explore.links.${index}.href`),
    )
    .join("");
  const rows = content.quickFacts.rows
    .map(
      (row, index) => `
        <tr>
          <th scope="row">${editable(`quickFacts.rows.${index}.label`, row.label)}</th>
          <td>${editable(`quickFacts.rows.${index}.value`, row.value, "multiline")}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <section class="hero wrap" aria-labelledby="hero-name">
      <h1 id="hero-name">${editable("home.name", content.home.name)}</h1>
      <p class="role">${editable("home.role", content.home.role)}</p>
      <p class="bio">${editable("home.bio", content.home.bio, "multiline")}</p>
      <div class="hero-actions">${renderActions(content.home.actions)}</div>
    </section>

    <section class="section wrap prose-section" aria-labelledby="philosophy-heading">
      <p class="section-kicker">${editable("home.philosophy.kicker", content.home.philosophy.kicker)}</p>
      <h2 id="philosophy-heading">${editable("home.philosophy.heading", content.home.philosophy.heading)}</h2>
      <div class="prose">${philosophy}</div>
    </section>

    <section class="section wrap" aria-labelledby="workflow-heading">
      <p class="section-kicker">${editable("home.workflow.kicker", content.home.workflow.kicker)}</p>
      <h2 id="workflow-heading">${editable("home.workflow.heading", content.home.workflow.heading)}</h2>
      <ol class="workflow-list">${steps}</ol>
    </section>

    <section class="section wrap" aria-labelledby="facts-heading">
      <h2 id="facts-heading">${editable("quickFacts.heading", content.quickFacts.heading)}</h2>
      <table class="facts-table">
        <tbody>
          ${rows}
          <tr>
            <th scope="row">${editable("quickFacts.contactLabel", content.quickFacts.contactLabel)}</th>
            <td>
              <a href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="site.email" data-href-path="site.email">${editable("site.email", content.site.email)}</a>
              ·
              <a href="${escapeHtml(content.site.githubUrl)}" rel="noopener noreferrer" target="_blank" data-edit-link="1" data-label-path="site.githubLabel" data-href-path="site.githubUrl">${editable("site.githubLabel", content.site.githubLabel)}</a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="section wrap" aria-labelledby="explore-heading">
      <h2 id="explore-heading">${editable("home.explore.heading", content.home.explore.heading)}</h2>
      <p class="explore-links">${explore}</p>
    </section>
  `;
}

function renderProjects(): string {
  const cards = content.projectsPage.items
    .map((project, projectIndex) => {
      const title = project.titleHref
        ? `<a href="${escapeHtml(project.titleHref)}" rel="noopener noreferrer" target="_blank" data-edit-link="1" data-label-path="projectsPage.items.${projectIndex}.title" data-href-path="projectsPage.items.${projectIndex}.titleHref" data-card-path="projectsPage.items.${projectIndex}.cardHref">${editable(`projectsPage.items.${projectIndex}.title`, project.title)}</a>`
        : editable(`projectsPage.items.${projectIndex}.title`, project.title);
      const cardHref = project.cardHref ? ` data-card-href="${escapeHtml(project.cardHref)}"` : "";
      const linked = project.cardHref ? " is-linked" : "";
      const skills = project.skills
        .map((skill, skillIndex) => editable(`projectsPage.items.${projectIndex}.skills.${skillIndex}`, skill))
        .join(" · ");
      const links = project.links
        .map((link, linkIndex) =>
          linkHtml(
            link.href,
            link.label,
            "",
            false,
            `projectsPage.items.${projectIndex}.links.${linkIndex}.label`,
            `projectsPage.items.${projectIndex}.links.${linkIndex}.href`,
          ),
        )
        .join("");
      return `
        <article class="card project-card${linked}" id="${escapeHtml(project.id)}"${cardHref}>
          <h3>${title}</h3>
          <p>${editable(`projectsPage.items.${projectIndex}.body`, project.body, "multiline")}</p>
          <p class="skill-line">${skills}</p>
          <p class="project-links">${links}</p>
        </article>
      `;
    })
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="projects-heading">
      <p class="section-kicker">${editable("projectsPage.kicker", content.projectsPage.kicker)}</p>
      <h1 id="projects-heading">${editable("projectsPage.heading", content.projectsPage.heading)}</h1>
      ${cards}
    </section>
  `;
}

function renderLab(): string {
  const skills = content.labPage.skills
    .map((skill, index) => `<li>${editable(`labPage.skills.${index}`, skill)}</li>`)
    .join("");
  const tabs = content.labPage.steps
    .map((step, index) => {
      const selected = index === 0;
      return `<button class="scheme-tab" type="button" role="tab" id="scheme-tab-${index + 1}" aria-controls="scheme-panel-${index + 1}" aria-selected="${selected}"${selected ? "" : ' tabindex="-1"'}>${editable(`labPage.steps.${index}.label`, step.label)}</button>`;
    })
    .join("");
  const panels = content.labPage.steps
    .map((step, index) => {
      const hidden = index === 0 ? "" : " hidden";
      return `
        <div class="scheme-panel" role="tabpanel" id="scheme-panel-${index + 1}" aria-labelledby="scheme-tab-${index + 1}"${hidden}>
          <img class="scheme-image" src="${escapeHtml(step.image)}" alt="${escapeHtml(step.alt)}" width="${step.width}" height="${step.height}" />
          <p class="scheme-note">${editable(`labPage.steps.${index}.note`, step.note, "multiline")}</p>
        </div>
      `;
    })
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="lab-heading">
      <p class="section-kicker">${editable("labPage.kicker", content.labPage.kicker)}</p>
      <h1 id="lab-heading">${editable("labPage.heading", content.labPage.heading)}</h1>
      <article class="card project-card" id="feng-ligand">
        <h3>${editable("labPage.projectTitle", content.labPage.projectTitle)}</h3>
        <p>${editable("labPage.body", content.labPage.body, "multiline")}</p>
        <ul class="skill-pills" aria-label="Skills used">${skills}</ul>
        <div class="scheme-tabs" data-scheme-tabs>
          <div class="scheme-tablist" role="tablist" aria-label="${escapeHtml(content.labPage.stepsLabel)}">
            ${tabs}
          </div>
          ${panels}
        </div>
      </article>
    </section>
  `;
}

function renderExpertise(): string {
  const cards = content.expertisePage.items
    .map(
      (item, index) => `
        <article class="card expertise-card">
          <span class="expertise-index">${String(index + 1).padStart(2, "0")}</span>
          <h3>${editable(`expertisePage.items.${index}.title`, item.title)}</h3>
          <p>${editable(`expertisePage.items.${index}.body`, item.body, "multiline")}</p>
        </article>
      `,
    )
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="expertise-heading">
      <p class="section-kicker">${editable("expertisePage.kicker", content.expertisePage.kicker)}</p>
      <h1 id="expertise-heading">${editable("expertisePage.heading", content.expertisePage.heading)}</h1>
      <div class="expertise-grid">${cards}</div>
    </section>
  `;
}

function renderContact(): string {
  return `
    <section class="section wrap page-section" aria-labelledby="contact-heading">
      <p class="section-kicker">${editable("contactPage.kicker", content.contactPage.kicker)}</p>
      <h1 id="contact-heading">${editable("contactPage.heading", content.contactPage.heading)}</h1>
      <div class="card contact-card">
        <p>${editable("contactPage.body", content.contactPage.body, "multiline")}</p>
        <p class="contact-details">
          <a href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="site.email" data-href-path="site.email">${editable("site.email", content.site.email)}</a>
          <a href="${escapeHtml(content.site.githubUrl)}" rel="noopener noreferrer" target="_blank" data-edit-link="1" data-label-path="site.githubLabel" data-href-path="site.githubUrl">${editable("site.githubLabel", content.site.githubLabel)}</a>
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="contactPage.emailLabel" data-href-path="site.email">${editable("contactPage.emailLabel", content.contactPage.emailLabel)}</a>
          ${linkHtml(content.site.resumeHref, content.contactPage.resumeLabel, "btn btn-secondary", true, "contactPage.resumeLabel", "site.resumeHref")}
          ${linkHtml(content.site.githubUrl, content.contactPage.githubLabel, "btn btn-secondary", false, "contactPage.githubLabel", "site.githubUrl")}
        </div>
      </div>
    </section>
  `;
}

function renderNotFound(): string {
  return `
    <section class="section wrap page-section" aria-labelledby="missing-heading">
      <h1 id="missing-heading">${editable("notFound.heading", content.notFound.heading)}</h1>
      <p>${editable("notFound.body", content.notFound.body, "multiline")}</p>
      <p class="project-links"><a href="${escapeHtml(editHref("/"))}">${editable("notFound.homeLabel", content.notFound.homeLabel)}</a></p>
    </section>
  `;
}

function pageFor(path: string): { title: string; html: string } {
  switch (path) {
    case "/":
      return { title: content.home.documentTitle, html: renderHome() };
    case "/projects":
      return { title: content.projectsPage.documentTitle, html: renderProjects() };
    case "/lab-work":
      return { title: content.labPage.documentTitle, html: renderLab() };
    case "/expertise":
      return { title: content.expertisePage.documentTitle, html: renderExpertise() };
    case "/contact":
      return { title: content.contactPage.documentTitle, html: renderContact() };
    default:
      return { title: content.notFound.documentTitle, html: renderNotFound() };
  }
}

function bindNav(): void {
  const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
  const menu = document.querySelector<HTMLElement>("#site-nav");
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? content.site.menuCloseLabel : content.site.menuOpenLabel);
  };

  toggle.addEventListener("click", () => {
    setOpen(!menu.classList.contains("is-open"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function bindSchemeTabs(): void {
  const schemeTabs = document.querySelector<HTMLElement>("[data-scheme-tabs]");
  if (!schemeTabs) return;

  const tabs = [...schemeTabs.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...schemeTabs.querySelectorAll<HTMLElement>('[role="tabpanel"]')];

  const showStep = (index: number) => {
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel, panelIndex) => {
      panel.hidden = panelIndex !== index;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showStep(index));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const next =
        event.key === "ArrowRight"
          ? (index + 1) % tabs.length
          : (index - 1 + tabs.length) % tabs.length;
      showStep(next);
      tabs[next]?.focus();
    });
  });
}

function bindProjectCards(): void {
  document.querySelectorAll<HTMLElement>("[data-card-href]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (isEditMode()) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("a")) return;
      if (window.getSelection()?.toString()) return;
      const href = card.dataset.cardHref;
      if (href) window.open(href, "_blank", "noopener,noreferrer");
    });
  });
}

async function render(): Promise<void> {
  if (!app) return;
  const editState = await prepareEditMode();
  if (editState.blocked) return;

  const path = normalizePath(window.location.pathname);
  const page = pageFor(path);
  document.title = page.title;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", content.site.description);

  app.innerHTML = `
    ${renderHeader(path)}
    <main id="main">${page.html}</main>
    ${renderFooter()}
  `;

  bindNav();
  bindSchemeTabs();
  bindProjectCards();
  mountEditor();
  window.scrollTo(0, 0);
}

function isInternalRoute(anchor: HTMLAnchorElement): boolean {
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return false;
  const url = new URL(anchor.href, window.location.origin);
  if (url.origin !== window.location.origin) return false;
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return true;
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (isEditMode() && target.closest("a[data-edit-link], .edit-bar, .edit-popover")) return;
  const anchor = target.closest("a");
  if (!(anchor instanceof HTMLAnchorElement)) return;
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!isInternalRoute(anchor)) return;

  const url = new URL(anchor.href, window.location.origin);
  if (url.hash && url.pathname === window.location.pathname) return;

  event.preventDefault();
  const next = `${normalizePath(url.pathname)}${url.search}`;
  if (next !== `${normalizePath(window.location.pathname)}${window.location.search}`) {
    window.history.pushState({}, "", next);
  }
  void render();
});

window.addEventListener("popstate", () => {
  void render();
});

async function loadContent(): Promise<void> {
  try {
    const response = await fetch("/api/content", { credentials: "same-origin" });
    if (!response.ok) return;
    const saved = (await response.json()) as SiteContent;
    content = saved;
  } catch {
    content = defaultContent();
  }
  setEditorContent(content, defaults);
}

setEditorRenderer(() => {
  void render();
});
bindEditShortcut();

await loadContent();
await render();
