import "./styles.css";
import { defaultContent, mergeContent, type SiteContent } from "./data/content";
import {
  bindEditShortcut,
  editHref,
  isEditMode,
  mountEditor,
  prepareEditMode,
  setEditorContent,
  setEditorRenderer,
} from "./editor";

const app = document.querySelector<HTMLElement>("#app");
const defaults = defaultContent();
let content: SiteContent = defaultContent();
let expandedStory = 0;
let selectedStory = 0;
let labStep = 0;
let paletteOpen = false;
let paletteIndex = 0;
let lightboxOpen = false;

type CommandItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  run: () => void | Promise<void>;
};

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

function currentPath(): string {
  return normalizePath(window.location.pathname);
}

const linkedinIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>
  </svg>
`;

const githubIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M12 .3a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3z"/>
  </svg>
`;

const mailIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4.24-8 5.2-8-5.2V6l8 5.2L20 6v2.24z"/>
  </svg>
`;

function renderSocialRail(): string {
  const items = [
    {
      href: content.site.linkedinUrl,
      label: "LinkedIn",
      tooltip: "LinkedIn",
      icon: linkedinIcon,
      external: true,
    },
    {
      href: content.site.githubUrl,
      label: "GitHub",
      tooltip: "GitHub",
      icon: githubIcon,
      external: true,
    },
    {
      href: `mailto:${content.site.email}`,
      label: "Email",
      tooltip: content.site.email,
      icon: mailIcon,
      external: false,
    },
  ];

  const links = items
    .map((item) => {
      const external = item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `
        <a
          class="social-rail-link"
          href="${escapeHtml(item.href)}"${external}
          aria-label="${escapeHtml(item.label)}"
          data-tooltip="${escapeHtml(item.tooltip)}"
        >${item.icon}</a>
      `;
    })
    .join("");

  return `
    <nav class="social-rail" aria-label="Social profiles">
      ${links}
    </nav>
  `;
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
    <div class="read-progress" data-read-progress aria-hidden="true"></div>
    <header class="site-header">
      <div class="wrap nav-bar">
        <a class="brand" href="${escapeHtml(editHref("/"))}">${editable("nav.brand", content.nav.brand)}</a>
        <div class="nav-end">
          <button class="command-trigger" type="button" data-command-open aria-label="${escapeHtml(content.site.commandHint)}">
            <span>${editable("site.commandLabel", content.site.commandLabel)}</span>
          </button>
          <button
            class="nav-toggle"
            type="button"
            aria-controls="site-nav"
            aria-expanded="false"
            aria-label="${escapeHtml(content.site.menuOpenLabel)}"
          >
            <span></span>
          </button>
        </div>
        <nav class="site-nav" id="site-nav" aria-label="Primary">
          ${items}
          ${linkHtml(content.site.resumeHref, content.site.resumeLabel, "nav-resume", true, "site.resumeLabel", "site.resumeHref")}
        </nav>
      </div>
    </header>
  `;
}

