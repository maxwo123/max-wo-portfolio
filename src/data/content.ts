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
  resumeHref: "/Max_Wo_Resume.pdf",
  resumeDownloadName: "Max_Wo_Resume.pdf",
  resumeLabel: "Resume PDF",
  skipLabel: "Skip to content",
  menuOpenLabel: "Open menu",
  menuCloseLabel: "Close menu",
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
  bio: "I am a third-year B.S. Pharmaceutical Sciences student at UC Irvine, based in Irvine, CA. I bridge wet-lab and cheminformatics fluency with hands-on AI prototyping and customer discovery. I help early-stage biotech and health-tech teams talk to users, validate assumptions, and turn complex science into clear product decisions.",
  actions: [
    { href: "/projects", label: "View projects", kind: "primary" },
    { href: "/lab-work", label: "Lab work", kind: "secondary" },
    { href: "/expertise", label: "Expertise", kind: "secondary" },
    { href: "/contact", label: "Contact", kind: "secondary" },
    { href: "/Max_Wo_Resume.pdf", label: "Download Resume", kind: "secondary", download: true },
  ],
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
  explore: {
    heading: "Explore",
    links: [
      { href: "/projects", label: "Projects" },
      { href: "/lab-work", label: "Lab Work" },
      { href: "/expertise", label: "Expertise" },
      { href: "/contact", label: "Contact" },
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
  items: [
    {
      id: "evidence-graph",
      title: "Evidence Graph",
      titleHref: "https://github.com/maxwo123/evidencegraph-hackathon",
      cardHref: "https://github.com/maxwo123/evidencegraph-hackathon",
      body: "Evidence Graph is a literature verification agent that ties each generated claim to an exact, human-reviewed source passage and abstains when the reviewed corpus cannot support an answer. Max built the live prototype in Next.js and TypeScript, with Meta Muse Spark Open planning the evidence, Modal serving the open-weight model, and Zod plus deterministic checks deciding whether a draft can be trusted. The demonstration corpus is deliberately narrow: two papers and six reviewed passages on RNA-targeting small molecules. The model cannot approve its own citations, so unknown passage IDs, altered quotations, and unsupported questions are rejected or returned as insufficient.",
      skills: [
        "Next.js",
        "TypeScript",
        "Meta Muse Spark Open",
        "Modal",
        "Zod",
        "Customer discovery",
      ],
      links: [
        { href: "https://evidencegraph-hackathon.vercel.app", label: "Live Demo" },
        { href: "https://github.com/maxwo123/evidencegraph-hackathon", label: "GitHub" },
      ],
    },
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
  steps: [
    {
      label: "Step 1: Amide Coupling",
      image: "/schemes/step1_amide_coupling.png",
      alt: "Amide coupling of 4-(tert-butyl)aniline with Boc-L-pipecolic acid using T3P and pyridine in ethyl acetate at 0 °C.",
      width: 1159,
      height: 325,
      note: "4-(tert-butyl)aniline and Boc-L-pipecolic acid, T3P and pyridine, ethyl acetate, 0 °C.",
    },
    {
      label: "Step 2: Boc Deprotection",
      image: "/schemes/step2_boc_deprotection.png",
      alt: "Boc deprotection of the pipecolamide with TFA in dichloromethane, then 2.0 M sodium hydroxide.",
      width: 1249,
      height: 290,
      note: "TFA in dichloromethane, then 2.0 M sodium hydroxide.",
    },
    {
      label: "Step 3: N-Alkylation",
      image: "/schemes/step3_n_alkylation.png",
      alt: "N-alkylation of the deprotected pipecolamide with 1,3-diiodopropane and potassium carbonate in acetonitrile at 80 °C to the bis-pipecolamide.",
      width: 1339,
      height: 468,
      note: "1,3-diiodopropane and potassium carbonate in acetonitrile at 80 °C.",
    },
    {
      label: "Step 4: mCPBA Oxidation",
      image: "/schemes/step4_mcpba_oxidation.png",
      alt: "mCPBA oxidation of the bis-pipecolamide in dichloromethane to the bis-N-oxide.",
      width: 1239,
      height: 469,
      note: "mCPBA in dichloromethane to the bis-N-oxide.",
    },
    {
      label: "Step 5: Complexation",
      image: "/schemes/step5_complexation.png",
      alt: "Complexation of the bis-N-oxide with ytterbium triflate in THF at room temperature, with ytterbium coordinated in the ligand pocket.",
      width: 1217,
      height: 469,
      note: "Ytterbium triflate in THF at room temperature.",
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
  body: "For Summer 2027 biotech and pharma internships, write to wom@uci.edu or review the resume and GitHub.",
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
  });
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
`;
}

