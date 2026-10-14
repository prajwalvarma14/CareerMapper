# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single Vite + React + TypeScript project that hosts **three independent sub-apps** under one deployment (Vercel). One repo, three HTML entries, one shared build pipeline.

| Entry | Sub-app | Mount point |
|---|---|---|
| `index.html` | Landing + login gate | `/src/main.tsx` → `App.tsx` |
| `app.html` | **Career Compass** — AI career-mapping mind map | `/src/main.tsx` (auth-gated, same entry redirected after login) |
| `companies.html` | **Nexora** — job-market browser | `/src/jobmarket/main.tsx` (separate, auth-gated to Compas's Supabase) |

The `dev`/`build`/`preview` scripts in `package.json` are Vite's defaults — see "Adding a new entry" below if you need to register a new HTML.

## Commands

```bash
npm run dev       # Vite dev server — supports /api/* routes locally via a custom plugin
npm run build     # Production build → dist/ (multi-entry: index, app, companies)
npm run preview   # Serve built dist/
npm run lint      # ESLint over .ts/.tsx
```

There is no test script in `package.json`. The only repo-level test files are `test.js` and `test-supabase.js` at the root — they are ad-hoc node scripts, not wired into a runner. To execute one: `node test.js`.

## Architecture

### Frontend — `src/`

- **`main.tsx`** wraps the Career Compass app in `<AuthProvider><ThemeProvider><App/></ThemeProvider></AuthProvider>`. Theme persists to `localStorage` under `career-compass-theme`.
- **`App.tsx`** is a single large file (~45 KB) that owns nearly all Career-Compass session state — questions, mind-map nodes, profile, path recommendation, history sidebar, saved-notes panel. Most side panels (`QuestionPanel`, `MindMapPanel`, `UserProfilePanel`, `LoginPage`, `SavedNotesPanel`) are children of this one file.
- **`components/`** — career-compass UI panels. `MindMapPanel.tsx` renders an `@xyflow/react` graph of `CareerNode`s; `CareerNodeComponent.tsx` is the custom node renderer.
- **`jobmarket/`** is a fully separate React sub-app (its own `App.tsx`, `main.tsx`, `index.css`, `pages/`, `components/`, `services/dashboardService.ts`, `hooks/`, etc.). It does not share context providers with the main app — it reads Supabase directly.
- **`lib/`** holds the two shared concerns:
  - `supabase.ts` — Career-Compass Supabase client (env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
  - `AuthContext.tsx`, `ThemeContext.tsx` — only used by the main app.
- **`jobmarket/lib/supabase.ts`** and **`jobmarket/utils/supabase.ts`** create a **second**, separate Supabase client (env: `VITE_JOBMARKET_SUPABASE_URL`, `VITE_JOBMARKET_SUPABASE_ANON_KEY`). Both files are near-duplicates — use either.
- **`types/index.ts`** is the canonical type file for the main app (`CareerNode`, `Session`, `SessionNote`, `Question`, etc.). The jobmarket sub-app has its own `types/dashboard.ts` and `types/supabase.ts`.

### Serverless API — `api/`

Vercel-style handlers (one default-exported async function per file). Routes:

| File | Purpose |
|---|---|
| `ai-guidance.js` | Single endpoint with `type` discriminator: `question` / `career_paths` / `expand_node` / `edit_path` / `node_questions`. All Groq calls flow through here. |
| `job-suggestions.js` | Matches a Career-Compass session against the Nexora `job_markets` table via Groq. |
| `recommend-path.js` | Generates a primary career-path recommendation from profile + answers. |
| `user-profile.js` | Builds/updates user profile from answers. |
| `sessions.js` | CRUD over `career_sessions` (GET list/single, POST create, PUT update, DELETE). |
| `_groq.js` | **Shared** — `callGroq()` + `parseJsonResponse()`. Implements automatic key rotation across `GROQ_API_KEY` and `VITE_GROQ_API_KEY` on 401/403/429. |
| `_supabase.js` | **Shared** — server-side Supabase client. Looks for `SUPABASE_SERVICE_ROLE_KEY` first, falls back to `VITE_SUPABASE_ANON_KEY`. |

Local dev: `vite.config.ts` ships a `vercelApiPlugin` that intercepts `/api/*` requests in the dev server and dynamically imports the matching handler. So `npm run dev` is enough — no separate API server needed. **If you add a new `api/*.js` file, no extra config is required; the plugin discovers it by URL path.**

### Data flow

1. User logs in → Career Compass's Supabase Auth (handled in `lib/AuthContext.tsx`).
2. `App.tsx` stores answers/mind-map/profile in local state, debounces (1s timeout) a `PUT` to `career_sessions` via the **direct** Supabase client (not via `/api/sessions`) when state changes.
3. AI features call `POST /api/ai-guidance` with a `type` discriminator; `lib/` Supabase client is not invoked for AI flows.
4. The Nexora sub-app reads/writes its own Supabase project directly (RLS-backed) and additionally calls `/api/job-suggestions` for AI matching.

### Environment

The repo currently has a **checked-in `.env`** with the anon keys for both Supabase projects and one Groq key. `.gitignore` excludes `.env`, so it should *not* be committed in future; if you regenerate keys, remove it from history. Required vars:

```
VITE_SUPABASE_URL=...                    # Career-Compass Supabase
VITE_SUPABASE_ANON_KEY=...
VITE_JOBMARKET_SUPABASE_URL=...          # Nexora Supabase (different project!)
VITE_JOBMARKET_SUPABASE_ANON_KEY=...
GROQ_API_KEY=...                         # any number, comma-free; or use VITE_GROQ_API_KEY too
```

The vite config (`vite.config.ts`) explicitly forwards all of these to `process.env` so the serverless API handlers can read them in `vite dev`. In Vercel production set them via the project's Environment Variables.

### Build details

- Vite 7 + `@tailwindcss/vite` (Tailwind v4). No `tailwind.config.js` — theme tokens are declared via `@theme {}` in `src/index.css` (and a separate `src/jobmarket/index.css`). Custom CSS variables `--color-*` drive both light and `[data-theme="dark"]` themes.
- Path alias `@/*` → `src/*` (see `vite.config.ts` + `tsconfig.app.json`).
- Multi-entry rollup config in `vite.config.ts` — if you add an HTML file, register it in `rollupOptions.input`.
- React 19, React Router 7, React Flow 12 (`@xyflow/react`), Recharts 3, framer-motion 12.

## Conventions worth knowing

- All AI Groq calls go through `callGroq()` in `api/_groq.js`. Don't `fetch` `api.groq.com` directly from client or server code.
- The jobmarket sub-app and the main app share *no* React state, providers, or stylesheets. Reuse Supabase clients cautiously — `src/lib/supabase.ts` is the Career-Compass one, `src/jobmarket/lib/supabase.ts` is Nexora's.
- API route files use **default export** with `(req, res)` signature — the `vercelApiPlugin` in `vite.config.ts` wraps them as if they were Vercel handlers (`res.status`, `res.json` are monkey-patched locally).
- `App.tsx` is intentionally large and centralizes session state. Sub-panels receive props/callbacks; they should not lift state on their own.