function renderHome(): string {
  const stories = content.home.work.items
    .map((story, storyIndex) => {
      const expanded = storyIndex === expandedStory;
      const selected = storyIndex === selectedStory;
      const paragraphs = story.paragraphs
        .map(
          (paragraph, paragraphIndex) =>
            `<p>${editable(`home.work.items.${storyIndex}.paragraphs.${paragraphIndex}`, paragraph, "multiline")}</p>`,
        )
        .join("");
      const links = story.links
        .map((link, linkIndex) =>
          linkHtml(
            link.href,
            link.label,
            "",
            false,
            `home.work.items.${storyIndex}.links.${linkIndex}.label`,
            `home.work.items.${storyIndex}.links.${linkIndex}.href`,
          ),
        )
        .join("");
      return `
        <article
          class="story-row${expanded ? " is-expanded" : ""}${selected ? " is-selected" : ""}"
          id="${escapeHtml(story.id)}"
          data-story-index="${storyIndex}"
        >
          <button
            class="story-toggle"
            type="button"
            aria-expanded="${expanded}"
            aria-controls="story-panel-${storyIndex}"
            data-story-toggle="${storyIndex}"
          >
            <span class="story-heading">
              <span class="story-title">${editable(`home.work.items.${storyIndex}.title`, story.title)}</span>
              <span class="story-meta">
                <span>${editable(`home.work.items.${storyIndex}.year`, story.year)}</span>
                <span aria-hidden="true">·</span>
                <span>${editable(`home.work.items.${storyIndex}.focus`, story.focus)}</span>
              </span>
            </span>
          </button>
          <div class="story-panel" id="story-panel-${storyIndex}" ${expanded ? "" : "hidden"}>
            <div class="story-copy">${paragraphs}</div>
            ${links ? `<p class="project-links">${links}</p>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  const rows = content.quickFacts.rows
    .map(
      (row, index) => `
        <div class="fact-row">
          <dt>${editable(`quickFacts.rows.${index}.label`, row.label)}</dt>
          <dd>${editable(`quickFacts.rows.${index}.value`, row.value, "multiline")}</dd>
        </div>
      `,
    )
    .join("");

  return `
    <section class="hero wrap" aria-labelledby="hero-name">
      <p class="hero-kicker">${editable("site.location", content.site.location)}</p>
      <h1 id="hero-name">${editable("home.name", content.home.name)}</h1>
      <p class="role">${editable("home.role", content.home.role, "multiline")}</p>
    </section>

    <section class="section wrap prose-section" aria-labelledby="about-heading">
      <h2 id="about-heading">${editable("home.aboutHeading", content.home.aboutHeading)}</h2>
      <p class="bio">${editable("home.bio", content.home.bio, "multiline")}</p>
    </section>

    <section class="section wrap" aria-labelledby="work-heading">
      <h2 id="work-heading">${editable("home.work.heading", content.home.work.heading)}</h2>
      <div class="story-list" data-story-list>${stories}</div>
    </section>

    <section class="section wrap" aria-labelledby="facts-heading">
      <h2 id="facts-heading">${editable("quickFacts.heading", content.quickFacts.heading)}</h2>
      <dl class="facts-list">
        ${rows}
        <div class="fact-row">
          <dt>${editable("quickFacts.contactLabel", content.quickFacts.contactLabel)}</dt>
          <dd>
            <a href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="site.email" data-href-path="site.email">${editable("site.email", content.site.email)}</a>
            ·
            <a href="${escapeHtml(content.site.githubUrl)}" rel="noopener noreferrer" target="_blank" data-edit-link="1" data-label-path="site.githubLabel" data-href-path="site.githubUrl">${editable("site.githubLabel", content.site.githubLabel)}</a>
          </dd>
        </div>
      </dl>
    </section>
  `;
}

function renderProjects(): string {
  const entries = content.projectsPage.items
    .map((project, projectIndex) => {
      const skills = project.skills
        .map(
          (skill, skillIndex) =>
            `<li>${editable(`projectsPage.items.${projectIndex}.skills.${skillIndex}`, skill)}</li>`,
        )
        .join("");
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
        <article class="project-entry" id="${escapeHtml(project.id)}">
          <p class="story-index">${String(projectIndex + 1).padStart(2, "0")}</p>
          <h2>${editable(`projectsPage.items.${projectIndex}.title`, project.title)}</h2>
          <p>${editable(`projectsPage.items.${projectIndex}.body`, project.body, "multiline")}</p>
          <ul class="skill-pills" aria-label="Skills used">${skills}</ul>
          <p class="project-links">${links}</p>
        </article>
      `;
    })
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="projects-heading">
      <p class="section-kicker">${editable("projectsPage.kicker", content.projectsPage.kicker)}</p>
      <h1 id="projects-heading">${editable("projectsPage.heading", content.projectsPage.heading)}</h1>
      <p class="featured-note">
        ${editable("projectsPage.featuredNote", content.projectsPage.featuredNote, "multiline")}
        <a href="${escapeHtml(editHref(content.projectsPage.featuredHref))}" data-edit-link="1" data-label-path="projectsPage.featuredLinkLabel" data-href-path="projectsPage.featuredHref">${editable("projectsPage.featuredLinkLabel", content.projectsPage.featuredLinkLabel)}</a>
      </p>
      ${entries}
    </section>
  `;
}

function renderLab(): string {
  const skills = content.labPage.skills
    .map((skill, index) => `<li>${editable(`labPage.skills.${index}`, skill)}</li>`)
    .join("");
  const tabs = content.labPage.steps
    .map((step, index) => {
      const selected = index === labStep;
      return `<button class="scheme-tab" type="button" role="tab" id="scheme-tab-${index + 1}" aria-controls="scheme-panel-${index + 1}" aria-selected="${selected}"${selected ? "" : ' tabindex="-1"'}>${editable(`labPage.steps.${index}.label`, step.label)}</button>`;
    })
    .join("");
  const progress = content.labPage.steps
    .map((_, index) => `<span class="step-seg${index === labStep ? " is-active" : ""}"></span>`)
    .join("");
  const panels = content.labPage.steps
    .map((step, index) => {
      const hidden = index === labStep ? "" : " hidden";
      return `
        <div class="scheme-panel" role="tabpanel" id="scheme-panel-${index + 1}" aria-labelledby="scheme-tab-${index + 1}"${hidden}>
          <figure class="scheme-plate">
            <button class="scheme-zoom" type="button" data-scheme-zoom="${index}" aria-label="${escapeHtml(content.labPage.zoomHint)}">
              <img class="scheme-image" src="${escapeHtml(step.image)}" alt="${escapeHtml(step.alt)}" width="${step.width}" height="${step.height}" />
            </button>
            <figcaption class="scheme-caption">
              <span>${editable("labPage.figureLabel", content.labPage.figureLabel)} ${String(index + 1).padStart(2, "0")}</span>
              <span>${editable(`labPage.steps.${index}.caption`, step.caption)}</span>
              <span>${editable("labPage.zoomHint", content.labPage.zoomHint)}</span>
            </figcaption>
          </figure>
          <p class="scheme-note">${editable(`labPage.steps.${index}.note`, step.note, "multiline")}</p>
        </div>
      `;
    })
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="lab-heading">
      <p class="section-kicker">${editable("labPage.kicker", content.labPage.kicker)}</p>
      <h1 id="lab-heading">${editable("labPage.heading", content.labPage.heading)}</h1>
      <article class="lab-entry" id="feng-ligand">
        <h2>${editable("labPage.projectTitle", content.labPage.projectTitle)}</h2>
        <p>${editable("labPage.body", content.labPage.body, "multiline")}</p>
        <ul class="skill-pills" aria-label="Skills used">${skills}</ul>
        <div class="scheme-tabs" data-scheme-tabs>
          <div class="scheme-tablist" role="tablist" aria-label="${escapeHtml(content.labPage.stepsLabel)}">
            ${tabs}
          </div>
          <div class="step-progress" aria-hidden="true">${progress}</div>
          <p class="step-keys"><kbd>←</kbd> <kbd>→</kbd></p>
          ${panels}
        </div>
      </article>
    </section>
    <div class="lightbox" data-lightbox hidden>
      <button class="lightbox-close" type="button" data-lightbox-close aria-label="Close figure">Esc</button>
      <img class="lightbox-image" data-lightbox-image alt="" />
    </div>
  `;
}

function renderExpertise(): string {
  const entries = content.expertisePage.items
    .map(
      (item, index) => `
        <article class="expertise-entry">
          <p class="story-index">${String(index + 1).padStart(2, "0")}</p>
          <h2>${editable(`expertisePage.items.${index}.title`, item.title)}</h2>
          <p>${editable(`expertisePage.items.${index}.body`, item.body, "multiline")}</p>
        </article>
      `,
    )
    .join("");

  return `
    <section class="section wrap page-section" aria-labelledby="expertise-heading">
      <p class="section-kicker">${editable("expertisePage.kicker", content.expertisePage.kicker)}</p>
      <h1 id="expertise-heading">${editable("expertisePage.heading", content.expertisePage.heading)}</h1>
      <div class="expertise-list">${entries}</div>
    </section>
  `;
}

function renderContact(): string {
  return `
    <section class="section wrap page-section" aria-labelledby="contact-heading">
      <p class="section-kicker">${editable("contactPage.kicker", content.contactPage.kicker)}</p>
      <h1 id="contact-heading">${editable("contactPage.heading", content.contactPage.heading)}</h1>
      <div class="contact-block">
        <p>${editable("contactPage.body", content.contactPage.body, "multiline")}</p>
        <p class="contact-details">
          <a href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="site.email" data-href-path="site.email">${editable("site.email", content.site.email)}</a>
          <a href="${escapeHtml(content.site.githubUrl)}" rel="noopener noreferrer" target="_blank" data-edit-link="1" data-label-path="site.githubLabel" data-href-path="site.githubUrl">${editable("site.githubLabel", content.site.githubLabel)}</a>
        </p>
        <p class="project-links">
          <a href="mailto:${escapeHtml(content.site.email)}" data-edit-link="1" data-label-path="contactPage.emailLabel" data-href-path="site.email">${editable("contactPage.emailLabel", content.contactPage.emailLabel)}</a>
          ${linkHtml(content.site.resumeHref, content.contactPage.resumeLabel, "", true, "contactPage.resumeLabel", "site.resumeHref")}
          ${linkHtml(content.site.githubUrl, content.contactPage.githubLabel, "", false, "contactPage.githubLabel", "site.githubUrl")}
        </p>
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
}

function applyStoryState(): void {
  document.querySelectorAll<HTMLElement>("[data-story-index]").forEach((row) => {
    const index = Number(row.dataset.storyIndex);
    const expanded = index === expandedStory;
    const selected = index === selectedStory;
    row.classList.toggle("is-expanded", expanded);
    row.classList.toggle("is-selected", selected);
    const toggle = row.querySelector<HTMLButtonElement>("[data-story-toggle]");
    const panel = row.querySelector<HTMLElement>(".story-panel");
    toggle?.setAttribute("aria-expanded", String(expanded));
    if (panel) panel.hidden = !expanded;
  });
}

function setExpandedStory(index: number, scroll = false, toggle = true): void {
  const count = content.home.work.items.length;
  if (index < 0 || index >= count) return;
  expandedStory = toggle && expandedStory === index ? -1 : index;
  selectedStory = index;
  applyStoryState();
  const story = content.home.work.items[index];
  if (story) {
    const hash = expandedStory === index ? `#${story.id}` : "";
    const next = `${currentPath()}${window.location.search}${hash}`;
    window.history.replaceState({}, "", next);
  }
  if (scroll) document.getElementById(story?.id || "")?.scrollIntoView({ block: "nearest" });
}

function focusSelectedStory(): void {
  document.querySelector<HTMLButtonElement>(`[data-story-toggle="${selectedStory}"]`)?.focus();
}

function bindStories(): void {
  const list = document.querySelector<HTMLElement>("[data-story-list]");
  if (!list) return;
  list.querySelectorAll<HTMLButtonElement>("[data-story-toggle]").forEach((button) => {
    button.addEventListener("click", (event) => {
      if (isEditMode() && (event.target as Element | null)?.closest(".editable, [data-edit-link]")) return;
      const index = Number(button.dataset.storyToggle);
      setExpandedStory(index);
    });
  });
}

function showLabStep(index: number): void {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-scheme-tabs] [role="tab"]')];
  const panels = [...document.querySelectorAll<HTMLElement>('[data-scheme-tabs] [role="tabpanel"]')];
  const segs = [...document.querySelectorAll<HTMLElement>(".step-seg")];
  if (!tabs.length) return;
  labStep = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === labStep;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  panels.forEach((panel, panelIndex) => {
    panel.hidden = panelIndex !== labStep;
  });
  segs.forEach((seg, segIndex) => {
    seg.classList.toggle("is-active", segIndex === labStep);
  });
  const hash = `#step-${labStep + 1}`;
  window.history.replaceState({}, "", `${currentPath()}${window.location.search}${hash}`);
}

function openLightbox(index: number): void {
  const step = content.labPage.steps[index];
  const lightbox = document.querySelector<HTMLElement>("[data-lightbox]");
  const image = document.querySelector<HTMLImageElement>("[data-lightbox-image]");
  if (!step || !lightbox || !image) return;
  image.src = step.image;
  image.alt = step.alt;
  lightbox.hidden = false;
  lightboxOpen = true;
  document.body.classList.add("lightbox-open");
}

function closeLightbox(): void {
  const lightbox = document.querySelector<HTMLElement>("[data-lightbox]");
  if (!lightbox) return;
  lightbox.hidden = true;
  lightboxOpen = false;
  document.body.classList.remove("lightbox-open");
}

function bindSchemeTabs(): void {
  const schemeTabs = document.querySelector<HTMLElement>("[data-scheme-tabs]");
  if (!schemeTabs) return;
  const tabs = [...schemeTabs.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showLabStep(index));
  });
  schemeTabs.querySelectorAll<HTMLButtonElement>("[data-scheme-zoom]").forEach((button) => {
    button.addEventListener("click", () => {
      if (isEditMode()) return;
      openLightbox(Number(button.dataset.schemeZoom));
    });
  });
  document.querySelector("[data-lightbox]")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget || (event.target as Element).closest("[data-lightbox-close]")) {
      closeLightbox();
    }
  });
}

