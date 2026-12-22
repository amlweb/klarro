# Klarro – guide for AI agents

This file describes the project for AI coding agents (Claude Code, Codex, Cursor and similar).
`CLAUDE.md` imports this file, so keep the content here.

## What Klarro is

A job-search helper. A user pastes a job ad (text or a link) and Klarro extracts structured data:
title, company, location, work mode (remote / hybrid / on-site), contract types (e.g. UoP, B2B),
seniority, salary, benefits, required and nice-to-have technical skills, and short descriptions
of the role and of the hiring company (Claude's summary of what the ad says).
Ads are saved per user so they can be listed, filtered and compared.
It is multi-user and starts as a desktop web app. A mobile app comes later.

The owner built it during a personal job search, to organise the ads the owner applied to and to track
the status and progress of each application (a status per ad, and a timeline of its changes).
It is also a **portfolio project shown to recruiters**, so code quality, clear commits and
an accurate `README.md` matter. The README describes only features that already work.

## Stack

| Part | Tech |
|---|---|
| `web/` | React 19, Vite, TypeScript, Material UI (MUI) 9, React Router, `@supabase/supabase-js` |
| `server/` | Node.js 22+, Express, TypeScript (run with `tsx`) |
| Database and auth | Supabase: Postgres with Row Level Security, Auth with email/password and Google |
| AI extraction | Claude API via the official `@anthropic-ai/sdk`, called from `server/` only |
| Mobile (later) | Flutter, using the same Supabase project and server API |

## Folder layout

```
package.json            Root scripts only: `npm run dev` starts all apps (concurrently)
web/                    React app
  src/main.tsx          ThemeProvider + BrowserRouter + AuthProvider + App
  src/App.tsx           Routes: /login, /ads, /ads/new, /ads/:id; RequireAuth and GuestOnly guards
  src/theme.ts          MUI theme: Inter font, indigo palette, component defaults. Style through the theme first.
  src/auth/             AuthProvider and useAuth() (Supabase session)
  src/lib/supabase.ts   Browser Supabase client
  src/lib/types.ts      JobAd type (mirrors the job_ads table)
  src/lib/jobs.ts       Supabase queries for job_ads (listJobAds, getJobAd, deleteJobAd, updateApplicationStatus,
                        updateJobAdDetails).
                        Hooks and components import these; nothing else queries Supabase directly.
  src/lib/api.ts        Calls to our server (extractAd, reanalyzeAd), with the user's token
  src/lib/format.ts     formatDate, formatDateTime, formatDuration, adLabel
  src/lib/salary.ts     SALARY_PERIODS, formatSalary, parseAmount (reads "15 000", "15,000", "37,50")
  src/lib/workMode.ts   WORK_MODES and workModeStyle (labels + chip colours): the one place for work modes
  src/lib/contractTypes.ts  CONTRACT_TYPE_SUGGESTIONS, uniqueItems
  src/lib/applicationStatus.ts  Status order, labels, descriptions and chip colours
  src/lib/applicationStatusIcons.tsx  An icon per status (shared by the chip and the timeline)
  src/lib/url.ts        isHttpUrl: check every stored URL with it before putting it into href
  src/lib/filterAds.ts  Search + status filter (pure functions, no React) and their URL params
  src/lib/listState.ts  Router state between pages: FromListState / listUrlFrom (the list URL passed to
                        Details, for "Back to my ads"), AddedAdState, DeletedAdState (messages on the list)
  src/hooks/            useApplicationStatus: the one way to change a status (shared busy guard)
                        useJobAds / useJobAd: load the list / one ad, and update it after a change
                        useAdListFilters: tab, search and status filter, kept in the URL
                        useListNotice: the message above the list, and focus to the heading
  src/components/       Shared: AppLayout (top bar), Logo, AddAdForm, WorkModeChip,
                        ApplicationStatusChip (click to change the status),
                        DeleteAdDialog and ReanalyzeAdDialog (confirmations, used by the list and the detail view)
    adList/             AdCard, AdCardMenu (⋮ menu: Details, Archive, Analyse again, Delete),
                        AdFiltersBar (search box + status filter), AdListStates (loading and empty states)
    adDetail/           AdDetailHeader, AdSections (descriptions, skills, benefits, original text),
                        SideCard + Fact, ApplicationCard (status + StatusTimeline),
                        OfferCard (facts, EditOfferDialog, ReanalyzeAdButton, DeleteAdButton),
                        BackButton, AdDetailStates (loading, error, not found)
  src/pages/            LoginPage, JobAdsPage (/ads), AddAdPage (/ads/new), AdDetailPage (/ads/:id).
                        A page arranges parts: data and logic go in hooks/ and lib/, pieces of the
                        view in components/<page>/. Aim for files under about 150 lines.
  src/**/*.test.ts      Vitest unit tests, next to the code they test (mostly src/lib/)
  src/test/makeAd.ts    makeAd(): a complete JobAd for tests, with overrides
server/
  src/app.ts            Express app and routes (exported, so tests can call it)
  src/index.ts          Starts the app on PORT
  src/auth.ts           requireUser middleware (checks the Bearer token)
  src/supabase.ts       supabaseForUser(token): acts as the user, so RLS applies
  src/extract/schema.ts     Zod schemas: extraction fields (sent to Claude) and request body
  src/extract/fetchPage.ts  Downloads a URL (SSRF guard, limits) and cleans HTML to text
  src/extract/claude.ts     The Claude call (structured outputs) and the system prompt
  test/                 Vitest tests: schemas, SSRF guard (also on redirects), page download and
                        HTML cleaning (fetch mocked), routes with Claude, login and Supabase mocked
                        (no network, no keys needed)
  tsconfig.test.json    Type-checks src/ and test/ together (`npm run typecheck`)
supabase/migrations/    SQL schema. Every DB change gets a new migration file here.
.github/workflows/ci.yml  CI on every PR to main: web build + lint + tests; server type check (build config,
                        then src + tests) + tests
docs/                   Setup notes, e.g. social-login.md (Google sign-in)
mobile/                 (later) Flutter app
```

## How to run

```bash
cd web    && cp .env.example .env.local && npm install && npm run dev   # http://localhost:5173
cd server && cp .env.example .env       && npm install && npm run dev   # http://localhost:3001/health
```

Or from the root: `npm run install:all` once, then `npm run dev` starts web and server together
(`concurrently`, see the root `package.json`). Add a `dev:<app>` script there for new apps.

Checks before you finish a change:

- `cd web && npm run build` (type check and build), `npm run lint` (oxlint) and `npm test` (Vitest)
- `cd server && npx tsc --noEmit` (build config), `npm run typecheck` (src and tests) and `npm test` (Vitest)
- Or `npm test` in the root folder runs the tests of both apps.

Tests: add or update a test with every change to logic in `web/src/lib/` or to a server route.
Tests never call Claude, Supabase or the network: mock them (see `server/test/reanalyze.test.ts`).

CI (`.github/workflows/ci.yml`) runs the same checks on every pull request. The `main` branch is
protected: changes go in through pull requests, and the `web` and `server` checks must pass.

## Data model

The `public.job_ads` table has one row per ad, owned by `user_id` (defaults to `auth.uid()`).
Arrays: `contract_types`, `benefits`, `tech_requirements`, `nice_to_have`.
`job_description` and `company_description` are Claude's short summaries, from the ad only
(null when the ad says nothing, and for ads added before these columns existed).
`work_mode` is one of `remote | hybrid | onsite | unknown`.
`extraction_status` is one of `pending | done | failed` (did the AI extraction work).
`application_status` is one of `new | applied | in_progress | waiting | rejected | archived`
(where the user is with the application; default `new`). A trigger sets `status_changed_at`
whenever it changes. `archived` ads are shown on the Archived tab, not in the main list.

The `public.application_events` table is the status history: one row per change
(`job_ad_id`, `from_status` (null = ad created), `to_status`, `created_at`). Triggers on `job_ads`
write it (a `security definer` function), on insert and on every status change. Users can only
**read** their own rows: there are no insert/update/delete policies, so the history cannot be
edited from the app. Rows are deleted together with their ad (`on delete cascade`).
When you change the schema, update the migration, `web/src/lib/types.ts` and the extraction schema together.

## Rules

1. **This repository is PUBLIC.** Never commit secrets or private values: no `.env` files,
   API keys, passwords, tokens, personal emails, or real Supabase project URLs or keys.
   `.env.example` files use placeholders only.
2. **The Claude API key stays on the server.** It goes in `server/.env` as `ANTHROPIC_API_KEY`.
   Never import the Anthropic SDK in `web/` and never expose the key with a `VITE_` prefix.
3. **Keep Row Level Security.** Every table has RLS on, with owner-only policies.
   The server talks to Supabase *as the user* (`supabaseForUser`). Do not use the
   service-role (secret) key unless there is a clear, reviewed reason.
4. **The browser only gets public values:** the Supabase URL and the publishable key.
5. **UI:** use MUI components and the theme (`sx`, `theme.ts`) instead of custom CSS.
   Keep it accessible: labels on inputs, and keyboard-friendly controls. Patterns used in the app:
   - Keep pages short: a page arranges parts. Put data loading and state in a hook (`src/hooks/`),
     pure logic in `src/lib/` (no React, easy to test), and page pieces in `src/components/<page>/`.
     Labels and colours for statuses and work modes come from `lib/`, never repeated in components.
   - Ad cards are not clickable as a whole. Actions live in the card's ⋮ menu (Details, Archive, Analyse again, Delete).
   - Destructive actions ask for confirmation in a dialog, with the focus starting on "Cancel".
   - When an element disappears (e.g. a deleted card), move the focus somewhere sensible, such as the page heading.
   - Text on coloured chips needs a contrast of at least 4.5:1. Prefer a light background with dark text.
   - Check stored URLs with `isHttpUrl` (`lib/url.ts`) before putting them into `href`.
6. **TypeScript strict** everywhere. Avoid `any`.
7. **Git:** never commit or push without the owner's approval, and ask again for each commit.
   The owner decides how changes are grouped into commits and branches; do not propose splitting them.
   Clear commit messages.
8. **Branch names** use a type prefix and a short kebab-case description:
   `feat/…`, `fix/…`, `docs/…`, `core/…`, `ci/…`, `refactor/…`, `chore/…`. Never `claude/…`.

## Roadmap

1. ✅ Foundations: web app with login, server, `job_ads` table with RLS
2. ✅ Extraction: `POST /api/ads/extract` takes `{ text }` or `{ url }`, fetches and cleans the page
   for a URL, asks Claude for structured JSON, validates it and saves it to `job_ads`.
   `POST /api/ads/:id/reanalyze` runs it again for a saved ad (from the saved text; the link is
   downloaded again only if there is no text). It replaces the extracted fields, user corrections
   included, keeps the application status, and leaves the ad unchanged if it fails.
   "Analyse again" in the card's ⋮ menu and on the detail view (Offer card) calls it, after a
   confirmation dialog.
3. ✅ Desktop UI
   - ✅ Routing (React Router): `/login`, `/ads`, `/ads/new`, `/ads/:id`
   - ✅ Add-ad form on its own page: link or pasted text, both on one view (no tabs)
   - ✅ Ad list; Active / Archived tabs (`/ads?view=archived`)
   - ✅ Ad detail view (`/ads/:id`): "About the role" and "About the company" sections, key facts,
     skills, benefits, original text, link to the source.
     Right column: an "Application" card (status chip + timeline) and an "Offer" card (salary,
     work mode, contract, location, link to the source, delete). Each fact is shown once.
     The pencil on the Offer card opens one form for all of its facts (the AI can get them wrong).
     Seniority is still extracted, but not shown and not searched.
   - ✅ Archive an ad from the card's ⋮ menu; delete it for good from the ⋮ menu or the detail view,
     after a confirmation dialog
   - ✅ Search and a status filter on the list, done in the browser (`lib/filterAds.ts`):
     - search starts at 3 characters and updates on every key; it looks in company, title, location,
       work mode, contract types and skills, ignoring case and accents ("krakow" finds "Kraków")
     - status filter: any of the chosen statuses, Active tab only
     - kept in the URL: `q` and `status` (repeat the key for several statuses), next to `view`.
       Code that changes the URL must keep the other keys. The search box follows the URL when it
       changes from outside (logo link, Back/Forward).
     - Details links pass the list URL in router state (`FromListState`); "Back to my ads" and the
       redirect after a delete use `listUrlFrom()` to return to the same tab, search and filter.
     - When a status change hides a card (other tab, or the status filter), show a notice and move
       focus to the heading.
     - Work mode, location and tech filters were tried and left out on purpose; add them only if needed.
4. ✅ Application tracking
   - ✅ Application status per ad: New, Applied, In progress, Waiting for response, Rejected, Archived.
     Change it from the chip on the card or on the detail view.
   - ✅ Timeline of status changes on the detail view (`application_events`, written by a DB trigger):
     newest first, with the date, the previous status and the time since the previous change
5. Flutter mobile app; extras such as matching ads to the user's skills

