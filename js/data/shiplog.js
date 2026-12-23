/* -------------------------------------------------------------------
   Tosin Liasu Personal Portfolio | Ship Log & Build Journal Data Store
   Chronological development journal entries grounded in JOURNAL.md.
   ------------------------------------------------------------------- */

export const shiplogEntries = [
  {
    id: "log-06-case-study-pages",
    stage: "Stage 06",
    date: "2026-12-22",
    title: "Dedicated Case Study Pages: SchoolPass & SpendLog",
    category: "Case Studies",
    summary: "Built standalone editorial case study pages at /projects/schoolpass/ and /projects/spendlog/, replacing generic dynamic templates with tailored product storytelling and real application screenshots.",
    highlights: [
      "Created dedicated /projects/schoolpass/ and /projects/spendlog/ routes that work directly and on browser refresh.",
      "Captured and framed real desktop and mobile screenshots from both live applications.",
      "Aligned Selected Work card covers and CTAs in js/data/projects.js and js/renderers.js."
    ],
    tags: ["SchoolPass", "SpendLog", "Editorial Layout", "Responsive UI"]
  },
  {
    id: "log-05-navigation-and-contact",
    stage: "Stage 05",
    date: "2026-10-06",
    title: "Navigation Unification, Scroll-Spy & Formspree Contact",
    category: "Architecture",
    summary: "Unified header anchor routing across all portfolio pages, added smooth scrolling with real-time scroll-spy highlighting, and rebuilt the homepage contact section.",
    highlights: [
      "Standardized header links across all pages to route smoothly to homepage sections.",
      "Added IntersectionObserver scroll-spy and accessible mobile drawer handling in js/main.js.",
      "Built a two-column Contact section pairing direct cards with asynchronous Formspree submission."
    ],
    tags: ["Navigation", "IntersectionObserver", "Formspree", "Accessibility"]
  },
  {
    id: "log-04-about-story-and-ctas",
    stage: "Stage 04",
    date: "2026-09-29",
    title: "Homepage About Story & Secondary Page Streamlining",
    category: "Portfolio Build",
    summary: "Integrated the two-column About Me and How I Think section into the homepage and streamlined closing CTAs across secondary pages.",
    highlights: [
      "Added personal background narrative detailing the transition from customer-facing roles into product design.",
      "Structured four core thinking principles: Understand First, Keep It Clear, Design to Build, and Keep Exploring.",
      "Replaced duplicate secondary-page forms with focused closing CTAs linking to contact.html."
    ],
    tags: ["Storytelling", "Information Architecture", "Portfolio Build"]
  },
  {
    id: "log-03-catalog-and-portrait",
    stage: "Stage 03",
    date: "2026-09-18",
    title: "Project Catalog Expansion & Official Hero Portrait",
    category: "Portfolio Build",
    summary: "Expanded the modular project catalog in js/data/projects.js with SchoolPass and Whisk, and integrated the official hero portrait framing.",
    highlights: [
      "Added SchoolPass and Whisk entries to the single-source-of-truth project store.",
      "Integrated official portrait photography with custom responsive framing in index.html.",
      "Aligned footer social links (LinkedIn, GitHub, Behance) across every page."
    ],
    tags: ["Data Store", "Visual Assets", "Footer Alignment"]
  },
  {
    id: "log-02-portfolio-foundation",
    stage: "Stage 02",
    date: "2026-09-03",
    title: "Design System, Section Colour Sequence & Core Foundation",
    category: "Architecture",
    summary: "Established the lightweight vanilla HTML, CSS, and ES Module architecture with custom design tokens and a restrained lavender-and-white section cadence.",
    highlights: [
      "Defined fluid typography (Outfit, Inter, JetBrains Mono) and 8pt spacing tokens in css/tokens.css.",
      "Implemented the alternating Section Colour System (#FAF9FF, #FFFFFF, #F4F3FF, #F6F5FB, #EEF2FF).",
      "Built modular DOM templates in js/renderers.js with zero build tools or framework overhead."
    ],
    tags: ["HTML5", "CSS Tokens", "ES Modules", "Design System"]
  },
  {
    id: "log-01-spendlog-built-product",
    stage: "Stage 01",
    date: "2026-08-28",
    title: "Building SpendLog: From UI Design to Working Product",
    category: "Project Build",
    summary: "Translated the SpendLog expense tracker design into working HTML, CSS, and vanilla JavaScript with localStorage persistence and local-time date filtering.",
    highlights: [
      "Designed a 600px single-column linear flow with a high-contrast dark Total Spent summary card.",
      "Implemented Nigerian Naira (₦) formatting, comma-friendly amount validation, and 8 categories.",
      "Added localStorage persistence and accessible Today, This Week, and This Month filter tabs."
    ],
    tags: ["SpendLog", "Vanilla JS", "localStorage", "Accessibility"]
  }
];

/**
 * Helper function to retrieve all ship log entries sorted newest first.
 */
export function getShipLogEntries() {
  return [...shiplogEntries].sort((a, b) => new Date(b.date) - new Date(a.date));
}