function commandItems(): CommandItem[] {
  const pages = content.nav.items.map((item) => ({
    id: `page-${item.href}`,
    group: content.commandPalette.pagesGroup,
    label: item.label,
    hint: item.href,
    run: () => navigateTo(item.href),
  }));
  const stories = content.home.work.items.map((story, index) => ({
    id: `story-${story.id}`,
    group: content.commandPalette.storiesGroup,
    label: index === 0 ? content.commandPalette.evidenceGraph : content.commandPalette.savorSafe,
    hint: story.year,
    run: async () => {
      expandedStory = index;
      selectedStory = index;
      await navigateTo(`/#${story.id}`);
    },
  }));
  const steps = content.labPage.steps.map((step, index) => ({
    id: `lab-${index + 1}`,
    group: content.commandPalette.labGroup,
    label: step.label,
    hint: `0${index + 1}`,
    run: async () => {
      labStep = index;
      await navigateTo(`/lab-work#step-${index + 1}`);
    },
  }));
  const actions: CommandItem[] = [
    {
      id: "copy-email",
      group: content.commandPalette.actionsGroup,
      label: content.commandPalette.copyEmail,
      hint: content.site.email,
      run: async () => {
        await navigator.clipboard.writeText(content.site.email);
        showToast(content.commandPalette.copiedEmail);
      },
    },
    {
      id: "github",
      group: content.commandPalette.actionsGroup,
      label: content.commandPalette.openGithub,
      hint: content.site.githubLabel,
      run: () => {
        window.open(content.site.githubUrl, "_blank", "noopener,noreferrer");
      },
    },
    {
      id: "linkedin",
      group: content.commandPalette.actionsGroup,
      label: content.commandPalette.openLinkedin,
      hint: content.site.linkedinLabel,
      run: () => {
        window.open(content.site.linkedinUrl, "_blank", "noopener,noreferrer");
      },
    },
  ];
  return [...pages, ...stories, ...steps, ...actions];
}

