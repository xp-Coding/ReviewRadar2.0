# ReviewRadar 2.0

> **Turn app store reviews into product clarity.**
>
> A modern SaaS customer feedback & product intelligence platform built for mobile product teams, QA engineers, support leads, and founders—running **100% client-side** in the browser with zero backend required.

---

## Table of Contents

1. [What Is ReviewRadar 2.0?](#what-is-reviewradar-20)
2. [Key Highlights & Capabilities](#key-highlights--capabilities)
3. [Quick Start Guide (For Beginners & Developers)](#quick-start-guide-for-beginners--developers)
4. [Global Navigation & Workspace Shell](#global-navigation--workspace-shell)
5. [Page-by-Page & Tab-by-Tab User Guide](#page-by-page--tab-by-tab-user-guide)
   - [1. Landing Page (`/`)](#1-landing-page-)
   - [2. Dashboard Overview (`/dashboard`)](#2-dashboard-overview-dashboard)
   - [3. Alerts & Threshold Rules (`/alerts`)](#3-alerts--threshold-rules-alerts)
   - [4. App Portfolio & Benchmarking (`/apps`)](#4-app-portfolio--benchmarking-apps)
   - [5. Review Collection & CSV/JSON Import (`/collection`)](#5-review-collection--csvjson-import-collection)
   - [6. Review Explorer & Support Triage (`/reviews`)](#6-review-explorer--support-triage-reviews)
   - [7. Complaint Analysis & Feature Roadmap (`/analysis`)](#7-complaint-analysis--feature-roadmap-analysis)
   - [8. Executive Reports & Sprint Briefs (`/reports`)](#8-executive-reports--sprint-briefs-reports)
   - [9. Workspace Settings (`/settings`)](#9-workspace-settings-settings)
6. [How It Works Under the Hood (Developer Guide)](#how-it-works-under-the-hood-developer-guide)
7. [Project Directory Structure](#project-directory-structure)
8. [Technology Stack](#technology-stack)
9. [Demo Mode & Data Transparency](#demo-mode--data-transparency)

---

## What Is ReviewRadar 2.0?

Mobile app teams receive hundreds of reviews across the **Google Play Store** and **Apple App Store**, but raw star ratings rarely explain *why* users are churning or *which* release introduced a crash.

**ReviewRadar 2.0** solves this by turning raw user reviews into structured product intelligence:
- **Monitor** review velocity, star distributions, and sentiment health across multiple apps and versions.
- **Detect** recurring complaint clusters (crashes, billing disputes, login loops, battery drain, sync drops) automatically using on-device keyword classification.
- **Triage** feedback in an interactive inbox with workflow statuses, internal QA notes, custom tags, bulk actions, and one-click support reply drafts.
- **Import & Simulate** new reviews directly in the browser—either via the simulated ingestion pipeline or by uploading your own `.csv` / `.json` review exports.
- **Alert & Prioritize** using live watchlist threshold rules and an interactive feature-request roadmap board.
- **Export** clean CSVs, JSON datasets, Markdown sprint briefs, and print-ready PDF executive dossiers.

Everything persists locally in your browser's `localStorage`, pre-loaded with **110 realistic sample reviews** across **3 mobile apps** (`FitPulse`, `CashFlow`, and `ZenTask`), so any client, stakeholder, or beginner developer can test every feature immediately after starting the app.

---

## Key Highlights & Capabilities

| Capability | Description |
| :--- | :--- |
| **Modern SaaS Interface** | Crisp slate-and-indigo design system with `Inter`, `Plus Jakarta Sans`, and `JetBrains Mono` (`tabular-nums`), subtle shadows, and translucent sticky headers. |
| **System / Light / Dark Mode** | Tri-state theme preference (`System Default`, `Light`, `Dark`) with zero-flash initial load and automatic OS theme sync. |
| **Global Command Palette (`Ctrl+K` / `Cmd+K`)** | Instant keyboard navigation across pages, tracked apps, matching reviews, and quick actions. |
| **Live Watchlist Alert Engine** | Custom threshold rules evaluated in real time against your active review dataset. |
| **CSV & JSON Review Importer** | Upload or paste custom reviews with live auto-classification preview before importing. |
| **Support Triage & Reply Drafter** | Track review resolution (`New` → `Triaged` → `In Progress` → `Resolved`) and generate tailored customer replies. |
| **App Benchmarking & Version Health** | Compare apps side by side and spot which app build (`v4.2.0`, `v3.5.2`, etc.) triggered regressions. |
| **Multi-Format Exports** | RFC 4180 CSVs, raw JSON, one-click Markdown sprint briefs, and print-optimized PDF reports. |

---

## Quick Start Guide (For Beginners & Developers)

### 1. Prerequisites
Make sure you have the following installed on your machine:
- **Node.js**: `v18.0.0` or newer (`v20+` recommended) — [Download Node.js](https://nodejs.org/)
- **npm**: `v9.0.0` or newer (bundled automatically with Node.js)
- **Git**: For cloning the repository — [Download Git](https://git-scm.com/)

### 2. Clone the Repository
```bash
git clone https://github.com/xp-Coding/ReviewRadar2.0.git
cd ReviewRadar2.0
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Development Server
```bash
npm run dev
```
Open the URL printed in your terminal (typically `http://localhost:5173`) in any modern browser.

### 5. Useful NPM Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the Vite hot-reloading development server. |
| `npm run build` | Builds the optimized production bundle into `dist/`. |
| `npm run preview` | Serves the production `dist/` build locally for final testing. |
| `npm run lint` | Runs `oxlint` across `src/` to check code quality and React hook rules. |

---

## Global Navigation & Workspace Shell

Once you enter the application workspace (any route other than `/`), you interact with a persistent SaaS shell defined in `src/components/layout/AppLayout.jsx`:

### Left Sidebar (`src/components/layout/Sidebar.jsx`)
- **Brand Logo (`ReviewRadar PRO`)**: Clicking the brand header returns you to the public Landing Page (`/`).
- **Overview Group**:
  - **Dashboard** (`/dashboard`) — Main KPI overview, charts, recent reviews, and tracked apps.
  - **Alerts & Rules** (`/alerts`) — Threshold watchlist rules with a live red badge showing how many unacknowledged alerts are currently triggered.
- **Intelligence Group**:
  - **App Portfolio** (`/apps`) — Manage, edit, add, remove, and compare tracked apps.
  - **Collection & Import** (`/collection`) — Run simulated crawls or upload custom CSV/JSON review files.
  - **Review Explorer** (`/reviews`) — Search, filter, bulk-triage, tag, and draft replies for individual reviews.
  - **Complaint Analysis** (`/analysis`) — Inspect recurring bug clusters, category breakdowns, keyword trends, version regressions, and the feature roadmap.
  - **Reports & Exports** (`/reports`) — Export CSV, JSON, Markdown briefs, or print PDF reports.
- **Workspace Group**:
  - **Settings** (`/settings`) — Configure profile identity, appearance mode, analytical defaults, and reset local demo data.
- **Local Dataset Quota Card**: Displays the current review count in `localStorage` (e.g., `110 / 500`) and total tracked apps.
- **Collapse Sidebar Button**: Toggles the sidebar between full width (`256px`) and icon-only rail mode (`72px`) on desktop, or opens as a slide-over drawer on mobile viewports.

### Top Navigation Bar (`src/components/layout/TopNav.jsx`)
- **Page Breadcrumb & Title**: Dynamically displays the active workspace route title.
- **Command Search Trigger (`Search or jump to... ⌘K`)**: Opens the global Command Palette (`Ctrl+K` on Windows/Linux, `Cmd+K` on macOS) to jump to any page, app, action, or search reviews inline.
- **`+ Ingest Reviews` Button**: Quick shortcut straight to `/collection`.
- **Theme Toggle Button (Sun/Moon)**: Switches between Light and Dark modes (automatically reverting to System mode when matching your OS preference).
- **Notifications Bell**: Displays active triggered watchlist alerts from `/alerts` with one-click navigation to inspect them.
- **Profile Menu**: Shows your configured name, email, and initials, with quick links to **Workspace Settings**, **Product Landing Page**, and **Reset Demo Data** (opens a confirmation modal before clearing `localStorage`).

---

## Page-by-Page & Tab-by-Tab User Guide

### 1. Landing Page (`/`)
**File:** `src/pages/LandingPage.jsx`

The public product showcase introduces ReviewRadar 2.0 to clients and first-time visitors:
- **Sticky Navbar**: Quick anchor links (`Features`, `Workflow`), direct workspace links (`Explorer`, `Clusters`), theme toggle, and **`Open Workspace`** CTA.
- **Hero Section**: Headline, value proposition, dual CTAs (**`Launch Dashboard`** → `/dashboard`, **`Import or Simulate Data`** → `/collection`), and an interactive **Live Workspace Preview Card** showing FitPulse `4.2 / 5` satisfaction, sentiment split bar, a live cluster alert (`CSV Export Crash`), and an **`Inspect Clusters`** link (`/analysis`).
- **Metrics Strip**: Highlights `110+` seeded reviews, `8` complaint categories, `100%` on-device intelligence, and `CSV / MD` sprint exports.
- **Platform Capabilities Bento Grid (`#features`)**: 6 feature cards linking directly into the workspace.
- **4-Step Workflow (`#how-it-works`) & CTA Banner**: Walks users through *Connect Applications → Ingest or Import Reviews → Triage & Draft Replies → Ship Roadmap Fixes*, followed by a footer linking to every route in the app.

---

### 2. Dashboard Overview (`/dashboard`)
**File:** `src/pages/DashboardPage.jsx`

Your real-time executive command center:
- **Header Filters**:
  - **Application Selector**: Scope the entire dashboard to `All Applications` or a single app.
  - **Time Window Selector**: Filter by `Last 10 days`, `Last 30 days`, `Last 90 days`, or `All time`. Relative windows anchor to the latest review date in your dataset so time-slice previews always return accurate data.
  - **`Reset` Button**: Restores filters to `All Applications` and `Last 90 days`.
- **Active Watchlist Alert Banner**: Appears automatically whenever any enabled alert rule is triggered and unacknowledged, with an **`Inspect Alerts`** button linking to `/alerts`.
- **4 KPI Metric Cards**:
  1. **Total Reviews**: Filtered review count and positive sentiment percentage badge.
  2. **Average Rating**: Mean score out of `5.0` and count of 5-star reviews.
  3. **Negative Reviews**: Count and percentage of negative reviews.
  4. **Detected Issues**: Count of negative/crash/billing issues plus how many have been marked `Resolved`.
- **4 Interactive Recharts Visualizations** (`src/components/dashboard/DashboardCharts.jsx`):
  1. **Sentiment Distribution** (Donut chart + Positive/Neutral/Negative summary cards).
  2. **Review Volume Timeline** (Dual area chart comparing Total Reviews vs Negative spikes by date).
  3. **Star Rating Breakdown** (1★–5★ vertical bar chart).
  4. **Complaint Categories** (Horizontal bar chart of top 5 friction topics).
- **Recent Incoming Reviews**: Shows the 4 newest reviews in scope. Clicking any review opens a **Quick Triage Modal** where you can change its status (`New`, `Triaged`, `In Progress`, `Resolved`), copy the review text, or jump directly to it in `/reviews`.
- **Top Issue Clusters**: Displays high-friction recurring bug cards; clicking any card navigates to `/reviews?category=<topic>`.
- **Tracked Applications Grid**: Shows each app's icon, store badge, mini sentiment ratio bar, average rating, review count, and **`View App Analytics`** button (`/apps?appId=...`).

---

### 3. Alerts & Threshold Rules (`/alerts`)
**File:** `src/pages/AlertsPage.jsx`

An automated watchlist engine that evaluates rules live against your current `localStorage` review dataset:
- **Summary KPIs**: `Configured Rules`, `Triggered Alerts`, `Unacknowledged`, and `Healthy Monitors`.
- **`New Alert Rule` Button**: Opens a modal form where you configure:
  - **Rule Name** (e.g., *"Play Store 1-Star Surge Guard"*)
  - **Target Scope** (`All Applications` or a specific app)
  - **Severity** (`Critical`, `High`, `Medium`, `Low`)
  - **Condition Metric**:
    - `Crash Reports Count (≥)`
    - `Billing Complaints Count (≥)`
    - `Negative Sentiment % (≥)`
    - `Average Rating Drops (≤)`
  - **Threshold Value** & **Notification Channel**
- **Evaluated Watchlist Monitors List**:
  - Displays live status badges (`Triggered`, `Healthy`, `Paused`, `Acknowledged`) and exact current values vs thresholds.
  - **`Acknowledge` / `Unacknowledge`**: Clears or restores the unread alert indicator in the TopNav and Sidebar.
  - **`Inspect Reviews`**: Jumps straight to the matching app or negative reviews in `/reviews`.
  - **`Pause` / `Enable`** & **Delete (`Trash` icon)**: Temporarily mute or permanently remove a rule.

---

### 4. App Portfolio & Benchmarking (`/apps`)
**File:** `src/pages/AppsPage.jsx`

Manage tracked mobile applications, benchmark competitors/products, and inspect per-app telemetry:
- **Toolbar Controls**:
  - **Search Input**: Filter by app name, category, or store.
  - **Store Filter**: `All Stores`, `Google Play`, or `Apple App Store`.
  - **Sort Selector**: `Highest Rating`, `Lowest Rating`, `Most Reviews`, or `Name (A-Z)`.
  - **3 View Modes (Tabs)**:
    1. **Grid View**: Rich app cards with edit (`Pencil`), delete (`Trash`), **`Open Analytics`**, and quick **`Reviews`** icon buttons.
    2. **Table View**: Clean semantic table listing Store, Category, Avg Rating, Review Count, Version, and Actions.
    3. **Compare View**: Toggle any tracked apps via pill chips to render a grouped bar chart comparing **Positive % / Neutral % / Negative %** side by side alongside rating and flagged-issue summaries.
- **`Add Application` / `Edit Application` Modal**:
  - Validates store URLs (`play.google.com` for Google Play, `apps.apple.com` for Apple App Store) and rejects duplicate URLs.
  - Supports updating name, store, category, and current version.
- **App Analytics Drilldown (`/apps?appId=<id>`)**:
  - Opens when clicking **`Open Analytics`** on any app.
  - Displays app-scoped KPIs, an **App Sentiment Breakdown** donut chart, a **Release Version Health** panel (showing review count, negative %, crash count, and avg rating per app version), and the latest reviews for that app.

---

### 5. Review Collection & CSV/JSON Import (`/collection`)
**File:** `src/pages/CollectionPage.jsx`

Populate and expand your workspace dataset using two dedicated tabs:

#### Tab 1: `Simulate Pipeline`
- **Pipeline Configuration Form**:
  - Select **Target Application**, **Batch Size** (`+10`, `+25`, or `+50` new reviews), **Historical Window**, and **Sentiment / Rating Focus** (`Balanced Mix`, `Critical Only`, `Neutral`, `Satisfied`).
- **Live Job Monitor**:
  - Shows a multi-stage progress bar (`0% → 100%`), live counters (`Processed`, `Added to DB`, `Deduplicated`), and a **`Cancel Run`** button.
  - Upon completion, newly generated and classified reviews (`generateSimulatedReviews`) are **appended to `localStorage`** and immediately appear across Dashboard, Explorer, Analysis, Alerts, and Reports.
- **Ingestion History Table**: Logs every completed, cancelled, or imported batch with Job ID, source, count, status, and timestamp.

#### Tab 2: `CSV / JSON Import`
- **Upload or Paste**: Click **`Upload File`** to load a `.csv`, `.json`, or `.txt` file from disk, or paste CSV/JSON directly into the editor (pre-filled with a working CSV sample).
- **Live Auto-Classification Preview**: As you edit or upload data, the right-hand panel previews the first 4 rows with automatically detected **Sentiment** (`positive`, `neutral`, `negative`) and **Topic** (`crashes`, `billing`, `sync`, `auth`, `performance`, `ads`, `feature_request`, `ui`).
- **`Import & Auto-Classify`**: Parses every row, classifies it on device, assigns it to your chosen app, saves it to `localStorage`, and logs an entry in Ingestion History.

---

### 6. Review Explorer & Support Triage (`/reviews`)
**File:** `src/pages/ReviewsPage.jsx`

The central workspace for searching, filtering, triaging, and responding to customer feedback:
- **Multi-Facet Filter Matrix**:
  - Full-text search (title, body, author, app, version, `#tags`)
  - Application, Store, Sort Order (`Newest`, `Oldest`, `Highest Rating`, `Lowest Rating`)
  - Sentiment, Star Rating (`1–5`), Complaint Topic (`8` categories), Triage Status (`New`, `Triaged`, `In Progress`, `Resolved`), App Version, and Time Window.
- **`Log Review` Modal**: Manually record feedback from beta testers or support tickets; sentiment and topic are auto-classified on save.
- **Bulk Selection & Action Bar**:
  - Use row checkboxes or the header Select-All checkbox to select multiple reviews.
  - Bulk-update selected reviews to **`Mark Triaged`**, **`Mark In Progress`**, **`Mark Resolved`**, or **`Export Selected`** as a CSV file.
- **Triage & Reply Modal** (opens when clicking any row or **`Triage`**):
  - Inspect star rating, sentiment, topic, store badge, and full review text.
  - Switch **Triage Status** (`New`, `Triaged`, `In Progress`, `Resolved`).
  - Add custom **`#tags`** (press Enter to attach).
  - **Support Reply Draft**: Click **`Generate Draft`** to auto-draft a context-aware response tailored to the user's name, app, version, rating, and complaint category. Edit freely, click **`Save Notes`**, or click **`Copy Reply Draft`** to copy to your clipboard.
  - **Internal Engineering / QA Note**: Save Jira/Linear ticket references or release notes directly on the review record.
- **Pagination Bar**: Switch between `5`, `10`, `20`, or `50` rows per page and navigate pages cleanly.

---

### 7. Complaint Analysis & Feature Roadmap (`/analysis`)
**File:** `src/pages/AnalysisPage.jsx`

Turn scattered complaints into prioritized engineering work:
- **Application Scope Filter**: View aggregated intelligence across all apps or isolate a single app.
- **Primary Friction Driver Banner**: Dynamically highlights the highest-volume complaint category and links directly to matching reviews in `/reviews`.
- **4 Summary KPIs**: `Negative Reviews`, `Active Domains`, `Top Friction Area`, and `Feature Requests`.
- **Recurring Complaint Clusters Grid**: Curated bug clusters (e.g., *CSV Export Crash*, *Biometric FaceID Loop*, *Double Billed on Plan Upgrade*) with severity badges, weekly trends, customer quotes, and **`Inspect`** links.
- **Complaint Category Breakdown Table**: All 8 friction domains sorted by volume, showing matching count, negative %, severity, and Explorer link.
- **Version Regressions Panel**: Progress-bar breakdown of negative review percentage and crash counts per app build.
- **Keyword Frequency Chart & Clickable Chips**: Horizontal bar chart of top extracted keywords plus clickable `#keyword` tags that search `/reviews` for that term.
- **Interactive Feature Request Roadmap**:
  - Upvote any customer feature request (`ThumbsUp` counter, persisted in `localStorage`).
  - Click any status pill to cycle its roadmap stage (`Under Review` → `Planned` → `In Progress` → `Shipped`).
  - Click **`+ Add Request`** to add a new feature opportunity with a supporting customer quote.

---

### 8. Executive Reports & Sprint Briefs (`/reports`)
**File:** `src/pages/ReportsPage.jsx`

Compile and share executive summaries with stakeholders:
- **Scope Filters**: Filter by **Application** and **Time Window** (`Last 10 days`, `Last 30 days`, `Last 90 days`, `All time`).
- **5 Export Actions**:
  1. **`Reviews CSV`**: Downloads RFC 4180 escaped rows of all reviews in scope (including triage status).
  2. **`Summary CSV`**: Downloads an executive KPI summary table.
  3. **`JSON`**: Downloads the filtered review dataset as formatted JSON.
  4. **`Copy MD Brief`**: Copies a structured Markdown sprint brief (metrics, top friction categories, and priority clusters) ready to paste into Notion, Linear, GitHub, or Jira.
  5. **`Print PDF`**: Triggers `window.print()` using a clean print stylesheet that hides navigation chrome and formats cards for PDF export.

---

### 9. Workspace Settings (`/settings`)
**File:** `src/pages/SettingsPage.jsx`

Configure local user preferences and manage demo state:
- **Profile Identity**: Edit `Display Name`, `Email Address`, and `Avatar Initials` (reflected in TopNav).
- **Appearance (Tri-State Switcher)**: Choose between **System Default** (follows OS preference live), **Light**, or **Dark**.
- **Analytical Defaults**: Set default Dashboard time window, default application scope, and default Review Explorer page size.
- **Reset Workspace Data**: Danger-zone card with confirmation modal to wipe modified `localStorage` keys and restore the original 3 apps, 110 seeded reviews, default alert rules, and roadmap items.

---

## How It Works Under the Hood (Developer Guide)

### Data Persistence (`src/utils/storage.js`)
All application state is stored in browser `localStorage` under versioned keys:
- `reviewradar_apps_v1` — Tracked applications (`INITIAL_APPS` fallback)
- `reviewradar_reviews_v1` — Review dataset including triage statuses, tags, notes, and reply drafts (`INITIAL_REVIEWS` fallback)
- `reviewradar_collections_v1` — Ingestion & CSV import run history
- `reviewradar_alerts_v1` — Watchlist threshold rules and acknowledgement flags
- `reviewradar_features_v1` — Feature requests, upvote counts, and roadmap statuses
- `reviewradar_settings_v1` — Profile identity and default filters
- `reviewradar_theme_v1` — Theme override (`'light'` or `'dark'`; removed when set to `'system'`)

### On-Device NLP Classification & Reply Drafting (`src/utils/classifier.js`)
- `classifyReviewText(text, rating)`: Matches review headlines and body text against weighted keyword dictionaries for 8 complaint categories (`crashes`, `billing`, `auth`, `sync`, `performance`, `ads`, `feature_request`, `ui`) and resolves sentiment from star rating + sentiment cues.
- `generateSimulatedReviews({ app, count, ratingFilter })`: Produces realistic, classified review objects dated relative to the current day.
- `generateReplyDraft(review, appName)`: Generates an editable customer support response tailored to the review's sentiment, category, rating, and app version.

### Relative Date Anchoring (`src/utils/dates.js` & `src/utils/filters.js`)
- `filterReviews` anchors relative presets (`10d`, `30d`, `90d`) to `getLatestReviewDate(reviews)` so built-in demo datasets and newly ingested reviews always render meaningful time-window slices regardless of the user's system calendar year.

---

## Project Directory Structure

```text
ReviewRadar/
├── index.html                          # HTML shell, Google Fonts, color-scheme meta & FOUC script
├── package.json                        # Dependencies (React 19, Vite 8, Recharts, Lucide) & scripts
├── postcss.config.js                   # PostCSS configuration
├── tailwind.config.js                  # Tailwind v3 theme tokens (brand colors, fonts, shadows)
├── vite.config.js                      # Vite bundler config
└── src/
    ├── main.jsx                        # React 19 root mount
    ├── index.css                       # Global SaaS styles, dialog:modal rules, & print stylesheet
    ├── app/
    │   ├── App.jsx                     # Root provider wrapper (ThemeProvider + RouterProvider)
    │   └── router.jsx                  # Route definitions (/, /dashboard, /alerts, /apps, etc.)
    ├── hooks/
    │   └── useTheme.jsx                # Tri-state System / Light / Dark theme provider & sync
    ├── data/
    │   ├── apps.js                     # 3 initial sample apps (FitPulse, CashFlow, ZenTask)
    │   ├── complaints.js               # 8 complaint categories, 6 clusters, 5 features, keywords
    │   └── reviews.js                  # 110 realistic seeded app store review records
    ├── utils/
    │   ├── analytics.js                # KPIs, charts, version health, & live alert rule evaluator
    │   ├── classifier.js               # On-device NLP classifier, simulator, & reply drafter
    │   ├── csv.js                      # RFC 4180 CSV, JSON, & Markdown brief exporters
    │   ├── dates.js                    # Date formatting & dataset-anchored window helpers
    │   ├── filters.js                  # Multi-criteria search, filter, & sort engine
    │   └── storage.js                  # Browser localStorage CRUD & factory reset helpers
    ├── components/
    │   ├── common/
    │   │   ├── Badge.jsx               # Semantic pill badges with optional status dots
    │   │   ├── Button.jsx              # Accessible SaaS button variants & sizes
    │   │   ├── CommandPalette.jsx      # Global Ctrl+K / Cmd+K quick command modal
    │   │   ├── Dialog.jsx              # Native <dialog> modal with light-dismiss & Esc support
    │   │   ├── EmptyState.jsx          # Zero-results fallback state
    │   │   ├── StarRating.jsx          # 1–5 star indicator with numeric score
    │   │   └── Toast.jsx               # Floating status notification banner
    │   ├── dashboard/
    │   │   ├── DashboardCharts.jsx     # 4 Recharts visualizations (Pie, Area, Bar, Horizontal Bar)
    │   │   └── MetricCard.jsx          # KPI metric card with icon & trend pill
    │   └── layout/
    │       ├── AppLayout.jsx           # Persistent SaaS shell, Cmd+K listener, & reset modal
    │       ├── Sidebar.jsx             # Collapsible navigation sidebar & dataset quota meter
    │       └── TopNav.jsx              # Translucent top bar, alerts popover, & profile menu
    └── pages/
        ├── LandingPage.jsx             # Public SaaS marketing & interactive preview page (/)
        ├── DashboardPage.jsx           # Overview KPIs, charts, & quick triage (/dashboard)
        ├── AlertsPage.jsx              # Watchlist threshold rules & alert triage (/alerts)
        ├── AppsPage.jsx                # App portfolio, compare view, & version health (/apps)
        ├── CollectionPage.jsx          # Simulated ingestion & CSV/JSON importer (/collection)
        ├── ReviewsPage.jsx             # Full triage inbox, bulk actions, & reply drafts (/reviews)
        ├── AnalysisPage.jsx            # Clusters, version regressions, & feature roadmap (/analysis)
        ├── ReportsPage.jsx             # CSV/JSON/Markdown exports & printable dossier (/reports)
        └── SettingsPage.jsx            # Profile, tri-state theme, defaults, & reset (/settings)
```

---

## Technology Stack

- **Frontend Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/)
- **Data Visualization**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Linting**: [Oxlint](https://oxc.rs/)
- **Persistence & Export**: Browser `localStorage`, native `<dialog>` API, RFC 4180 CSV & Blob download engine

---

## Demo Mode & Data Transparency

- **Zero Backend Required**: All analytics, sentiment classification, alert evaluations, and exports run locally in the browser.
- **No External Store Scraping**: Simulated ingestion generates deterministic sample reviews locally; custom data can be imported safely via the **CSV / JSON Import** tab.
- **Instant Reset**: Use **Settings → Reset Demo Data** or the **Profile Menu → Reset Demo Data** action anytime to restore the original factory dataset.
