/**
 * Edit this file to change the words on the site.
 *
 * Layout, colors, and page structure live in the other source files.
 * After you save, refresh the local site. A published build needs a rebuild.
 * Live Edit Mode saves through the server. Use Export content.ts to bring those edits back into this file.
 *
 * Keep the quotation marks around each piece of text.
 * To add a project, expertise card, or workflow step, copy an existing block
 * and change the words inside it.
 */

export const site = {
  name: "Max Wo",
  title: "Max Wo",
  description:
    "Portfolio for Max Wo: customer discovery, market research, and AI prototyping for life sciences.",
  location: "Irvine, CA",
  email: "wom@uci.edu",
  githubLabel: "github.com/maxwo123",
  githubUrl: "https://github.com/maxwo123",
  linkedinLabel: "LinkedIn",
  linkedinUrl: "https://www.linkedin.com/in/max-wo-a2383923a/",
  resumeHref: "/Max_Wo_Resume.pdf",
  resumeDownloadName: "Max_Wo_Resume.pdf",
  resumeLabel: "Resume PDF",
  skipLabel: "Skip to content",
  menuOpenLabel: "Open menu",
  menuCloseLabel: "Close menu",
  commandLabel: "⌘K",
  commandHint: "Quick jump",
};

export const nav = {
  brand: "Max Wo",
  items: [
    { href: "/", label: "Home" },
    { href: "/projects", label: "Projects" },
    { href: "/lab-work", label: "Lab Work" },
    { href: "/expertise", label: "Expertise" },
    { href: "/contact", label: "Contact" },
  ],
};

export const home = {
  documentTitle: "Max Wo",
  name: "Max Wo",
  role: "Customer Discovery, Market Research & AI Prototyping for Life Sciences",
  aboutHeading: "About Me",
  bio: "I am Max, a pharmaceutical sciences undergrad at the University of California, Irvine who translates complex science into clear product and market decisions. I explore how life sciences researchers use artificial intelligence and machine learning to help speed up workflows in the lab. My coursework and lab experiences have built my life sciences vocabulary, while my independent projects have taught me how to build with AI and talk with potential customers.",
  work: {
    heading: "What I have worked on",
    items: [
      {
        id: "evidence-graph",
        index: "01",
        title: "Evidence Graph",
        year: "October 2026",
        focus: "Meta Global AI Hackathon",
        preview: "The model cannot approve its own citations.",
        skills: ["TypeScript", "Muse Spark Open", "Modal", "Next.js"],
        paragraphs: [
          "A neurobiology PhD student told me that one research question meant juggling over a hundred papers until his Google Docs fell apart. Across conversations with researchers in neurobiology, pharmaceutical sciences, and computational biology, the same friction kept surfacing. One researcher tracked every paper manually and still checked AI summaries side by side against the PDF because she only trusted about 70 to 75 percent of them. Another worried about missing details or rediscovering work published ten years earlier. Their verdict was blunt: any new tool had to be better than a wrapper over Gemini.",
          "The flaw in general-purpose AI became clear. A standard assistant retrieves text, writes a fluent summary, and grades its own homework. Built to sound helpful, it fills gaps from memory, drifts from exact quotes, and answers even when the literature falls short. If a scientist still has to re-check every sentence, the tool only adds a verification tax.",
          "I built EvidenceGraph around one rule: the model cannot approve its own citations. An open-weight model plans what evidence a question needs, selects from human-reviewed passages, and drafts claims paired with exact quotes. Deterministic code then checks every passage ID and quotes word for word, allowing one repair pass before abstaining when the papers cannot support an answer. Starting with two RNA-targeting papers and six reviewed passages, I wanted to prove the trust layer first.",
        ],
        links: [
          { href: "https://evidencegraph-hackathon.vercel.app", label: "Live Demo" },
          { href: "https://github.com/maxwo123/evidencegraph-hackathon", label: "GitHub" },
        ],
      },
      {
        id: "savor-safe",
        index: "02",
        title: "AI Innovation Demo Day (Savor Safe)",
        year: "December 2026",
        focus: "UC Irvine AI Innovation Demo Day",
        preview: "Dining out with food allergies often feels like a gamble.",
        skills: [] as string[],
        paragraphs: [
          "Dining out with food allergies often feels like a gamble. Over ten weeks with four UC Irvine teammates, I led customer discovery and business framing for Savor Safe, a personalized restaurant and menu-item finder for diners navigating allergies and dietary restrictions.",
          "We surveyed 21 diners, 16 navigating allergies, intolerances, celiac disease, or religious and ethical diets, to understand how they actually choose where to eat. Only one used a dedicated allergy app, nearly half admitted they \"just go and hope for the best,\" and 12 of 21 doubted cross-contamination claims. Open-ended responses made the stakes concrete, from a diner rushing home after an undisclosed butter ingredient to another finding pork inside a dish promised to be pork-free. Because 57% would only use a free app, we focused on peer reviews by restriction and pre-arrival menu recommendations, paired with a free-for-diners model where restaurants pay for verified listings and a lean free-tier MVP cost plan.",
          "Presenting at UC Irvine's AI Innovation Demo Day was where everything came together. Standing in front of our poster and pitching directly to judges and investors meant defending our survey findings, pricing logic, and post-launch cost assumptions under real scrutiny. Those conversations were the most meaningful part of the entire project: hearing sharp questions from people who evaluate real ventures pushed my thinking further and confirmed that I want to work on the business side of turning real problems into viable products.",
        ],
        links: [] as Array<{ href: string; label: string }>,
      },
    ],
  },
  philosophy: {
    kicker: "Approach",
    heading: "My Philosophy",
    paragraphs: [
      "I start with conversations. Before I treat a product or business idea as settled, I want to hear how scientists, clinicians, and other users actually work, what slows them down, and what they have already tried.",
      "My pharmaceutical sciences training is the lab side of that. I know what it takes to run an experiment, read a result carefully, and notice when a claim is ahead of the evidence. I use that fluency to ask better questions, then I prototype quickly so a team can test an idea instead of guessing.",
    ],
  },
  workflow: {
    kicker: "Process",
    heading: "My Workflow",
    steps: [
      {
        title: "Discover & Listen",
        body: "I talk with the people closest to the problem and write down what they actually need.",
      },
      {
        title: "Synthesize & Map",
        body: "I turn those conversations into a clear picture of the problem, the market, and the open questions.",
      },
      {
        title: "Prototype & Validate",
        body: "I build a small working version and check it against real use, not only the original assumption.",
      },
      {
        title: "Ship & Communicate",
        body: "I share what worked, what did not, and what the next decision should be.",
      },
    ],
  },
};