function filteredCommands(query: string): CommandItem[] {
  const needle = query.trim().toLowerCase();
  const items = commandItems();
  if (!needle) return items;
  return items.filter((item) => `${item.label} ${item.group} ${item.hint || ""}`.toLowerCase().includes(needle));
}

function renderPaletteList(query: string): void {
  const list = document.querySelector<HTMLElement>("[data-command-list]");
  if (!list) return;
  const items = filteredCommands(query);
  if (paletteIndex >= items.length) paletteIndex = Math.max(0, items.length - 1);
  if (!items.length) {
    list.innerHTML = `<p class="command-empty">${escapeHtml(content.commandPalette.empty)}</p>`;
    return;
  }
  let lastGroup = "";
  list.innerHTML = items
    .map((item, index) => {
      const group = item.group !== lastGroup ? `<p class="command-group">${escapeHtml(item.group)}</p>` : "";
      lastGroup = item.group;
      return `${group}<button class="command-item${index === paletteIndex ? " is-active" : ""}" type="button" data-command-index="${index}">
        <span>${escapeHtml(item.label)}</span>
        <span class="command-hint">${escapeHtml(item.hint || "")}</span>
      </button>`;
    })
    .join("");
  list.querySelectorAll<HTMLButtonElement>("[data-command-index]").forEach((button) => {
    button.addEventListener("click", () => {
      void runCommand(Number(button.dataset.commandIndex), query);
    });
  });
  list.querySelector(".command-item.is-active")?.scrollIntoView({ block: "nearest" });
}

