# Tosin Liasu: Personal Portfolio & Ship Log Project

> **Professional Identity**: UI/UX Designer expanding into frontend development and AI-assisted workflows.
> 
> **Progression Model**: DESIGN -> PRODUCT THINKING -> BUILDING -> LEARNING

---

## 1. Project Overview

This website serves as both a professional design portfolio and an active Ship Log. It presents Tosin Liasu's UI/UX case studies and built products (such as SpendLog) in a clean, web-native format without relying on external presentation embeds or third-party CMS platforms.

---

## 2. Technology Stack

- **HTML5**: Semantic markup (`<header>`, `<main>`, `<nav>`, `<section>`, `<article>`, `<footer>`).
- **CSS3**: Vanilla CSS using custom properties (`css/tokens.css`), Section Colour System, Flexbox, CSS Grid, and fluid typography via `clamp()`. No CSS frameworks or preprocessors are used.
- **Typography**: Google Fonts (`Outfit` for display headings, `Inter` for body copy, and `JetBrains Mono` for metadata and technical tags).
- **Vanilla JavaScript (ES Modules)**: Modular JavaScript files (`js/data/projects.js`, `js/data/shiplog.js`, `js/renderers.js`, `js/main.js`) running directly in the browser with zero build tools or client-side libraries.
- **Contact Service**: Formspree endpoint integration (`https://formspree.io/f/xaennlrw`) with asynchronous submission handling via `fetch()`.
- **Deployment Target**: Static site hosting on Vercel, GitHub Pages, or Netlify.

---

## 3. Project Directory Structure

```text
Tosin Liasu/
├── index.html              # Homepage (Hero, About, Selected Work, Currently Building, Working Approach, Contact)
├── work.html               # Work Directory with interactive category filters
├── case-study.html         # Dynamic Web-Native Case Study Reader (?id=)
├── about.html              # Dedicated About & Background page
├── shiplog.html            # Dedicated Development Journal & Build Logs
├── contact.html            # Dedicated Contact page with Formspree form and direct links
├── css/
│   ├── tokens.css          # Design system variables (colors, typography, spacing, shadows)
│   └── main.css            # Master stylesheet (reset, base, typography, components, layouts, responsive rules)
├── js/
│   ├── main.js             # Global navigation anchor handling, mobile drawer toggle, scroll-spy, form handling
│   ├── renderers.js        # DOM rendering templates (renderProjectCard, renderCaseStudy, renderShipLogEntries)
│   └── data/
│       ├── projects.js     # Single source of truth for project metadata and case studies
│       └── shiplog.js      # Single source of truth for Ship Log journal entries
├── assets/
│   └── images/
│       ├── tosin-liasu.jpeg # Hero portrait
│       └── projects/       # Project visual assets
│           ├── ecochic/
│           ├── portfolio/
│           ├── schoolpass/
│           ├── spendlog/
│           ├── the-force/
│           └── whisk/
├── README.md               # Project architecture and maintenance documentation
└── JOURNAL.md              # Chronological development journal tracking project milestones
```

---

## 4. Current Pages & Homepage Sections

### Site Pages
- **`index.html`**: Primary portfolio landing page housing the hero introduction, personal story, selected projects, active builds, working approach, and contact form.
- **`work.html`**: Complete project archive featuring real-time client-side category filters (`All Projects`, `Built Products`, `Product Design`, `Visual Design`).
- **`case-study.html`**: Dynamic case study viewer reading the URL parameter (`?id=project-id`) and rendering structured project breakdowns from `projects.js`.
- **`about.html`**: Standalone page detailing career background, the four-pillar progression model, and active tooling.
- **`shiplog.html`**: Dedicated build journal rendering chronological development logs from `shiplog.js`.
- **`contact.html`**: Dedicated contact page with a full Formspree form and direct action cards for email, GitHub, and Behance.

### Homepage Sections (in display order)
1. **Hero Section (`.section-hero`)**: Role badge, headline, introductory summary, visual progression pill (`DESIGN -> PRODUCT THINKING -> BUILDING -> LEARNING`), action buttons (`#work`, `#contact`), and hero portrait frame (`assets/images/tosin-liasu.jpeg`).
2. **About Section (`.section-about`, `#about`)**: Two-column layout presenting personal background narrative on the left ("About Me") and four core principles on the right ("How I Think": Understand First, Keep It Clear, Design to Build, Keep Exploring).
3. **Selected Work Section (`.section-work`, `#work`)**: Dynamic grid rendering featured projects from `projects.js`, followed by a button linking to `work.html`.
4. **Currently Building Section (`.section-building`, `#building`)**: Highlights active builds (SpendLog and Personal Portfolio Website) and includes a "View All Ship Logs" button linking to `shiplog.html`.
5. **Working Approach Section (`.section-process`)**: Three-pillar layout explaining philosophy across Discovery (Design & UX Strategy), Product Thinking (System & Interaction Flow), and Building (AI-Assisted Development).
6. **Contact Section (`.section-contact`, `#contact`)**: Two-column layout featuring direct contact cards (Email, GitHub, Behance) alongside an embedded Formspree contact form.
7. **Footer (`.site-footer`)**: Brand summary, LinkedIn profile, GitHub profile, Behance profile, and copyright notice.

---

## 5. Navigation System

