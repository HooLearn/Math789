# CHANGELOG
## 2026-12-02 (g7-c4 + login fixes)
- New chapter g7-c4 (هندسه و استدلال): content/g7-c4.json (200 questions, 8 topics), shared/g7c4.js (8 interactive tools), chapters.json, index.html, ch/index.html, sw.js (riazi-v1.5.7). Lesson markup digit corruption fixed.
- content/g7-c3.json: two duplicate questions replaced (q4201→q4206, q4303→q4310).
- common.js: student PIN is exactly 4 digits (text, maxlength, validation); Persian/Arabic digits typed by the student are normalised before validation.
- index.html + teacher/index.html: «ورود مدیر مدرسه» link next to teacher login; opens the same teacher dashboard (`teacher/#principal` only changes the login heading/title).
- Auto version bump: GitHub Action `.github/workflows/bump-version.yml` + tools/ci-bump.sh (for commits made on github.com), tools/bump-version.mjs (+ `--stamp` for Cloudflare build) and .githooks/pre-commit (local); see README.
- Audit: no wrong degree/angle signs found (°, ∠, hats, primes); nothing changed there.

## 2026-11-26 b (approved cleanup)
- Deleted dead duplicates: g9-c2/{shared,content,chapters.json,index.json}, g8-c2/index.json, g9-c3/index.json, shared/engine.js.orig (nothing referenced them; stubs and old URLs kept).
- content: fixed 36 questions with duplicated/identical options (g7-c3 ×32, g8-c3 ×4) + stem typo q252. Cache-bust ?v=20261126 (engine.js, ch/index.html, sw.js CONTENT_V), SW riazi-v1.5.3.
- common.js: `|` stripped from identity fields (broke name|class|school parsing).
- _headers: no-cache rule for /g9-c2/*.
- tools/validate-content.mjs added.

## 2026-11-26 (audit branch `audit/modernization`)
- sw.js: cache `riazi-v1.5.2`; content precache URLs now include `?v=` so offline pre-download matches real requests (B-001).
- shared/engine.js: quiz options de-duplicated and never include the correct answer twice (B-002/B-004). No content changed.
- .assetsignore: stop publishing `*.orig`, `CHANGES-*.md`, `README.txt`, `AUDIT`, `DEPLOYMENT.md`, `CHANGELOG.md` (B-005).
- Added AUDIT/ reports (Phase 0 + initial Phase 1/2).

## 2026-11-26 c
- g7-c2 migrated to shared engine (content/g7-c2.json, history import, redirect stub). See AUDIT/REFACTORING-LOG.md R-1. Tests: AUDIT/TEST-REPORT.md.

## 2026-11-26 d
- g8-c1 and g7-c1 migrated to shared engine (R-2, R-3); fraction CSS added to shared/style.css; engine: generic legacy-history import, G8C1 mount; SW riazi-v1.5.4; tools/smoke-chapter.cjs.

## 2026-11-27
- content: fixed 15 wrong/corrupted questions in g8-c3 (q073–q082, q087–q090, q094) and 1 garbled stem in g7-c3 (q255). Cache-bust ?v=20261127, SW riazi-v1.5.5. See AUDIT/CONTENT-VERIFICATION.md.