async function runCommand(index: number, query: string): Promise<void> {
  const item = filteredCommands(query)[index];
  if (!item) return;
  closePalette();
  await item.run();
}

function openPalette(): void {
  closeLightbox();
  paletteOpen = true;
  paletteIndex = 0;
  let overlay = document.querySelector<HTMLElement>("[data-command-palette]");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "command-palette";
    overlay.dataset.commandPalette = "1";
    overlay.innerHTML = `
      <div class="command-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(content.site.commandHint)}">
        <input class="command-input" data-command-input type="text" autocomplete="off" spellcheck="false" placeholder="${escapeHtml(content.commandPalette.placeholder)}" />
        <div class="command-list" data-command-list></div>
        <p class="command-footer"><kbd>↑</kbd><kbd>↓</kbd><kbd>Enter</kbd><kbd>Esc</kbd></p>
      </div>
    `;
    document.body.append(overlay);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closePalette();
    });
    const input = overlay.querySelector<HTMLInputElement>("[data-command-input]");
    input?.addEventListener("input", () => {
      paletteIndex = 0;
      renderPaletteList(input.value);
    });
  }
  overlay.hidden = false;
  document.body.classList.add("palette-open");
  const input = overlay.querySelector<HTMLInputElement>("[data-command-input]");
  if (input) {
    input.value = "";
    renderPaletteList("");
    input.focus();
  }
}

