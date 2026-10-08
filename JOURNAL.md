# Chronological Development Journal (JOURNAL.md)

> **Project**: Tosin Liasu Personal Portfolio & Ship Log Project
> **Author**: Tosin Liasu with AI Pair Programmer

---

## 2026-09-03: Stage 1 - Discovery & Strategy Approval

### Context & Goals
- Initialized the Personal Portfolio project positioned around UI/UX Designer expanding into frontend development and AI-assisted workflows.
- Defined core progression model: DESIGN -> PRODUCT THINKING -> BUILDING -> LEARNING.

### Strategy Decisions
- **Stack Selection**: Evaluated frameworks (React, Next.js, Vite) versus Vanilla HTML5, CSS3, and JavaScript. Approved Vanilla HTML5 + Modern CSS + Vanilla JS (ES Modules) to prioritize learning clarity, maintainability, and zero framework bloat.
- **Information Architecture**: Approved core sections (`HOME`, `WORK`, `ABOUT`, `SHIP LOG`, `CONTACT`), with dynamic web-native `CASE STUDY` template.
- **Behance Strategy**: Existing Behance case studies will be adapted into structured web-native layouts. Behance is retained as a secondary link.
- **SpendLog Positioning**: Highlights SpendLog as the primary proof of the Design to Building transition.

---

## 2026-09-03: Stage 2 - Core Setup & Design System Foundation

### Key Implementation Milestones
1. **Git Initialization**: Created local git repository and `.gitignore` file.
2. **Simplified CSS Architecture**: Built two clean stylesheets:
   - `css/tokens.css`: Houses design tokens for Light Editorial theme (soft warm alabaster background, deep charcoal text, restrained indigo accent, fluid type scale with `clamp()`, and 8pt spacing grid).
   - `css/main.css`: Contains CSS reset, base typography, responsive grid containers, buttons, cards, tags, navigation header, and footer styles.
3. **Truthful Project Data Store**: Built `js/data/projects.js` and `js/data/shiplog.js`. Ensured all initial projects (SpendLog, The Force, Ecochic) contain truthful, verified project descriptions without fabricated metrics or unverified research claims.
4. **Beginner-Readable Rendering Utilities**: Built `js/renderers.js` containing clear template string functions (`renderProjectCard`, `renderProjectGrid`, `renderCaseStudy`, `renderShipLogEntries`).
5. **Interactive Navigation**: Implemented `js/main.js` handling mobile navigation menu toggle and active page link highlighting.
6. **Documentation**: Wrote initial `README.md` documenting step-by-step instructions on how to add, reorder, or update projects without touching component code.

---

## 2026-09-03: Stage 3 - Homepage Construction (index.html)

### Key Implementation Milestones
1. **Homepage HTML Shell (`index.html`)**: Constructed semantic HTML structure featuring:
   - Header with brand logo mark and navigation links.
   - Hero Section communicating primary positioning (UI/UX Designer expanding into frontend & AI workflows) and progression model (DESIGN -> PRODUCT THINKING -> BUILDING -> LEARNING).
   - Selected Work Grid dynamically rendered from `js/data/projects.js` using `renderProjectGrid()`.
   - Currently Building section highlighting SpendLog and the Personal Portfolio website.
   - Working Approach section outlining three core pillars (Discovery, Product Thinking, Building).
   - Contact CTA & Footer featuring direct email link (`mailto:liasutosin@gmail.com`) and Behance profile link (`be.net/tl332`).

---

## 2026-09-03: Stage 4 - Work Gallery (work.html) & Dynamic Case Study System (case-study.html)

### Key Implementation Milestones
1. **Work Directory (`work.html`)**: Built complete Work Gallery page featuring:
   - Page header and lead summary.
   - Interactive Category Filter Bar allowing real-time filtering between All Projects, Built Products, Product Design, and Visual Design using categories defined in `projects.js`.
   - Dynamic grid rendering via `renderProjectGrid()`.
2. **Dynamic Web-Native Case Study Viewer (`case-study.html`)**: Built dynamic case study viewer utilizing:
   - `URLSearchParams` to extract project `?id=` from URL.
   - `getProjectById()` to load project data from `js/data/projects.js`.
   - `renderCaseStudy()` helper to render structured metadata, problem context, key design decisions, and truthful outcomes.
   - Fallback view ("Project Not Found") with a direct link back to `work.html` when an invalid ID is requested.
3. **Contact Consistency**: Verified direct email link (`mailto:liasutosin@gmail.com`) across all pages and footers.

---

## 2026-09-03: Stage 5 - Secondary Page Suite (about.html, shiplog.html, contact.html)

### Key Implementation Milestones
1. **About Page (`about.html`)**: Built background & strategy page featuring:
   - Positioning statement as UI/UX Designer expanding into frontend development and AI-assisted workflows.
   - Structured four-pillar progression cards (01 / DESIGN, 02 / PRODUCT THINKING, 03 / BUILDING, 04 / LEARNING).
   - Current tool stack showcase tags (Figma, HTML5, CSS3, JavaScript, Git/GitHub, AI-Assisted Tools).
2. **Ship Log Page (`shiplog.html`)**: Built dynamic development journal page featuring:
   - Dynamic rendering of chronological build entries from `js/data/shiplog.js` using `renderShipLogEntries()`.
   - Clean tags, mono timestamps, and category badges per entry.
