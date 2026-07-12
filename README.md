<p align="center">
  <img src="public/nodescape-lockup.svg" alt="NodeScape.io" width="480" />
</p>

# NodeScape — Infinite Canvas Workflow Blueprints (NodeScape.io)

NodeScape is a premium, dark-themed, infinite-canvas workspace designed to design visual workplan blueprints, mind maps, documents, and code scripts. Connect tasks dynamically to build automatic chronological workflows—such as triggering your study timer automatically after completing exercise notes.

Everything **auto-saves** to your browser, and you can export/import your entire workspaces catalog for backups or sharing.

## Key Features

- **Multi-Workspace Selector Dashboard**: Manage multiple boards from a single dashboard. New workspaces are auto-named sequentially (`Untitled Workspace`, `Untitled Workspace 1`). 
- **Workspace Switcher Header Button**:
  - **Hover**: Displays a quick dropdown listing all other boards for instant switching.
  - **Single Click**: Activates inline renaming of the workspace.
  - **Double Click**: Instantly duplicates/copies the entire board (cards, connections, drawings, positions) and opens the copy.
- **Chronological Workflow Blueprints**:
  - Link cards together using the **Git Branch Connection Mode** to form a sequence.
  - Toggling the **Done Check** (circle button) on a card dims it and flashes the downstream target card with a glowing pulsing ring.
  - If the downstream card is a **Timer node**, it **automatically starts running**!
  - Completed timers automatically trigger the next node in the chain.
- **Infinite Canvas Shortcuts**:
  - Hold `Spacebar` + **Left Click & Drag** to pan around the infinite canvas (card dragging is automatically paused).
  - Hold `Spacebar` + **Mouse Scroll** to zoom in and out smoothly.
- **Snack Recipe Lookup API**: Click **API Search** in any Doc card to query the **MealDB API** using the title of your card (e.g. "Beef Curry") and fetch recipe guides, categories, and high-quality thumbnails.
- **Nine Modular Widgets**:
  - **Doc** — rich notes, live word count, and meal recipe searches.
  - **Note** — colorful sticky notes.
  - **Table** — grid cell inputs with dynamic rows/columns.
  - **Board** — interactive Kanban workflow board.
  - **Mind Map** — local branching trees/maps.
  - **Slides** — mini slide presentation previewer.
  - **Code** — scratch scripts (JS/PY/CSS) with custom code naming.
  - **Timer** — Pomodoro widget with custom focus/break minutes input.
  - **Calc** — fully functional calculator.
- **Accounts & Cloud Sync (Supabase)**: Real Google OAuth and email/password authentication backed by Supabase, with all workspaces persisted to Postgres per account (localStorage doubles as the offline cache). Without Supabase configured, the app runs in local demo mode: simulated sign-in and browser-only storage.

---

## Tech Stack

React 18 + Vite 5 + Tailwind CSS 3, with optional Supabase (Postgres + Auth) for real accounts and cloud persistence. Without Supabase, data persistence is fully managed locally inside the browser — no setup required.

---

## Cloud accounts & database (Supabase)

NodeScape uses [Supabase](https://supabase.com) — hosted Postgres with built-in auth — as its primary database. Setup takes about five minutes:

1. **Create a project** at [database.new](https://database.new) (free tier is fine).
2. **Create the table**: in the dashboard open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `workspaces` table with row-level security so each user can only touch their own rows.
3. **Get your keys**: in **Settings → API**, copy the *Project URL* and *anon public* key. Then in the repo root:

   ```bash
   cp .env.example .env.local   # then paste your two values in
   ```

4. **Enable Google sign-in** (optional — email/password works without this):
   - In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** (type: Web application). Add your Supabase callback `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback` under *Authorized redirect URIs*.
   - In Supabase, open **Authentication → Providers → Google**, toggle it on, and paste the Google client ID and secret.
   - In **Authentication → URL Configuration**, set the *Site URL* to `http://localhost:5173` (add your production URL later).
5. **Restart the dev server** so Vite picks up the new env vars.

The login screen automatically switches from "local demo mode" to real authentication when the env vars are present. On an account's first sign-in, any workspaces already in the browser are migrated up to Postgres. Edits sync automatically (debounced), so no save button is needed.

---

## Getting Started

Run the development server locally:

```bash
pnpm install
pnpm dev        # Launches server with hot reloading
# or
pnpm build && pnpm preview   # Generates production bundle
```

---

## Personalization

- **Branding**: The NodeScape logo lives in `public/` — `nodescape-icon.svg` (app icon), `nodescape-favicon.svg` (bold small-size variant, used as the favicon), and `nodescape-lockup.svg` (icon + wordmark). The in-app mark is rendered by `src/components/Logo.jsx`, which picks the variant that fits the display size.
- **Theme Accents**: Accent colors are runtime CSS variables controlled by the **Palette** selector inside the Nav bar, persisting your choice dynamically. Default themes are defined inside `tailwind.config.js`.