export const quickFacts = {
  heading: "Quick Facts",
  rows: [
    { label: "Name", value: "Max Wo" },
    { label: "Location", value: "Irvine, CA" },
    { label: "Education", value: "B.S. Pharmaceutical Sciences, UC Irvine" },
    {
      label: "Coursework",
      value: "Organic Chemistry + Lab, Molecular Biology, Biochemistry, Genetics",
    },
    { label: "Technical Stack", value: "Python, Jupyter Lab, TypeScript, SQL" },
    {
      label: "Looking For",
      value:
        "Summer 2027 Biotech and Pharma Internships - Customer Discovery, Market Research, Business and R&D",
    },
  ],
  contactLabel: "Contact",
};

export const projectsPage = {
  documentTitle: "Projects · Max Wo",
  kicker: "Showcase",
  heading: "Projects",
  featuredNote:
    "Featured write-ups for Evidence Graph and AI Innovation Demo Day are on Home.",
  featuredHref: "/",
  featuredLinkLabel: "Home",
  items: [
    {
      id: "rna-rule",
      title: "RNA Rule of 5",
      body: "RNA Rule of 5 is an independent reanalysis of published property rules for RNA-binding small molecules. Max built a reproducible Python pipeline that curates 24,572 screened compounds, rebuilds the published comparison against approved drugs, and then repeats it against same-screen non-binders and property-matched decoys. Against approved drugs, 7 of 14 descriptors separate RNA binders from the control group, but against property-matched decoys from the same screen, none of them do. The result is about the evidence: a fair control removes most of the apparent difference, while the published R-BIND claims remain untestable with this library.",
      skills: ["Python", "Cheminformatics", "Drug discovery", "Experimental controls"],
      links: [{ href: "https://github.com/maxwo123/RNA-Rule-Of-5", label: "GitHub" }],
    },
    {
      id: "hiv-selectivity",
      title: "HIV-1 Protease Inhibitor / Selectivity",
      body: "HIV-1 Protease Inhibitor / Selectivity is a docking study of 20 HIV-1 protease inhibitors against the viral protease and two human off-target aspartic proteases, Cathepsin D and BACE1. Max prepared the receptor and ligand structures, ran AutoDock Vina, and ranked each compound by worst-case selectivity against the human enzymes. In this run, 14 of 20 compounds dock more tightly to HIV-1 protease than to both off-targets. The scores are approximate predictions used for relative ranking, not a clinical safety verdict.",
      skills: ["AutoDock Vina", "Selectivity", "Medicinal chemistry", "Structure preparation"],
      links: [{ href: "https://github.com/maxwo123/computational-biology", label: "GitHub" }],
    },
  ],
};