3. **Contact Page (`contact.html`)**: Built dedicated contact options page featuring:
   - Direct Email card (`liasutosin@gmail.com`).
   - GitHub profile card (`github.com/Tosin-ships-it`).
   - Behance portfolio card (`be.net/tl332`).
4. **Design System & Component Refinement (`css/main.css`)**: Added reusable utility classes (`.info-card`, `.shiplog-card`, `.contact-card`, `.text-center`) eliminating redundant inline styles.
5. **Global Footer Alignment**: Updated footer socials across all pages (`index.html`, `work.html`, `case-study.html`, `about.html`, `shiplog.html`, `contact.html`) to include GitHub link alongside Email and Behance.

---

## 2026-09-03: Section Colour System & Visual Hierarchy

### Key Implementation Milestones
1. **Section Colour Sequencing**: Updated `css/tokens.css` with a dedicated Section Colour System using a subtle brand lavender sequence:
   - Hero: `--bg-section-hero` (`#FAF9FF`)
   - About / Value: `--bg-section-value` (`#F4F3FF`)
   - Selected Work: `--bg-section-work` (`#FFFFFF`)
   - Process / Thinking: `--bg-section-process` (`#F6F5FB`)
   - Building: `--bg-section-building` (`#F3F0FF`)
   - Contact: `--bg-section-contact` (`#EEF2FF`)
2. **Accent Refinements**: Configured Studio Indigo (`#4F46E5`) as primary brand accent with hover states (`#4338CA`), soft purple badge fills (`#EDE9FE`), and hairline lavender borders (`#E8E5F5`, `#D5D0EA`).
3. **Style Integration**: Applied section classes across `index.html` and `about.html`, ensuring visual rhythm without distracting background contrasts.

---

## 2026-09-03: Hero Portrait Integration & Project Visuals

### Key Implementation Milestones
1. **Hero Portrait**: Added portrait image to the homepage hero section with custom CSS framing (`.hero-portrait-wrapper`, `.hero-portrait-frame`, `.hero-portrait-img`), creating a two-column responsive hero layout.
2. **Project Visual Covers**: Added visual assets under `assets/images/projects/` for SpendLog, The Force, Ecochic, and the Portfolio project, replacing visual placeholders with real project assets.

---

## 2026-09-18: Project Catalog Expansion & Contact Form Integration

### Key Implementation Milestones
1. **Project Catalog Additions**: Added SchoolPass (`schoolpass`, UI/UX / Product Design, Featured) and Whisk (`whisk`, UI/UX / Product Design) to `js/data/projects.js`, along with cover image assets in `assets/images/projects/`.
2. **Portrait Image Update**: Replaced temporary hero image with official photo `assets/images/tosin-liasu.jpeg`.
3. **Formspree Contact Integration**: Integrated Formspree endpoint (`https://formspree.io/f/xaennlrw`) into contact forms.
4. **Client-Side Form Handler**: Added `initContactForms()` in `js/main.js` using asynchronous `fetch()` submissions, submit button state management (disabling during transit), and accessible live feedback messages (`.form-status-success`, `.form-status-error`).
5. **Footer LinkedIn Addition**: Added LinkedIn profile link to footers across all six site pages.

---

## 2026-09-29: Homepage About Section & Secondary Page CTA Streamlining

### Key Implementation Milestones
1. **Homepage About Section**: Integrated a dedicated two-column About section into `index.html` (`#about`):
   - Left column ("About Me"): Personal background detailing work in customer-facing roles at a concierge service and an automobile sales company, moving from Canva to UI/UX, and learning frontend and AI workflows.
   - Right column ("How I Think"): Four structured cards highlighting core principles (Understand First, Keep It Clear, Design to Build, Keep Exploring).
2. **Secondary Page CTA Streamlining**: Replaced duplicate full contact forms on secondary pages (`work.html`, `case-study.html`, `about.html`, `shiplog.html`) with a concise closing CTA section linking to `contact.html`.

---

## 2026-10-06: Navigation Unification, Anchor Routing & Section Architecture

### Key Implementation Milestones
1. **Unified Header Anchor Navigation**: Updated navigation links across all pages (`index.html`, `work.html`, `case-study.html`, `about.html`, `shiplog.html`, `contact.html`) to point directly to homepage anchor sections (`index.html#work`, `index.html#about`, `index.html#building`, `index.html#contact`).
2. **Smooth Scrolling & Hash Management**: Enhanced `js/main.js` so that clicking anchor links while on the homepage triggers smooth scrolling, updates browser history hash, and highlights the active link without full reloads.
3. **Mobile Menu Drawer Improvements**: Updated mobile navigation in `js/main.js` to automatically close the drawer whenever a link is tapped or when a click occurs outside the menu.
4. **Scroll-Spy Navigation Highlighting**: Added an `IntersectionObserver` in `js/main.js` that tracks sections on the homepage (`about`, `work`, `building`, `contact`) and updates `.active` classes on navigation links in real time as the user scrolls.
5. **Ship Log Connection**: Added a "View All Ship Logs" button to the Currently Building section on `index.html`, connecting the homepage preview directly to `shiplog.html`.
6. **Homepage Contact Redesign**: Rebuilt the homepage Contact section into a two-column split layout featuring direct contact cards (Email, GitHub, Behance) on the left and the interactive Formspree form on the right.
7. **Footer Alignment & Repository Push**: Synchronized footer links across all pages with LinkedIn, GitHub, and Behance, verified git status, and pushed changes to the remote repository (`origin/master`).