function closePalette(): void {
  paletteOpen = false;
  document.body.classList.remove("palette-open");
  const overlay = document.querySelector<HTMLElement>("[data-command-palette]");
  if (overlay) overlay.hidden = true;
}

function bindChrome(): void {
  document.querySelector("[data-command-open]")?.addEventListener("click", () => openPalette());
  updateReadProgress();
}

function showToast(message: string): void {
  document.querySelector("[data-toast]")?.remove();
  const toast = document.createElement("p");
  toast.className = "toast";
  toast.dataset.toast = "1";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.textContent = message;
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 1600);
}

function updateReadProgress(): void {
  const bar = document.querySelector<HTMLElement>("[data-read-progress]");
  if (!bar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  bar.style.transform = `scaleX(${ratio})`;
}

function bindCursorTiles(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-cursor-tiles]");
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tileSize = 32;
  const tileGap = 3;
  const step = tileSize + tileGap;
  const radius = 140;
  const peakAlpha = 0.18;
  const fadeSpeed = 0.16;

  let frame = 0;
  let mouseX = -radius * 2;
  let mouseY = -radius * 2;
  let visible = 0;
  let targetVisible = 0;
  let cssWidth = 0;
  let cssHeight = 0;

  const resize = () => {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    cssWidth = Math.max(window.innerWidth, 1);
    cssHeight = Math.max(window.innerHeight, 1);
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const falloff = (distance: number) => {
    if (distance >= radius) return 0;
    const t = 1 - distance / radius;
    return t * t * (3 - 2 * t);
  };

  const draw = () => {
    frame = 0;
    context.clearRect(0, 0, cssWidth, cssHeight);

    if (reduceMotion.matches) {
      visible = 0;
      targetVisible = 0;
      return;
    }

    visible += (targetVisible - visible) * fadeSpeed;
    if (Math.abs(targetVisible - visible) < 0.01) visible = targetVisible;
    if (visible <= 0.001) return;

    const startCol = Math.floor((mouseX - radius) / step) - 1;
    const endCol = Math.ceil((mouseX + radius) / step) + 1;
    const startRow = Math.floor((mouseY - radius) / step) - 1;
    const endRow = Math.ceil((mouseY + radius) / step) + 1;

    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        const x = col * step;
        const y = row * step;
        const distance = Math.hypot(x + tileSize / 2 - mouseX, y + tileSize / 2 - mouseY);
        const alpha = peakAlpha * falloff(distance) * visible;
        if (alpha < 0.008) continue;
        context.fillStyle = `rgba(170, 175, 178, ${alpha.toFixed(4)})`;
        context.fillRect(x, y, tileSize, tileSize);
        context.strokeStyle = `rgba(170, 175, 178, ${(alpha * 0.55).toFixed(4)})`;
        context.lineWidth = 1;
        context.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
      }
    }

    if (visible !== targetVisible) schedule();
  };

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(draw);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (reduceMotion.matches) return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      targetVisible = 1;
      schedule();
    },
    { passive: true },
  );

  const hideTiles = () => {
    targetVisible = 0;
    schedule();
  };

  document.documentElement.addEventListener("pointerleave", hideTiles);
  window.addEventListener("blur", hideTiles);

  window.addEventListener("resize", () => {
    resize();
  });

  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) hideTiles();
    schedule();
  });

  resize();
}