export const labPage = {
  documentTitle: "Lab Work · Max Wo",
  kicker: "Wet lab",
  heading: "Lab Work and Experience",
  projectTitle: "Chiral Feng Ligand Synthesis",
  body: "I synthesized the chiral Feng ligand and then prepared its ytterbium complex. The route used multistep organic synthesis: amide coupling of 4-(tert-butyl)aniline with Boc-L-pipecolic acid, Boc deprotection, N-alkylation with 1,3-diiodopropane to the C₂-symmetric bis-pipecolamide, and mCPBA oxidation to the N,N′-dioxide. I followed and purified the intermediates with liquid-liquid extraction, TLC, silica gel flash column chromatography, and rotary evaporation. The last step was an air-sensitive catalyst complexation of the ligand with Yb(OTf)₃ in THF.",
  skills: [
    "Multistep organic synthesis",
    "Liquid-liquid extraction",
    "TLC",
    "Silica gel flash column chromatography",
    "Rotary evaporation",
  ],
  stepsLabel: "Feng ligand synthesis steps",
  figureLabel: "Figure",
  zoomHint: "Click to inspect",
  steps: [
    {
      label: "Step 1",
      image: "/schemes/step1_amide_coupling.png",
      alt: "Amide coupling of 4-(tert-butyl)aniline with Boc-L-pipecolic acid using T3P and pyridine in ethyl acetate at 0 °C.",
      width: 1159,
      height: 325,
      note: "4-(tert-butyl)aniline and Boc-L-pipecolic acid, T3P and pyridine, ethyl acetate, 0 °C.",
      caption: "Step 1 · Amide coupling",
    },
    {
      label: "Step 2",
      image: "/schemes/step2_boc_deprotection.png",
      alt: "Boc deprotection of the pipecolamide with TFA in dichloromethane, then 2.0 M sodium hydroxide.",
      width: 1249,
      height: 290,
      note: "TFA in dichloromethane, then 2.0 M sodium hydroxide.",
      caption: "Step 2 · Boc deprotection",
    },
    {
      label: "Step 3",
      image: "/schemes/step3_n_alkylation.png",
      alt: "N-alkylation of the deprotected pipecolamide with 1,3-diiodopropane and potassium carbonate in acetonitrile at 80 °C to the bis-pipecolamide.",
      width: 1339,
      height: 468,
      note: "1,3-diiodopropane and potassium carbonate in acetonitrile at 80 °C.",
      caption: "Step 3 · N-alkylation",
    },
    {
      label: "Step 4",
      image: "/schemes/step4_mcpba_oxidation.png",
      alt: "mCPBA oxidation of the bis-pipecolamide in dichloromethane to the bis-N-oxide.",
      width: 1239,
      height: 469,
      note: "mCPBA in dichloromethane to the bis-N-oxide.",
      caption: "Step 4 · mCPBA oxidation",
    },
    {
      label: "Step 5",
      image: "/schemes/step5_complexation.png",
      alt: "Complexation of the bis-N-oxide with ytterbium triflate in THF at room temperature, with ytterbium coordinated in the ligand pocket.",
      width: 1217,
      height: 469,
      note: "Ytterbium triflate in THF at room temperature.",
      caption: "Step 5 · Complexation",
    },
  ],
};

