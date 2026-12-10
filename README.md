# AI Marketing Agency

**Course assignment: Design & Deploy an Autonomous AI Agency** · Riga Nordic University, Information Technology, 2026
Team: Anandhu Chithrakumari Sudeesan · Sudev Veliyil Jeemon · Afnan Nassar

An AI marketing agency that manages a brand's social media with eight autonomous AI employees from the
[ai-employees](https://github.com/markfulton/ai-employees) repository. One of them, the Project Manager, is tracked in a
Google Sheet ledger and sends us a daily email brief.

## The team

Roles follow the structure our professor set on 10 Dec 2026 (sales → client delivery → strategy → creative & production → analytics).

| # | Team | Agency role | AI employee (folder) | Marketing tasks |
|---|---|---|---|---|
| 1 | Sales | Lead Generator | `employees/sales-employee` | Finds brands that need marketing and adds them as leads (target: 1,000) |
| 2 | Sales | Lead Closer | `employees/gtm-engineer` | Prepares the proposal (view, edit, send), follows up, turns the lead into a client |
| 3 | Client delivery | Project Manager | `employees/chief-of-staff` | The client's contact: answers the client chat, reads all run logs daily; our bridges log runs to the Sheet and email the brief |
| 4 | Client delivery | Client Support | `employees/customer-satisfaction-employee` | Sorts comments, DMs and emails and drafts replies |
| 5 | Strategy | Brand & Content Strategist | `employees/seo-employee` | Researches audiences, competitors and market trends to shape campaign direction and messaging |
| 6 | Creative & Production | Creative Director & Copywriter | `employees/social-media-employee` | Guides the visual and conceptual direction; writes headlines, ad copy, scripts and captions |
| 7 | Creative & Production | Designer & Video Producer | `employees/web-dev-employee` | Creates images, posters, reels, ad layouts, web interfaces and brand materials |
| 8 | Analytics | Performance Analyst | `employees/ad-manager-employee` | Reads ad and engagement metrics; weekly review and change list |

## Plans

| Plan | Price | Each month | AI employees |
|---|---|---|---|
| Plan 1 · Starter | €10 | 5 images or posters + 1 Instagram reel | PM, Creative Director, Designer |
| Plan 2 · Growth | €25 | 10 images or posters + 2 Instagram reels | + Strategist, Client Support |
| Plan 3 · Pro | €49 | 15 images or posters + 3 Instagram reels + text content | + Performance Analyst |

Every client gets the first 2 months free.

## Dashboards

- **Client dashboard** (`dashboard/client.html`): client login, plan with upgrade/checkout, number of marketing tasks done,
  brand kit upload (company details, logo, raw images), direct chat with the Project Manager, posts, calendar and AI activity.
- **Boss dashboard** (`dashboard/agency.html`): all 8 employees and what each is working on, leads pipeline
  (lead information → proposal view/edit/send → sent → waiting from client → client), task assignment, client uploads and chat, plans, run ledger.

GitHub Pages has no server, so login, uploads, chat, leads and tasks are saved in the browser (`localStorage`). Both dashboards share it
in the same browser, which is enough for the demo. The client login is a demo (anyone can read a static page's code); real accounts
and cross-device sync need a backend, for example Firebase or extra tabs in the Apps Script web app. Demo login: `firstcommit` / `FC-2026`.

Every employee folder was created with the official installer (`npx ai-employees hire <employee> --to employees/<employee>`),
which writes **`.installed.json`**: the kit name, version and a fingerprint of every file. That is the proof of installation.

## Architecture

```
8 AI employees ──► runlog.jsonl (one JSON line per run, in each folder)
                        │
                        ▼
        bridges/sheet-sync.mjs        Bridge 1 (Node): reads new runs, POSTs ledger rows
                        │
                        ▼
        bridges/sheet-bridge.gs       Bridge 2 (Apps Script doPost): appends rows, skips duplicates
                        │
                        ▼
        Google Sheet "Ledger"         Timestamp | Agent Name | Task Performed | Output Status
                        │
                        ▼
        sendDailyBrief() at 08:00     Bridge 3 (Apps Script + MailApp): daily email to our inbox
```

The Chief of Staff is read-only by design (it never writes to a Sheet or sends email), so the reporting is done by our three bridges.

## Setup

1. **Machine:** Node 18+ and a logged-in AI agent (we use Claude Code: `claude auth status`).
2. **Employees:** already installed in `employees/`. Open your agent in each folder and say
   *"Install the Social Media Employee from this folder"* (and so on). Point it at our brand.
3. **Schedules:** register each routine from that employee's `SCHEDULE.md` (Claude Desktop → Routines → Local, or cron).
4. **Google Sheet:** create a Sheet → Extensions → Apps Script → paste `bridges/sheet-bridge.gs`.
   Set `SECRET` and `REPORT_EMAIL`, run `setup()`, then Deploy → Web app (Execute as: Me, Access: Anyone). Copy the URL.
5. **Bridge config:** `cp bridges/agency.config.example.json bridges/agency.config.json`, paste the web app URL and the same secret.
   (`agency.config.json` is git-ignored so the secret never reaches GitHub.)
6. **Test:** `node bridges/sheet-sync.mjs --dry-run`, then `node bridges/sheet-sync.mjs`.
7. **Automate:** run `node bridges/sheet-sync.mjs` every hour (Task Scheduler / cron). The brief arrives daily at 08:00.

## Safety

- Every post, email, publish and spend is drafted and **held for our click** until a channel is released in an employee's `RELEASES.md`.
- No employee creates accounts, enters passwords or solves captchas. We log in ourselves.
- Run records refuse secrets, emails and drafts, so the Sheet only receives counts and file paths.
- The Apps Script web app rejects any request without the shared secret.

## Submission links

| Item | Link | Status |
|---|---|---|
| Brand site (First Commit) | [anandhu9988.github.io/AI-Marketing-Agencyy/site/](https://anandhu9988.github.io/AI-Marketing-Agencyy/site/) | Live |
| Agency "Work with us" page | [anandhu9988.github.io/AI-Marketing-Agencyy/agency/](https://anandhu9988.github.io/AI-Marketing-Agencyy/agency/) | Live |
| Client Instagram | [@firstcommit.tips](https://www.instagram.com/firstcommit.tips/) | Live |
| Boss dashboard (our team) | [dashboard/agency.html](https://anandhu9988.github.io/AI-Marketing-Agencyy/dashboard/agency.html) | Live |
| Client dashboard (First Commit) | [dashboard/client.html](https://anandhu9988.github.io/AI-Marketing-Agencyy/dashboard/client.html) | Live |
| Installation proof | `employees/*/.installed.json` (8 receipts) | Done |
| Live Google Sheet ledger | [AI Agency Ledger (view only)](https://docs.google.com/spreadsheets/d/1KvlmwEq3FcHmQTZHlFi7RhCakF6beVFyRcMva4ihFWc/edit?usp=sharing) | Live |
| Daily brief email copies | [`docs/emails/`](docs/emails/) | Collecting |
| Screen recording | _link to be added_ | Pending |
