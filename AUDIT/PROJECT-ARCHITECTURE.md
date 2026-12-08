# PROJECT ARCHITECTURE — Riazi 789 Online (Phase 0)
Audit date: 2026-11-26 · Branch: `audit/modernization` · Baseline commit: `baseline`
Scope of this phase: read-only discovery (no behavior changes). Three safe fixes made afterwards are listed in CHANGELOG.md.

## 1. Directory map (68 files, 3.1 MB)
| Path | Role | Size |
|---|---|---|
| `index.html` | Home / grade + chapter picker, SW registration, CACHE_CONTENT trigger | 23 KB |
| `ch/index.html` | **Generic chapter shell** for `ch/?c=<id>` (g7-c3, g8-c2, g8-c3, g9-c1, g9-c2, g9-c3) | 6 KB |
| `shared/engine.js` | Generic chapter engine: lessons, quiz, progress, backup/CSV, hooks into g*.js tools | 43 KB (dense/minified style) |
| `shared/common.js` | Single source for class login, session, result queue, Supabase RPC, footer | 27 KB |
| `shared/g8c1,g8c2,g8c3,g9c1,g9c3.js` | Per-chapter interactive widgets (SVG tools) hooked by `widget:"cls:..."` | 17–75 KB each |
| `shared/style.css` | Design CSS for shell | 9 KB |
| `content/*.json` | Chapter content: `meta, rules, topics[{id,title,desc,widget,html}], questions[{id,t,l,q,a,w[],e,f?,ef?}]` — 908 questions | 52–311 KB |
| `g7-c1/, g7-c2/, g8-c1/` | **Legacy standalone chapter pages** (each embeds its own engine+content, 130–233 KB) | |
| `g8-c2/, g9-c1/, g9-c3/` | Redirect stubs → `ch/index.html?c=…` (keeps old URLs alive) | 3.6 KB |
| `g9-c2/` | Stub + **dead duplicate** (`shared/engine.js`, `style.css`, `content/g9-c2.json`, `index.json`, `chapters.json`) | 100 KB |
| `g8-c2/index.json`, `g9-c3/index.json` | Byte-identical copies of `content/*.json` (dead) | 600 KB |
| `teacher/index.html` | Teacher dashboard (Supabase Auth + PostgREST + RPC) | 21 KB |
| `chapters.json` | Grade/chapter/topic registry (also used by teacher dashboard) | 6 KB |
| `sw.js`, `manifest.webmanifest`, `offline.html` | PWA | |
| `_headers`, `wrangler.jsonc`, `.assetsignore` | Cloudflare Workers Static Assets config | |
| `supabase/*.sql` | `class_grade`, teacher delete RPCs (RLS/base schema NOT in repo) | |
| `content/game-real.html`, `maze-primes.html` | Standalone games | |
| `shared/engine.js.orig` | Old backup of engine, was publicly served | 38 KB |

## 2. Architecture
```
Browser ── index.html ──► ch/?c=ID ──► shared/{common,engine,gXcY}.js ──► content/ID.json
   │                         │                  │
   │                         └─ localStorage: h_<id> (history), rp (profile), rq (result queue)
   │                         └─ sessionStorage: rs (session {sid,pin,name,…}, 8 h TTL)
   ├─ sw.js (3 caches: shell / content / runtime)
   └─ Supabase (qwpmbprj….supabase.co, publishable key in common.js + teacher)
        RPC: class_grade, join_class, submit_result, teacher_delete_results/_student
        REST (teacher JWT): classes, students, results   (access control = RLS, NOT in repo)
Cloudflare Workers Static Assets serves ./ (no Worker code). _headers adds security/cache headers.
```
Data flow (student): login → `class_grade` (grade check, client-side) → `join_class(code,name|class|school,pin)` → sid → quiz → `submit_result(sid,pin,chapter,level,total,correct,by_topic)` (queued in localStorage `rq`, flushed with retry).
Data flow (teacher): email+password → `/auth/v1/token` → JWT in sessionStorage `tk` → REST reads → client-side aggregation → CSV.

## 3. Authentication
- **Student**: no account; identity = (class code, free-text name|class|school packed into `students.full_name`, 4-digit PIN). PIN is re-sent with every submit and kept in plaintext in `sessionStorage` for 8 h.
- **Teacher**: Supabase email/password; access token only (no refresh), logout on 401 or 30 min idle.

## 4. Deployment
Cloudflare Workers Static Assets (`wrangler.jsonc`, `assets.directory="./"`). Static only → Free-plan compatible (static asset requests are free/unlimited). GitHub Pages remnants: text mentions `hoomanquant.github.io` in SECURITY-AUDIT only; no `.github/` in the zip.

## 5. Technical-debt inventory
| # | Debt | Impact |
|---|---|---|
| D1 | Two engine generations: `shared/engine.js` (6 chapters) vs 3 monolithic legacy pages (g7-c1, g7-c2, g8-c1 = 570 KB, own question banks) | Fixes/features must be done twice; no shared test surface |
| D2 | Dead/duplicate files (~800 KB incl. `g9-c2/shared/*`, `*/index.json`, `engine.js.orig`) | Drift, confusion, bytes shipped |
| D3 | Content cache-bust `?v=20261124` hard-coded in 3 places (engine.js, ch/index.html, now sw.js) | Manual sync = stale/mismatched content risk |
| D4 | `engine.js` is dense one-line style; 61 `innerHTML` sites across shell/engine/teacher; CSP allows `'unsafe-inline'` | Hard to review; XSS defense relies solely on escaping |
| D5 | Student identity packed as `name \| class \| school` in one text column | Parsing ambiguity (`\|` not stripped), PII in one field |
| D6 | Question bank has no schema/validator, only MCQ (`q,a,w[],e`) | Data bugs ship silently (see BUG-REGISTER) |
| D7 | No tests, no linter, no CI, no package.json | Regressions undetectable |
| D8 | Supabase schema/RLS/RPC definitions (`join_class`, `submit_result`, tables) not in repo | Security can't be verified from code |

## 6. Recommended modernization strategy
Keep vanilla JS + static hosting (no framework: no benefit for this app, Free plan unaffected). Order: (1) data-integrity + SW fixes → (2) Supabase verification checklist run by owner → (3) add `tools/validate-content.mjs` + ESLint + Playwright smoke tests → (4) delete dead duplicates (approval) → (5) migrate the 3 legacy chapters into `content/*.json` + engine (approval, largest item) → (6) design tokens in `shared/style.css` → (7) new question types behind versioned schema `v:2`.