function applyHashState(): void {
  const hash = window.location.hash.replace(/^#/, "");
  if (currentPath() === "/") {
    const storyIndex = content.home.work.items.findIndex((story) => story.id === hash);
    if (storyIndex >= 0) {
      expandedStory = storyIndex;
      selectedStory = storyIndex;
      applyStoryState();
      document.getElementById(hash)?.scrollIntoView({ block: "start" });
    }
  }
  if (currentPath() === "/lab-work") {
    const match = /^step-(\d+)$/.exec(hash);
    if (match) showLabStep(Number(match[1]) - 1);
  }
}

async function navigateTo(target: string): Promise<void> {
  const url = new URL(target, window.location.origin);
  const next = `${normalizePath(url.pathname)}${url.search}${url.hash}`;
  const current = `${currentPath()}${window.location.search}${window.location.hash}`;
  if (next !== current) window.history.pushState({}, "", next);
  await render();
}

async function render(): Promise<void> {
  if (!app) return;
  const editState = await prepareEditMode();
  if (editState.blocked) return;

  const path = currentPath();
  if (path !== "/lab-work") labStep = Math.max(0, labStep);
  const page = pageFor(path);
  document.title = page.title;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", content.site.description);

  app.innerHTML = `
    ${renderHeader(path)}
    ${renderSocialRail()}
    <main id="main" class="page-enter">${page.html}</main>
  `;

  bindNav();
  bindStories();
  bindSchemeTabs();
  bindChrome();
  mountEditor();
  applyHashState();
  if (!window.location.hash) window.scrollTo(0, 0);
}

function isInternalRoute(anchor: HTMLAnchorElement): boolean {
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return false;
  const url = new URL(anchor.href, window.location.origin);
  if (url.origin !== window.location.origin) return false;
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return true;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, textarea, [contenteditable='true']"));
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
  event.preventDefault();
  const next = `${normalizePath(url.pathname)}${url.search}${url.hash}`;
  if (next !== `${currentPath()}${window.location.search}${window.location.hash}`) {
    window.history.pushState({}, "", next);
  }
  void render();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (paletteOpen) closePalette();
    else openPalette();
    return;
  }

  if (event.key === "Escape") {
    if (lightboxOpen) {
      closeLightbox();
      return;
    }
    if (paletteOpen) {
      closePalette();
      return;
    }
    const menu = document.querySelector<HTMLElement>("#site-nav");
    const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
    menu?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
    return;
  }

  if (paletteOpen) {
    const input = document.querySelector<HTMLInputElement>("[data-command-input]");
    const query = input?.value || "";
    const items = filteredCommands(query);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      paletteIndex = items.length ? (paletteIndex + 1) % items.length : 0;
      renderPaletteList(query);
      document.querySelector(".command-item.is-active")?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      paletteIndex = items.length ? (paletteIndex - 1 + items.length) % items.length : 0;
      renderPaletteList(query);
      document.querySelector(".command-item.is-active")?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      void runCommand(paletteIndex, query);
    }
    return;
  }

  if (isEditMode() || isTypingTarget(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;

  if (currentPath() === "/" && content.home.work.items.length) {
    if (event.key === "1" || event.key === "2") {
      event.preventDefault();
      setExpandedStory(Number(event.key) - 1, true, false);
      focusSelectedStory();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      selectedStory = (selectedStory + delta + content.home.work.items.length) % content.home.work.items.length;
      applyStoryState();
      focusSelectedStory();
      return;
    }
    if (
      event.key === "Enter" &&
      !(event.target instanceof HTMLElement && event.target.closest("a, input, .site-nav, .command-trigger, .nav-toggle, .brand"))
    ) {
      event.preventDefault();
      setExpandedStory(selectedStory, true);
      return;
    }
  }

  if (currentPath() === "/lab-work" && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
    event.preventDefault();
    showLabStep(labStep + (event.key === "ArrowRight" ? 1 : -1));
  }
});

window.addEventListener("popstate", () => {
  void render();
});

window.addEventListener("hashchange", () => {
  applyHashState();
});

window.addEventListener("scroll", updateReadProgress, { passive: true });

async function loadContent(): Promise<void> {
  try {
    const response = await fetch("/api/content", { credentials: "same-origin" });
    if (!response.ok) return;
    const saved = (await response.json()) as unknown;
    content = mergeContent(saved);
  } catch {
    content = defaultContent();
  }
  setEditorContent(content, defaults);
}

setEditorRenderer(() => {
  void render();
});
bindEditShortcut();
bindCursorTiles();

await loadContent();
await render();
