# TEST REPORT
Legend: ✅ run and passed · ⚠️ run in jsdom only (not a real browser) · ❌ not run

| Area | Test | Result |
|---|---|---|
| JS syntax | `node --check` on all shared/*.js, sw.js | ✅ |
| Content | `node tools/validate-content.mjs` — 1387 questions, 9 chapters, no duplicate/empty options, topic ids = chapters.json | ✅ |
| g7-c2 migration | jsdom + real engine/common.js (`tools/smoke-g7c2.cjs`): title/rules, 8 topic cards, 8 lessons render with examples, quiz of 10 answered correctly → 10/10, result + history written, progress page | ⚠️ |
| g7-c2 history import | Legacy `riazi7_f2_results_v2` (2 valid + 1 invalid record) → 2 entries in `h_g7-c2` with per-topic stats; invalid dropped; legacy key untouched; flag `mg_g7c2` set; re-run is a no-op | ⚠️ |
| g7-c1 / g7-c2 / g8-c1 (`tools/smoke-chapter.cjs`, jsdom + real engine) | title, 8 topic cards, 8/8 lessons render, legacy-history import (2 valid of 3 records), 10-question quiz all-correct → 10/10, history saved, no JS errors; g8-c1 interactive tools mounted in 8/8 lessons (g7-c* correctly 0) | ⚠️ |
| Real browsers, mobile, RTL visual check, offline/SW update, Supabase login/submit | ❌ NOT run — must be done by owner before deploy |
