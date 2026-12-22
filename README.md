# Klarro

[![CI](https://github.com/amlweb/klarro/actions/workflows/ci.yml/badge.svg)](https://github.com/amlweb/klarro/actions/workflows/ci.yml)

**Klarro turns messy job ads into clear, comparable data.**
Paste a link or the text of a job ad, and Klarro uses AI to pull out the key facts: job title, company,
location, work mode (remote / hybrid / on-site), contract type (e.g. UoP, B2B), seniority, salary range,
benefits, required and nice-to-have skills, and a short description of the role and of the company. Every ad is saved to your own account, so you can keep
track of the offers you are looking at.

## Why I built it

I built Klarro during my own job search. I was applying to many offers at once, and I needed one place
to keep the ads I had applied to, see them side by side, and know where each application stands.

Job ads put the same facts in different places, in different words, and often in two languages.
Comparing ten offers means reading ten long pages. Klarro reads each ad once and keeps only the parts
that matter for a decision, in the same format every time. Each ad also has an **application status**
(new, applied, in progress, waiting for response, rejected, archived), so the whole process is
visible at a glance.

It is also my portfolio project: a full-stack app with an AI feature, built with production habits
such as row-level security, input validation, CI and small pull requests.

## How it works

1. The user signs in through **Supabase Auth** (email and password, or Google).
2. On the **Add ad** page, the user pastes a link or the ad text. The web app sends it to the server,
   with the user's login token.
3. For a link, the server downloads the page and turns the HTML into plain text. It also reads the
   `JobPosting` data that many job boards embed in the page.
4. The server sends the text to **Claude** and asks for JSON that matches a fixed schema, including
   a short description of the role and of the company, written only from what the ad says.
   The answer is checked with **Zod** before anything is saved.
5. The ad is saved in **Postgres** as the signed-in user, so database rules decide who can see it.
6. The user goes back to **My job applications** and sees the new ad with its key facts. If the extraction
   failed, the ad is still in the list, marked as failed. If the AI got the salary, work mode,
   contract types or location wrong, the user corrects them by hand on the ad's details
   (one **Edit offer** form).
7. The user tracks each application by clicking its **status** chip: New → Applied → In progress →
   Waiting for response → Rejected, or Archived to hide it from the main list. Every change is
   recorded, and the ad's details show a **timeline** with dates and the time between steps.
8. The user finds ads with the **search box** (results update while typing, from 3 characters, and
   ignore Polish accents; it covers company, job title, location, work mode and skills) and can
   **filter** by application status. The search and filter stay in the address, so coming back from
   an ad's details returns to the same list.
9. From each ad's **⋮** menu, the user opens **Details** (about the role and the company, all extracted
   facts, the timeline, the original text and a link to the source), **archives** the ad, runs
   **Analyse again** (Claude reads the saved text again; the status and timeline stay), or **deletes**
   it for good. Analyse again and Delete are also on the ad's details, and both ask for confirmation first.

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Material UI 9, React Router |
| Backend | Node.js, Express 5, TypeScript |
| Database and auth | Supabase: PostgreSQL with Row Level Security, email/password and Google sign-in |
| AI | Claude API (Anthropic SDK) with structured outputs |
| Validation | Zod, for request bodies and AI output |
| Quality | TypeScript strict mode, oxlint, GitHub Actions CI on every pull request |
| Mobile (planned) | Flutter, using the same backend |

## Engineering highlights

- **Security by default.** Every table has Row Level Security with owner-only rules. The server
  talks to the database *as the user*, not with an admin key.
- **Secrets stay on the server.** The browser gets only public values. The AI API key lives only
  in the server's environment.
- **Safe URL fetching.** Before the server downloads a link, it blocks private and internal
  addresses (protection against SSRF), checks every redirect, and limits time and size.
- **Reliable AI output.** Claude must answer in a fixed JSON schema. A missing fact becomes
  `null` instead of a guess, and the server validates the result before it saves it.
- **History you can trust.** Status changes are recorded by a database trigger into a read-only
  table, so the timeline cannot be edited or faked from the browser.
- **Failures stay visible.** An ad is saved as `pending` first, then marked `done` or `failed`,
  so the user never loses an ad without knowing why. A failed "Analyse again" leaves the ad as it was.
- **No made-up facts.** The prompt allows Claude to use only what the ad says, so a company
  description never mixes in outdated or invented details.
- **Accessible UI.** Every control works with the keyboard, menus and dialogs have ARIA labels,
  focus moves to a sensible place after a delete, and chip colours have a contrast of at least 7:1.
- **Safe links.** Stored URLs are checked before they go into a link, so only `http` and `https`
  addresses can be opened.
- **Tested.** About 75 Vitest tests for the logic and the API (search, salary parsing, the SSRF guard
  including redirects to private addresses, the "Analyse again" route with Claude mocked), run by CI
  on every pull request.
- **Small, focused files.** A page only arranges parts. Loading data and state live in React hooks,
  and pure logic (search, reading salary amounts, formatting) lives in `lib/` without React, so it is
  easy to test. Labels and colours for statuses and work modes are defined once.

## Project structure

| Folder | What it is |
|---|---|
| `web/` | Desktop web app: React + Vite + Material UI + TypeScript |
| `web/src/pages/` | One file per screen; each one only arranges parts |
| `web/src/components/` | Shared pieces, plus `adList/` and `adDetail/` for the parts of each screen |
| `web/src/hooks/` | Data loading and state: the ad list, one ad, filters in the URL, status changes |
| `web/src/lib/` | Pure logic and data access: search, salary, formatting, Supabase queries, server calls |
| `server/` | Node.js API (Express): page fetching and AI extraction |
| `supabase/migrations/` | Database schema and security rules |
| `docs/` | Setup notes, e.g. [Google sign-in](docs/social-login.md) |
| `.github/workflows/` | CI: build, lint, type check and tests on every pull request |
| `mobile/` | Later: Flutter app |

## Run it locally

You need:

- **Node.js 22** or newer
- A **Supabase** project. Run the SQL files from `supabase/migrations/` in its SQL Editor.
  For Google sign-in, also follow [docs/social-login.md](docs/social-login.md).
- A **Claude API key** from the [Claude Console](https://platform.claude.com), for the AI extraction

```bash
# 1. Web app  → http://localhost:5173
cd web
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm install
npm run dev

# 2. Server   → http://localhost:3001/health
cd server
cp .env.example .env         # then fill in Supabase values and ANTHROPIC_API_KEY
npm install
npm run dev
```

### Or start everything with one command

From the root folder (after you create the `.env` files above):

```bash
npm run install:all   # first time only: installs root, web and server
npm run dev           # starts web + server; Ctrl+C stops both
```

Use `npm run dev:web` or `npm run dev:server` to start only one app.

### Run the tests

```bash
npm test              # from the root: Vitest for web and server
```

The tests need no `.env` files and no network: Claude, Supabase and logins are mocked.
They cover search and filters, salary parsing, the SSRF guard (also redirects to private addresses),
page download limits, HTML cleaning, request validation and the "Analyse again" route. CI runs them
on every pull request.

Then open http://localhost:5173, sign in, and click **Add ad**.

| Page | URL |
|---|---|
| Sign in | `/login` |
| My job applications | `/ads` |
| Add an ad | `/ads/new` |
| Ad details | `/ads/:id` |

## Roadmap

1. ✅ Foundations: repo, Supabase project, login, `job_ads` table
2. ✅ Extraction with Claude (`POST /api/ads/extract`); "Analyse again" for a saved ad
   (`POST /api/ads/:id/reanalyze`)
3. ✅ Desktop UI
   - ✅ Add-ad form on its own page (`/ads/new`), link or pasted text
   - ✅ List of ads, with Active and Archived tabs
   - ✅ Ad detail view: about the role and the company, key facts, skills, benefits, original text,
     link to the source;
     correct the salary, work mode, contract types and location by hand
   - ✅ Archive or delete an ad
   - ✅ Search (live, from 3 characters) and a status filter
4. ✅ Application tracking
   - ✅ Application status per ad (New, Applied, In progress, Waiting for response, Rejected, Archived)
   - ✅ Timeline of status changes, with dates
5. Flutter mobile app on the same backend