- **Unified Anchor Links**: Navigation items across all pages link to homepage anchor sections (`index.html#work`, `index.html#about`, `index.html#building`, `index.html#contact`).
- **In-Page Smooth Scrolling**: When clicked on the homepage, section links smoothly scroll to the target element and update the browser hash without page reloads.
- **Cross-Page Routing**: When clicked from secondary pages, links route directly to the appropriate section on `index.html`.
- **Mobile Menu Drawer**: Includes an accessible toggle button (`aria-expanded`) that opens a mobile slide-out menu. The drawer automatically closes when an item is selected or when a user clicks outside the menu.
- **Scroll-Spy Active Highlighting**: An `IntersectionObserver` in `js/main.js` tracks section visibility on the homepage and dynamically updates the active navigation state as the user scrolls.

---

## 6. Project Data Structure & Catalog

Project information is managed inside `js/data/projects.js` as the single source of truth. The current project catalog contains:

1. **SchoolPass** (`id: "schoolpass"`): School-parent platform concept (UI/UX / Product Design, Featured).
2. **SpendLog** (`id: "spendlog"`): Expense tracking web application (Built Product, Featured).
3. **The Force** (`id: "the-force"`): Digital workspace layout case study (UI/UX / Product Design, Featured).
4. **Whisk** (`id: "whisk"`): Recipe discovery and meal planning interface (UI/UX / Product Design).
5. **Ecochic** (`id: "ecochic"`): Editorial e-commerce visual design exploration (UI/UX / Visual Design).

### Adding a New Project:
Add an entry to the `projects` array in `js/data/projects.js` using this schema:

```javascript
{
  id: "your-project-id",
  title: "Project Title",
  category: "UI/UX / Product Design", // "Built Product" | "UI/UX / Product Design" | "UI/UX / Visual Design"
  featured: true,                     // true to display on Homepage Selected Work
  order: 6,                           // Sort order number
  tagline: "Short summary of the project.",
  shortDescription: "Description for project cards.",
  role: "UI/UX Designer",
  year: "2026",
  tools: ["Figma", "Wireframing", "UI Design"],
  coverImage: "assets/images/projects/your-project-id/cover.jpg",
  coverAlt: "Description of cover image for accessibility",
  tags: ["UI/UX Design", "Product Design"],
  links: {
    caseStudy: "case-study.html?id=your-project-id",
    liveDemo: "", // Optional: Live URL
    github: "",   // Optional: GitHub repository
    behance: ""   // Optional: Behance case study link
  },
  caseStudy: {
    overview: "Project background and context.",
    problem: "The core challenge addressed.",
    myRole: "Specific responsibilities and scope.",
    keyDecisions: [
      {
        title: "Decision Name",
        description: "Reasoning and impact.",
        image: "assets/images/projects/your-project-id/decision-1.jpg",
        imageAlt: "Description of decision visual"
      }
    ],
    implementationNotes: "", // Optional for built products
    outcomes: "Summary of outcomes.",
    lessons: "Key lessons learned."
  }
}
```

---

## 7. Design System & Visual Approach

- **Section Colour System**: The layout uses sequenced background tones defined in `css/tokens.css` to create clear visual separation between sections:
  - Hero: `--bg-section-hero` (`#FAF9FF`)
  - About: `--bg-section-value` (`#F4F3FF`)
  - Work: `--bg-section-work` (`#FFFFFF`)
  - Process: `--bg-section-process` (`#F6F5FB`)
  - Building: `--bg-section-building` (`#F3F0FF`)
  - Contact: `--bg-section-contact` (`#EEF2FF`)
- **Brand Accents**: Studio Indigo (`#4F46E5`) for primary interactions, hover states (`#4338CA`), and subtle badge backgrounds (`#EEF2FF`, `#EDE9FE`).
- **Typography**: Fluid scale with `clamp()` spanning display titles down to small metadata tags, paired with an 8pt spacing grid.
- **Card Surfaces**: Pure white cards (`#FFFFFF`) framed with subtle borders (`#E8E5F5`) and soft shadows for depth.

---

## 8. Contact Implementation

- **Formspree Integration**: Contact forms on `index.html` and `contact.html` post directly to Formspree endpoint `https://formspree.io/f/xaennlrw`.
- **Client-Side Form Handling**: Managed via `initContactForms()` in `js/main.js`. Submissions use `fetch()` to handle requests asynchronously, disable the submit button during sending, reset fields on success, and display live accessible status messages (`.form-status-success` or `.form-status-error`).
- **Direct Communication**: Each page provides direct links for:
  - Email: `mailto:liasutosin@gmail.com`
  - GitHub: `https://github.com/Tosin-ships-it`
  - Behance: `https://be.net/tl332`
  - LinkedIn: `https://www.linkedin.com/in/tosin-liasu-b92425113` (in footers)

---

## 9. Development Approach & AI Assistance

- **Browser-Native Build**: Built without frameworks, compilers, or bundlers. All code is standard HTML, CSS, and modern JavaScript.
- **Separation of Concerns**: Visual styles remain in CSS, data remains in structured objects under `js/data/`, and rendering logic remains in clean DOM utility functions in `js/renderers.js`.
- **AI-Assisted Workflow**: Development incorporates AI tools (such as Antigravity and VS Code) for iterative coding, prompt and context engineering, and pair programming, while maintaining direct design direction and code comprehension.

---

## 10. Running Locally

Because the project relies on native ES Modules, it must be served through an HTTP server rather than opened directly via `file://`:

1. Open the project directory in your editor or terminal.
2. Run a lightweight static server:
   ```bash
   npx serve .
   ```
   Or use the VS Code Live Server extension.
3. Open `http://localhost:3000` (or the provided port) in your browser.

---

## 11. Content Integrity

All project descriptions, case studies, and code implementations represent verified, truthful details of Tosin Liasu's design process and frontend progression.