export const expertisePage = {
  documentTitle: "Expertise · Max Wo",
  kicker: "Practice",
  heading: "Core Expertise",
  items: [
    {
      title: "Customer Discovery & Market Research",
      body: "I talk with users, run interviews and surveys, and turn what I hear into clearer questions about the problem, the market, and what to test next. For Savor Safe, that included the customer survey and the Demo Day pitch.",
    },
    {
      title: "Scientific AI Prototyping",
      body: "I build small scientific prototypes that take a research question and turn it into a working tool, with attention to whether the result can be checked. Career Copilot is a career workspace whose assistant reads saved profile, opportunity, and document records through an MCP endpoint.",
    },
    {
      title: "Pharmaceutical & Wet-Lab Fluency",
      body: "I have completed the general chemistry and organic chemistry lab series. That includes TLC and the standard bench skills those courses cover.",
    },
    {
      title: "Leadership & Community Partnerships",
      body: "As co-president and events coordinator of Totes4Kids @ UC Irvine, I built partnerships with five Orange County youth organizations and coordinated 8–10 volunteers each week.",
    },
  ],
};

export const contactPage = {
  documentTitle: "Contact · Max Wo",
  kicker: "Reach me",
  heading: "Contact",
  body: "For Summer 2027 biotech and pharma internships, write to wom@uci.edu or review the resume and GitHub.",
  emailLabel: "Email Me",
  resumeLabel: "Download Resume",
  githubLabel: "GitHub",
};

export const footer = {
  heading: "Contact",
  body: "For Summer 2027 biotech and pharma internships, write to wom@uci.edu or review GitHub.",
  emailLabel: "Email Me",
  resumeLabel: "Download Resume",
  githubLabel: "GitHub",
  note: "Max Wo · Irvine, CA · wom@uci.edu",
};

export const notFound = {
  documentTitle: "Page not found · Max Wo",
  heading: "Page not found",
  body: "That address is not a page on this site.",
  homeLabel: "Back to Home",
};

export const commandPalette = {
  placeholder: "Jump to a page, story, or lab step",
  empty: "No matching command",
  pagesGroup: "Pages",
  storiesGroup: "Home stories",
  labGroup: "Lab Work",
  actionsGroup: "Actions",
  copyEmail: "Copy email",
  copiedEmail: "Email copied",
  openGithub: "Open GitHub",
  openLinkedin: "Open LinkedIn",
  evidenceGraph: "Evidence Graph",
  savorSafe: "AI Innovation Demo Day",
};

export type SiteContent = {
  site: typeof site;
  nav: typeof nav;
  home: typeof home;
  quickFacts: typeof quickFacts;
  projectsPage: typeof projectsPage;
  labPage: typeof labPage;
  expertisePage: typeof expertisePage;
  contactPage: typeof contactPage;
  footer: typeof footer;
  notFound: typeof notFound;
  commandPalette: typeof commandPalette;
};

