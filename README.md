# ReviewRadar 2.0

> **Turn real Play Store & App Store reviews into product clarity.**
>
> A full-stack **MERN SaaS** platform (**MongoDB Atlas, Express 4, React 19, Node.js**) for scraping real user reviews from Google Play Store and Apple App Store URLs, automatically registering app metadata, preventing duplicate reviews & alerts, raising critical/quick-fix alerts automatically, triaging support replies, and exporting sprint reports—with **zero `localStorage`** and **zero pre-seeded mock data**.

---

## Table of Contents

1. [What Is ReviewRadar 2.0?](#what-is-reviewradar-20)
2. [Key Highlights & Capabilities](#key-highlights--capabilities)
3. [Quick Start Guide (For Beginners & Developers)](#quick-start-guide-for-beginners--developers)
4. [First-Visit Registration & Global Workspace Shell](#first-visit-registration--global-workspace-shell)
5. [Page-by-Page & Tab-by-Tab User Guide](#page-by-page--tab-by-tab-user-guide)
   - [1. Public SaaS Landing Page (`/`)](#1-public-saas-landing-page-)
   - [2. Dashboard Overview (`/dashboard`)](#2-dashboard-overview-dashboard)
   - [3. Alerts & Threshold Rules (`/alerts`)](#3-alerts--threshold-rules-alerts)
   - [4. App Portfolio & Auto-Metadata Registration (`/apps`)](#4-app-portfolio--auto-metadata-registration-apps)
   - [5. Live Review Scraper & CSV/JSON Import (`/collection`)](#5-live-review-scraper--csvjson-import-collection)
   - [6. Review Explorer & Support Triage (`/reviews`)](#6-review-explorer--support-triage-reviews)
   - [7. Complaint Analysis & Feature Roadmap (`/analysis`)](#7-complaint-analysis--feature-roadmap-analysis)
   - [8. Executive Reports & Sprint Briefs (`/reports`)](#8-executive-reports--sprint-briefs-reports)
   - [9. Workspace Settings (`/settings`)](#9-workspace-settings-settings)
6. [How It Works Under the Hood (Developer & API Guide)](#how-it-works-under-the-hood-developer--api-guide)
7. [Project Directory Structure (MERN Monorepo)](#project-directory-structure-mern-monorepo)
8. [Technology Stack & Documentation PDF](#technology-stack--documentation-pdf)

---

## What Is ReviewRadar 2.0?

Mobile app teams receive continuous streams of feedback across the **Google Play Store** and **Apple App Store**, but aggregate star ratings rarely explain *why* users are churning or *which* specific app function or version needs fixing right away.

**ReviewRadar 2.0** solves this by turning real scraped app store reviews into structured product intelligence:
- **Start Clean (No Mock Seed Data):** Your MongoDB database starts empty—ready for real apps and real user reviews with zero `localStorage` dependency.
- **URL-Only App Registration:** Select **Google Play** or **Apple App Store** and paste the app listing URL—**App Name**, **Current Version**, and **Category** are fetched automatically from the store.
- **Scrape Real Store Reviews:** Collect live customer reviews using flexible collection modes (*Target Maximum Count*, *Reviews From Last N Days*, or *All Retrievable Reviews*), backed by unique MongoDB deduplication (`dedupKey`).
- **Auto-Alert on Critical Issues & Broken App Functions:** Right after collecting reviews, the backend analyzes the feedback and raises non-duplicate alerts for critical health drops or specific app modules that need urgent fixing.
- **Triage & Respond:** Filter across 10 facets, track workflow statuses (`New → Triaged → In Progress → Resolved`), attach internal QA notes/tags, draft tailored support replies in one click, and export CSV/JSON/Markdown/PDF deliverables.

---

## Key Highlights & Capabilities

| Capability | Description |
| :--- | :--- |
| **Pure Full-Stack MERN + MongoDB Atlas** | 100% database-backed state across 7 Mongoose collections (`users`, `appmodels`, `reviews`, `collectionjobs`, `alertrules`, `featurerequests`, `settings`) with zero browser `localStorage`. |
| **First-Visit Auth Gate (`HTTP-Only` Cookie)** | Prompts new visitors once for **Name**, **Email**, and **Password** when launching the dashboard; subsequent visits authenticate automatically via cookie without re-registering. |
| **Auto-Metadata Store Lookup** | Simply pick **Google Play** or **Apple App Store** and paste the app URL—`Name`, `Current Version`, and `Category` populate automatically (`POST /api/apps/lookup`). |
| **Live Play Store & App Store Scraper** | Fetches actual customer reviews via `google-play-scraper` (Google Play) and Apple iTunes RSS / App Store page fallback (Apple App Store). |
| **Strict Duplicate Prevention** | Deterministic `dedupKey` unique indexes on both `Review` and `AlertRule` ensure repeat scrapes never insert duplicate reviews or duplicate alerts. |
| **Auto-Detected Critical & Function Alerts** | Automatically creates non-duplicate `critical_surge` and `function_hotspot` alerts with **Action Needed** quick-fix guidance right after scraping or importing. |
| **System / Light / Dark Mode** | Tri-state theme preference (`System Default`, `Light`, `Dark`) persisted directly in MongoDB `Settings`. |
| **Global Command Palette (`Ctrl+K` / `Cmd+K`)** | Instant keyboard jump across all 8 workspace pages, quick actions, tracked apps, and live review headlines. |
| **Multi-Format Executive Exports** | Download RFC 4180 CSVs, raw JSON, one-click Markdown sprint briefs, or print-ready PDF reports. |

---

## Quick Start Guide (For Beginners & Developers)

### 1. Prerequisites
Make sure you have installed:
- **Node.js**: `v18.0.0` or newer (`v20+` recommended) — [Download Node.js](https://nodejs.org/)
- **npm**: `v9.0.0` or newer (bundled with Node.js)
- **Git**: For cloning the repository — [Download Git](https://git-scm.com/)
- **MongoDB**: A running **MongoDB Atlas** cluster URI (recommended) or local MongoDB instance.

### 2. Clone the Repository
```bash
git clone https://github.com/xp-Coding/ReviewRadar2.0.git
cd ReviewRadar2.0
```

### 3. Install Dependencies (Root, Backend & Frontend)
```bash
npm run install:all
```

### 4. Configure Environment Variables
Copy the example environment files in both folders:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Open `backend/.env` and set your MongoDB URI and frontend origin:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_or_local_connection_string
CLIENT_URL=http://localhost:5173
```
*(Note: Keep `backend/.env` private and never commit real database credentials to version control.)*

### 5. Run Backend & Frontend
Start the Express + MongoDB backend in Terminal 1:
```bash
npm run dev:backend
```
Start the React + Vite frontend in Terminal 2:
```bash
npm run dev:frontend
```
Open `http://localhost:5173` in your browser, click **Launch Dashboard**, complete the one-time registration form (`Name`, `Email`, `Password`), and start tracking apps!

### 6. Root Workspace Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run install:all` | Installs dependencies inside both `frontend/` and `backend/`. |
| `npm run dev:backend` | Starts the Express REST API (`http://localhost:5000/api`) with `node --watch`. |
| `npm run start:backend` | Runs the production backend server (`node src/server.js`). |
| `npm run dev:frontend` | Starts the Vite React dev server (`http://localhost:5173`) proxying `/api` to `:5000`. |
| `npm run build` | Builds the optimized production bundle into `frontend/dist/`. |
| `npm run lint` | Runs `oxlint` static checks across `frontend/src/`. |

---

## First-Visit Registration & Global Workspace Shell

### One-Time Onboarding Gate (`frontend/src/components/auth/AuthModal.jsx`)
- **First Visit:** When entering `/dashboard` (or any workspace route) without an active session cookie, a clean modal asks for **Full Name**, **Email**, and **Password** (`POST /api/auth/register`).
- **Returning Visits:** The server sets an `HTTP-only` session cookie (`reviewradar_uid`), so subsequent visits verify `GET /api/auth/me` automatically and load directly into your workspace.
- **Sign Out & Switch Account:** Available from the Top Navigation Profile Menu (`POST /api/auth/logout`).

### Persistent SaaS Layout (`frontend/src/components/layout/AppLayout.jsx`)
- **Left Sidebar (`Sidebar.jsx`):**
  - **Brand Logo (`ReviewRadar PRO`):** Returns to the Landing Page (`/`).
  - **Overview:** `Dashboard` (`/dashboard`) and `Alerts & Rules` (`/alerts`, showing a live unacknowledged alert badge count).
  - **Intelligence:** `App Portfolio` (`/apps`), `Collection Hub` (`/collection`), `Review Explorer` (`/reviews`), `Complaint Analysis` (`/analysis`), and `Reports & Exports` (`/reports`).
  - **Workspace:** `Settings` (`/settings`), plus a collapsible desktop rail toggle (`256px` ↔ `72px`) and mobile slide-over drawer.
- **Top Navigation Bar (`TopNav.jsx`):**
  - Dynamic breadcrumb title, **`⌘K` Command Search**, **`+ Collect Reviews`** shortcut, **Theme Toggle** (Sun/Moon), **Triggered Alerts Bell Popover**, and **Profile Menu** (*Workspace Settings*, *Landing Page*, *Clear Workspace Data*, *Sign Out*).
- **Command Palette (`CommandPalette.jsx`):**
  - Press `Ctrl+K` (Windows/Linux) or `Cmd+K` (macOS) anywhere inside the workspace to jump to any page, toggle theme, open negative reviews, or jump straight to a tracked app or matching review headline.

---

## Page-by-Page & Tab-by-Tab User Guide

### 1. Public SaaS Landing Page (`/`)
**File:** `frontend/src/pages/LandingPage.jsx`
- **Navbar:** Links to `#features`, `#how-it-works` (*Workflow*), `/reviews` (*Explorer*), `/analysis` (*Clusters*), theme toggle, and **`Launch Dashboard`**.
- **Hero & Preview Card:** Highlights live Google Play & Apple App Store review scraping, primary CTAs (**`Scrape Store Reviews`** → `/collection`, **`Launch Dashboard`** → `/dashboard`), a metrics strip (`2 Stores`, `8 Domains`, `0 Dups`, `CSV / MD`), a 6-card Bento capability grid, a 4-step workflow breakdown, and a full footer linking every workspace route.

---

### 2. Dashboard Overview (`/dashboard`)
**File:** `frontend/src/pages/DashboardPage.jsx`
- **Scope Filters:** Filter all KPIs and charts by **Application** (`All Applications` or a specific app) and **Time Window** (`Last 10 days`, `Last 30 days`, `Last 90 days`, `All time`), plus **`Reset`**.
- **Critical Alert Banner:** Appears automatically when any threshold rule or auto-detected critical alert triggers without acknowledgement, linking to `/alerts`.
- **4 KPI Cards:** `Total Reviews`, `Average Rating`, `Negative Reviews`, and `Detected Issues` (with resolved count).
- **4 Recharts Visualizations (`DashboardCharts.jsx`):**
  1. **Sentiment Distribution** (Donut chart + Positive/Neutral/Negative summary cards)
  2. **Review Volume Timeline** (Total Reviews vs Negative Volume area chart)
  3. **Star Rating Breakdown** (`1★–5★` vertical bar chart)
  4. **Complaint Categories** (Top 5 friction domains bar chart)
- **Recent Incoming Reviews & Top Issue Clusters:** Click any incoming review to open a **Quick Triage Modal**, or click any issue cluster card to open matching filtered reviews in `/reviews`.

---

### 3. Alerts & Threshold Rules (`/alerts`)
**File:** `frontend/src/pages/AlertsPage.jsx` · **Backend Engine:** `backend/src/services/alertGeneratorService.js`
- **Automatic Alert Generation After Collection:**
  - Whenever live reviews are scraped (`/api/collections/scrape`) or imported (`/api/collections`, `/api/reviews/bulk`), ReviewRadar analyzes the app's feedback automatically and raises two types of alerts without duplicates:
    1. **Critical Health Spike (`critical_surge`):** Raised when critical thresholds trip (e.g., `>= 3` 1-star reviews, `>= 35%` negative sentiment, or average rating `<= 3.0★`).
    2. **Quick-Fix App Function Hotspots (`function_hotspot`):** Groups urgent complaints by app module (*App Stability & Crashes*, *Login / Auth & Account Access*, *Payments & Billing*, *Speed, Lag & Battery*, *Cloud Sync & Offline*, *Core UI Navigation*, *Ad Frequency*) and highlights **what function needs quick fixing**, displaying an `Auto-Detected` badge, an **`Action Needed`** recommendation box, and an example review quote.
- **No Duplicate Alerts Guarantee:** Uses deterministic sparse unique `dedupKey` indexes (`auto::critical::<appId>`, `auto::func::<appId>::<category>`, and `manual::<appId>::<metric>::<threshold>`). Repeated scrapes update existing alert counts in place cleanly, and duplicate manual rules return `409 Conflict`.
- **Custom Rules (`New Alert Rule` Modal):** Create rules on `Crash Reports Count (≥)`, `Billing Complaints Count (≥)`, `Negative Sentiment % (≥)`, or `Average Rating Drops (≤)`, scoped to one app or all apps.
- **Controls:** `Acknowledge` / `Unacknowledge`, `Inspect Reviews`, `Pause` / `Enable`, and `Delete`.

---

### 4. App Portfolio & Auto-Metadata Registration (`/apps`)
**File:** `frontend/src/pages/AppsPage.jsx`
- **Toolbar & 3 View Modes:** Search by name/category/store, filter by Store, sort by rating/reviews/name, and switch between **Grid**, **Table**, and **Compare** (select 2–4 apps to benchmark sentiment side-by-side).
- **Zero-Effort `Register Application` Modal:**
  - Users **only choose the Store (`Google Play` or `Apple App Store`) and paste the Store Listing URL**.
  - A live preview panel calls `POST /api/apps/lookup` to automatically fetch **App Name**, **Current Version**, and **Category** right from the store. Even if you click **Register App** immediately, `POST /api/apps` fetches the metadata automatically before saving to MongoDB, while blocking duplicate URLs (`409 Conflict`).
- **`Edit Application` Modal & App Analytics (`/apps?appId=<id>`):** Edit metadata manually anytime, or click **`Open Analytics`** to inspect app-scoped KPIs, sentiment donut, and **Release Version Health** per app build.

---

### 5. Live Review Scraper & CSV/JSON Import (`/collection`)
**File:** `frontend/src/pages/CollectionPage.jsx` · **Scraper Service:** `backend/src/services/scraperService.js`
- **Tab 1 — `Store Scraper` (Live Store Ingestion):**
  - **Target Registered App:** Pick any tracked Google Play or Apple App Store app.
  - **Collection Mode:**
    1. `Target Maximum Count` — Scrape up to a target review cap.
    2. `Reviews From Last N Days` — Scrape recent reviews within the last `N` days (custom day input).
    3. `All Retrievable Reviews` — Collect all accessible reviews up to store pagination limits.
  - **Target Review Count:** Quick presets **`100 reviews`**, **`250 reviews`**, **`500 reviews`**, **`1,000 reviews`**, or **`Custom`**.
  - **Rating Scope:** `All Star Ratings`, `Negative Only (1★–2★)`, `Neutral (3★)`, or `Positive (4★–5★)`.
  - **Live Scraper Monitor & History:** Shows live progress, scanned count, newly inserted count, skipped duplicates, automatically generated alert count, and a persistent MongoDB Scraper History table.
- **Tab 2 — `CSV / JSON Import`:**
  - Upload `.csv`, `.json`, or `.txt` files (or paste raw text), verify the **Live Auto-Classification Preview** (`Sentiment` + `Topic`), and click **`Import & Auto-Classify`** to deduplicate into MongoDB and trigger auto-alert evaluation.

---

### 6. Review Explorer & Support Triage (`/reviews`)
**File:** `frontend/src/pages/ReviewsPage.jsx`
- **10-Facet Filter Matrix:** Search text/author/tags, App, Store, Sort Order (`Newest`, `Oldest`, `Highest Rating`, `Lowest Rating`), Sentiment, Star Rating (`1–5`), Complaint Topic (`8` categories), Triage Status (`New`, `Triaged`, `In Progress`, `Resolved`), App Version, and Time Window.
- **Bulk Selection Bar:** Select multiple rows to mark **`Triaged`**, **`In Progress`**, **`Resolved`**, or **`Export Selected`** as CSV.
- **Triage & Reply Modal:** Switch status, attach `#tags`, save internal QA notes, and click **`Generate Draft`** (`generateReplyDraft()`) for a context-aware support response ready to copy.
- **`Log Review` Modal:** Manually add beta/support feedback with auto-classification and duplicate checking.

---

### 7. Complaint Analysis & Feature Roadmap (`/analysis`)
**File:** `frontend/src/pages/AnalysisPage.jsx`
- Surfaces the primary friction driver banner, dynamic recurring complaint clusters derived from live reviews, an **8-Domain Friction Breakdown**, a **Version Regressions** matrix per build, a clickable **Keyword Frequency** chart, and an interactive MongoDB-backed **Feature Request Roadmap** (upvote `+1`, cycle status `Under Review → Planned → In Progress → Shipped`, submit new feature requests).

---

### 8. Executive Reports & Sprint Briefs (`/reports`)
**File:** `frontend/src/pages/ReportsPage.jsx`
- Scoped by Application and Time Window with 5 export options: **Reviews CSV** (RFC 4180 escaped), **Summary CSV**, **JSON**, **Copy MD Brief** (formatted Markdown for Jira/Linear/Notion), and **Print PDF** via print CSS.

---

### 9. Workspace Settings (`/settings`)
**File:** `frontend/src/pages/SettingsPage.jsx`
- Update Display Name, Email, Initials, Tri-State Appearance (`System Default`, `Light`, `Dark`), default Dashboard scope, and Explorer page size—all persisted in MongoDB—plus **`Reset Workspace Data`** (`POST /api/workspace/reset`) to clear tracked collections cleanly.

---

## How It Works Under the Hood (Developer & API Guide)

### MongoDB Deduplication & Auto-Classification
- **Review Classification (`backend/src/utils/classifier.js` & `frontend/src/utils/classifier.js`):** Classifies text into 8 domains (`crashes`, `billing`, `auth`, `sync`, `performance`, `ads`, `feature_request`, `ui`) and resolves sentiment (`positive`, `neutral`, `negative`).
- **Duplicate Protection:**
  - `Review.dedupKey` (`appId::normalizedTitle::normalizedContent`) guarantees no duplicate reviews enter MongoDB across scrapes or imports.
  - `AlertRule.dedupKey` guarantees critical alerts and module quick-fix alerts update in place rather than duplicating rows.

### REST API Endpoints (`/api`)
| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | API health and MongoDB connection state |
| `/api/auth` | `GET /me`, `POST /register`, `/login`, `/logout` | First-visit registration, returning login, HTTP-only cookie session |
| `/api/workspace` | `GET /`, `POST /reset` | Bootstrap workspace data from MongoDB or reset workspace collections |
| `/api/apps` | `GET`, `POST /lookup`, `POST /`, `PATCH /:id`, `DELETE /:id` | Auto-fetch Play Store / App Store metadata from URL & portfolio CRUD |
| `/api/reviews` | `GET`, `POST`, `POST /bulk`, `PATCH /bulk`, `PATCH /:id` | Deduplicated review CRUD, bulk triage, auto-alerts on bulk import |
| `/api/collections` | `GET /`, `POST /`, `POST /scrape` | Live store scraping, CSV/JSON job logging, and automatic alert triggers |
| `/api/alerts` | `GET`, `POST`, `PATCH /:id`, `DELETE /:id` | Non-duplicate manual rules & auto-detected alerts CRUD |
| `/api/features` | `GET`, `POST`, `PATCH /:id` | Roadmap feature requests, upvotes, and status transitions |
| `/api/settings` | `GET`, `PUT` | Profile details, tri-state theme, and default workspace filters |

---

## Project Directory Structure (MERN Monorepo)

```text
ReviewRadar/
├── package.json                                               # Root monorepo scripts (install:all, dev:backend, dev:frontend, lint, build)
├── README.md                                                  # Complete product & developer guide
├── ReviewRadar_2.0_Project_Documentation_and_Improvements.pdf # Updated 8-page technical dossier & roadmap PDF
│
├── backend/                                                   # Node.js + Express + MongoDB (Mongoose) API
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js                                          # Connects MongoDB Atlas & starts Express server
│       ├── app.js                                             # Express app, CORS (credentials: true), JSON & error handlers
│       ├── config/db.js                                       # Mongoose connection + DNS SRV config
│       ├── middleware/errorHandler.js                         # 404 & global JSON error handler
│       ├── models/                                            # AlertRule, AppModel, CollectionJob, FeatureRequest, Review, Settings, User
│       ├── controllers/                                       # auth, workspace, app, review, collection, alert, feature, settings
│       ├── services/
│       │   ├── scraperService.js                              # Store URL metadata lookup & Play Store / App Store live scrapers
│       │   └── alertGeneratorService.js                       # Post-collection critical & function-hotspot auto-alert engine
│       ├── routes/                                            # Modular routers mounted under /api
│       └── utils/classifier.js                                # Server-side review category & sentiment classifier
│
└── frontend/                                                  # React 19 + Vite 8 + Tailwind CSS 3 Frontend
    ├── index.html                                             # HTML entry, fonts, & FOUC prevention
    ├── package.json
    ├── vite.config.js                                         # Vite dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── main.jsx & index.css                               # Root mount, design tokens, dialog & print styles
        ├── api/                                               # client.js (credentials: 'include') & workspaceApi.js
        ├── app/                                               # App.jsx & router.jsx (9 routes)
        ├── hooks/                                             # useTheme.jsx & useWorkspace.jsx (100% MongoDB state)
        ├── utils/                                             # analytics.js, classifier.js, csv.js, dates.js, filters.js
        ├── components/                                        # auth/ (AuthModal), common/, dashboard/, layout/
        └── pages/                                             # Landing, Dashboard, Alerts, Apps, Collection, Reviews, Analysis, Reports, Settings
```

---

## Technology Stack & Documentation PDF

- **Frontend:** [React 19](https://react.dev/), [Vite 8](https://vitejs.dev/), [React Router v7](https://reactrouter.com/), [Tailwind CSS v3](https://tailwindcss.com/), [Recharts](https://recharts.org/), [Lucide React](https://lucide.dev/)
- **Backend & Scraping:** [Node.js](https://nodejs.org/), [Express 4](https://expressjs.com/), [Mongoose 8](https://mongoosejs.com/), [MongoDB Atlas](https://www.mongodb.com/), [`google-play-scraper`](https://www.npmjs.com/package/google-play-scraper), Apple iTunes Lookup & Customer Reviews RSS/Web Extractor
- **Quality & Export:** Oxlint, native `<dialog>` API, RFC 4180 CSV / Markdown / JSON exporters
- **Technical Dossier PDF:** See [ReviewRadar_2.0_Project_Documentation_and_Improvements.pdf](./ReviewRadar_2.0_Project_Documentation_and_Improvements.pdf) for full architecture diagrams, schema breakdowns, and Tiers 1–3 improvement recommendations (including **Intelligent Select / AI Classification** upgrades).
