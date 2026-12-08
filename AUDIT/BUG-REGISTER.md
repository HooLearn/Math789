# BUG REGISTER (Phase 1 — initial pass; static analysis + automated content validation only)
Legend: Status = Open / Fixed / Verified. "Fixed" = code change committed, **not yet browser-tested**.

| ID | Sev | File | Location | Description | Reproduction | Proposed fix | Status |
|---|---|---|---|---|---|---|---|
| B-001 | High | `sw.js` / `shared/engine.js` / `ch/index.html` | CONTENT_URLS vs fetch URL | Engine requests `content/<id>.json?v=20261124`; SW precached `content/<id>.json` (no `?v`). `caches.match` is query-sensitive → background "download for offline" never matched; chapters work offline only if visited online first. | Install PWA, trigger CACHE_CONTENT, go offline, open `ch/?c=g9-c3` never opened before → content fetch fails | Precache exact versioned URLs (`CONTENT_V` const) | **Fixed** (v1.5.2), needs offline test |
| B-002 | High | `content/g7-c3.json` q094, q3300, q330-2, q3305, q254, q252 (+ g8-c3 q037, q067) | `w[]` contains the correct answer | 7 questions have a distractor identical to the correct answer → two options look identical; engine compares by string so both count as correct. | Open any of these ids in a quiz | Content fix (replace distractor) — needs educator review | **Fixed** (content, 8 q) — verify in browser |
| B-003 | Medium | `content/g7-c3.json` q215–q220, q3000–q4009, `g8-c3` q039, q063, others | `w[0]==w[1]` | 25 questions have duplicated distractors → only 2–3 distinct options shown; generator bug (pattern in q3000–q4009 = distractor repeated). | Same | Regenerate distractors | **Fixed** (content, 25 q) — verify in browser |
| B-004 | Medium | `shared/engine.js` L100 | `shuf([q[3],...q[4]])` | No option de-duplication (root cause of B-002/B-003 display). | – | `filter` unique and ≠ correct | **Fixed** |
| B-005 | Medium | `.assetsignore` | – | `engine.js.orig`, `CHANGES-*.md`, `README.txt` were publicly served. | Request `/shared/engine.js.orig` | Add to ignore | **Fixed** |
| B-006 | Medium | `_headers` | route list | No cache rule for `/g9-c2/*`, `/g8-c3` n/a; `/g9-c2/*` falls under `/*.html`-only rule → stub may be heuristically cached. | – | Add `/g9-c2/*` | **Fixed** |
| B-007 | Medium | `shared/common.js` | `R.clean` / `doLogin` | `\|` is not stripped; name `Ali \| 9-1 \| X` breaks `name\|class\|school` parsing in dashboard (`pn()`), shifting class/school fields. | Login with first name `A\|B` | Strip `\|` in `R.clean` for identity fields | **Fixed** (`\|` stripped in R.clean) |
| B-008 | Medium | `teacher/index.html` | `load()` | `limit=3000` on results + `student_id=in.(…uuid list…)` in URL: large classes truncate silently / exceed URL length (~8 KB ≈ 200 students). | Class with >200 students or >3000 results | Paginate / RPC aggregate | Open |
| B-009 | Medium | `sw.js` | cacheFirst for `/shared/*.js`,`*.css` | Cache-first + background refresh: after deploy, a session can mix old HTML with new JS until reload; cache wipe only on CACHE_VERSION bump (manual). | Deploy without bumping version | Version-stamped asset URLs or SW update prompt; stale-while-revalidate with version check | Open |
| B-010 | Low | `sw.js` | CONTENT_URLS | Standalone games/legacy pages cached but `g9-c2/` stub & `ch/` query pages rely on runtime cache. | – | Review | Open |
| B-011 | Low | repo | `g9-c2/shared/*`, `*/index.json`, `g9-c2/content/g9-c2.json` | Dead duplicates; `g9-c2/content/g9-c2.json` **differs** from `content/g9-c2.json` (two truth sources). | `cmp` | Delete after approval | **Fixed** (deleted; recoverable from git history) |
| B-012 | Low | content | g9-c2 g001–g016, g7-c3 q4201/q4303, g8-c2 q070/76/81, g9-c1 q081–83/92 | 65 questions with identical stem text to another (may be intentional variants with different options). | – | Educator review | Open |
| B-013 | Info | `g7-c1`, `g7-c2`, `g8-c1` | embedded banks | Migrated into content/*.json; validated (no duplicate options). Answer correctness still unverified. | – | Educator spot-check | **Fixed** (migration) |

## Automated content validation (tools: `/tmp/val.js`, to be committed as `tools/validate-content.mjs`)
908 questions in 6 JSON chapters: all JSON valid; all topic ids match `chapters.json`; ids unique per chapter; levels valid; every question has explanation. Findings: B-002, B-003, B-012. **Mathematical correctness of answers has NOT been verified yet** (only structure).

## Additional finding while fixing content
- B-014 (Medium, g7-c3 q252): stem said `۳a−۱ به‌ازای x=0` (variable mismatch a/x) → stem corrected to `۳x−۱`. **Fixed.**
- All 37 replaced/fixed answers re-derived by hand or by script (arithmetic-sequence answers re-computed from the stem for 18 questions; all matched). Replacement distractors are common-error values (sign slip, off-by-one, forgot ÷2, 540° pentagon etc.).

## Phase 1C — mathematical verification (easy level, all chapters) — 2026-11-27
| ID | Sev | File | Location | Description | Proposed fix | Status |
|---|---|---|---|---|---|---|
| B-015 | **Critical** | content/g8-c3.json | q073–q082, q087–q090 (14 q) | Answer keys and distractors were pasted from other questions: e.g. q078 "alternate interior angles are…" keyed "supplementary"; q081 "rectangle diagonals" keyed "rhombus"; q087 "diagonals of a 7-gon" keyed 105 (correct 14); q088 "interior-angle sum of an octagon" keyed 14 (correct 1080°); q089/q090 keyed 105°/100° (correct 100°/105°); q075 yes/no question with a non-yes/no key; 5 questions had 5 options incl. "بله". | Rewrote key, distractors and explanation of all 14 (geometry facts, formulas re-derived) | **Fixed** — please educator-review |
| B-016 | High | content/g8-c3.json | q094 | Parallelogram angles x and 2x−30: key said larger angle = 130°; x=70 → other angle 110° (70+110=180). Key and explanation wrong; the true answer was listed as a distractor. | Key → 110°, explanation fixed | **Fixed** |
| B-017 | Medium | content/g7-c3.json | q255 | Stem "x−2y at x=(5,1)" (generator artifact); a distractor was literally "(5, 1)". | Stem → x=5, y=1; distractors 4/2/7 | **Fixed** |
| B-018 | Low | content/g9-c2.json | g030 | `(−1/6) ÷ 6/7` written without parentheses around the divisor; answer −7/36 is correct but notation is ambiguous. | Write `÷ (6/7)` | Open |
| B-019 | Low | content/g7-c3.json | ~70 generated q (q250–q263, q33xx, q43xx…) | Explanations are generic ("جایگزینی مستقیم", "حل گام‌به‌گام") and not actual steps. | Generate real steps per question | Open |
| B-020 | Info | content/g8-c3.json, g9-c2.json | several | Near-duplicate questions (same stem asked twice, e.g. g8-c3 q036/q103). Inflates bank size. | Dedupe | Open |