export function defaultContent(): SiteContent {
  return structuredClone({
    site,
    nav,
    home,
    quickFacts,
    projectsPage,
    labPage,
    expertisePage,
    contactPage,
    footer,
    notFound,
    commandPalette,
  });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function mergeValue(base: unknown, overlay: unknown): unknown {
  if (Array.isArray(base)) {
    if (!Array.isArray(overlay) || overlay.length !== base.length) return structuredClone(base);
    return base.map((item, index) => mergeValue(item, overlay[index]));
  }
  if (isPlainObject(base)) {
    const next: Record<string, unknown> = structuredClone(base);
    if (!isPlainObject(overlay)) return next;
    for (const key of Object.keys(base)) {
      if (key in overlay) next[key] = mergeValue(base[key], overlay[key]);
    }
    return next;
  }
  return typeof overlay === typeof base ? overlay : base;
}

function mergeSkills(defaults: string[] | undefined, saved: unknown): string[] {
  if (Array.isArray(saved) && saved.every((entry) => typeof entry === "string")) {
    return [...saved];
  }
  return structuredClone(defaults ?? []);
}

function migrateProjects(defaults: SiteContent, stored: Record<string, unknown>): SiteContent["projectsPage"] {
  const storedPage = isPlainObject(stored.projectsPage) ? stored.projectsPage : {};
  const storedItems = Array.isArray(storedPage.items) ? storedPage.items : [];
  const byId = new Map<string, Record<string, unknown>>();
  for (const item of storedItems) {
    if (isPlainObject(item) && typeof item.id === "string") byId.set(item.id, item);
  }

  const page = mergeValue(defaults.projectsPage, {
    ...storedPage,
    items: defaults.projectsPage.items,
  }) as SiteContent["projectsPage"];

  page.items = defaults.projectsPage.items.map((item) => {
    const saved = byId.get(item.id);
    return saved ? (mergeValue(item, saved) as typeof item) : structuredClone(item);
  });
  return page;
}

export function mergeContent(stored: unknown): SiteContent {
  const defaults = defaultContent();
  if (!isPlainObject(stored)) return defaults;

  const merged = mergeValue(defaults, stored) as SiteContent;
  const storedHome = isPlainObject(stored.home) ? stored.home : {};
  const storedWork = isPlainObject(storedHome.work) ? storedHome.work : null;
  const hasStories = Boolean(storedWork && Array.isArray(storedWork.items) && storedWork.items.length === defaults.home.work.items.length);

  if (!hasStories) {
    merged.home.bio = defaults.home.bio;
    merged.home.aboutHeading = defaults.home.aboutHeading;
    merged.home.work = structuredClone(defaults.home.work);
  } else if (storedWork && Array.isArray(storedWork.items)) {
    const savedItems = storedWork.items;
    merged.home.work.items = defaults.home.work.items.map((item, index) => {
      const saved = savedItems[index];
      const next = isPlainObject(saved) ? (mergeValue(item, saved) as typeof item) : structuredClone(item);
      if (typeof next.year === "string" && next.year.trim() === "2026") next.year = item.year;
      if (typeof next.focus === "string") {
        next.focus = next.focus
          .replace(/^Literature verification\s*·\s*/i, "")
          .replace(/^Customer discovery\s*·\s*/i, "");
      }
      next.skills = mergeSkills(item.skills, isPlainObject(saved) ? saved.skills : undefined);
      return next;
    });
  }

  merged.projectsPage = migrateProjects(defaults, stored);

  if (Array.isArray(merged.labPage.steps)) {
    merged.labPage.steps = defaults.labPage.steps.map((step, index) => {
      const saved = Array.isArray((stored.labPage as { steps?: unknown } | undefined)?.steps)
        ? ((stored.labPage as { steps: unknown[] }).steps[index] ?? null)
        : null;
      const next = isPlainObject(saved) ? (mergeValue(step, saved) as typeof step) : structuredClone(step);
      next.image = step.image;
      next.width = step.width;
      next.height = step.height;
      return next;
    });
  }

  return merged;
}

export function exportContentFile(content: SiteContent): string {
  return `/**
 * Edit this file to change the words on the site.
 *
 * Layout, colors, and page structure live in the other source files.
 * After you save, refresh the local site. A published build needs a rebuild.
 * Live Edit Mode saves through the server. Use Export content.ts to bring those edits back into this file.
 *
 * Keep the quotation marks around each piece of text.
 * To add a project, expertise card, or workflow step, copy an existing block
 * and change the words inside it.
 */

export const site = ${JSON.stringify(content.site, null, 2)};

export const nav = ${JSON.stringify(content.nav, null, 2)};

export const home = ${JSON.stringify(content.home, null, 2)};

export const quickFacts = ${JSON.stringify(content.quickFacts, null, 2)};

export const projectsPage = ${JSON.stringify(content.projectsPage, null, 2)};

export const labPage = ${JSON.stringify(content.labPage, null, 2)};

export const expertisePage = ${JSON.stringify(content.expertisePage, null, 2)};

export const contactPage = ${JSON.stringify(content.contactPage, null, 2)};

export const footer = ${JSON.stringify(content.footer, null, 2)};

export const notFound = ${JSON.stringify(content.notFound, null, 2)};

export const commandPalette = ${JSON.stringify(content.commandPalette, null, 2)};
`;
}
