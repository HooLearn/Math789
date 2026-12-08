# SECURITY REPORT (preliminary — client code reviewed; Supabase NOT accessible, so server side is UNVERIFIED)

## Verified from code
| ID | Sev | Finding | Evidence | Status |
|---|---|---|---|---|
| S-01 | Info | No `eval`/`new Function`/`document.write` in app code | grep | OK |
| S-02 | Info | Teacher dashboard escapes all DB-derived strings (`esc()`), sanitizes ids (`SAFEID`), CSV formula guard (`= + - @ \t \r`) | teacher/index.html L127–179 | OK (previous audit's fixes present) |
| S-03 | Medium | CSP has `script-src 'unsafe-inline'` on every page → any missed escaping = executable XSS; teacher JWT lives in `sessionStorage.tk` (readable by injected script) | meta CSP | Open; needs nonce/hash migration (big: inline scripts everywhere) |
| S-04 | Medium | Student PIN stored in plaintext in `sessionStorage` (8 h) and re-sent with every `submit_result` | common.js L240 | Accepted design; shortens by clearing on tab close. Consider server-issued session token (needs DB change → approval) |
| S-05 | Medium | Scores are computed client-side and submitted as numbers (`p_correct`, `p_total`, `p_by_topic`) → any student with a valid sid+pin can post arbitrary results | common.js L221 | Inherent to design; server should at least validate `0<=correct<=total<=50`, topic ids, rate limit |
| S-06 | Low | `_headers` CSP is only `frame-ancestors`; real CSP is per-page `<meta>` (no `frame-ancestors` support in meta) | _headers | Fine together; move full CSP to `_headers` later |
| S-07 | Low | Publishable key in client | – | By design; safe only if RLS correct |

## UNVERIFIED — must be checked by owner in Supabase SQL editor (nothing here may be assumed secure)
```sql
-- 1. RLS enabled on every table?
select relname, relrowsecurity, relforcerowsecurity from pg_class
 where relnamespace='public'::regnamespace and relkind='r';
-- 2. All policies
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where schemaname='public';
-- 3. Grants to anon/authenticated on tables and functions
select grantee, table_name, privilege_type from information_schema.role_table_grants
 where table_schema='public' and grantee in ('anon','authenticated');
select p.proname, pg_get_function_identity_arguments(p.oid), p.prosecdef,
       has_function_privilege('anon', p.oid,'execute') anon_exec
  from pg_proc p where pronamespace='public'::regnamespace;
-- 4. Definitions of join_class / submit_result (send me the output)
select pg_get_functiondef('public.join_class'::regproc);
select pg_get_functiondef('public.submit_result'::regproc);
-- 5. Auth: Dashboard → Authentication → disable public sign-ups; confirm no anon-readable students/results
```
Pass criteria: (a) teacher A cannot `select` classes/students/results of teacher B (test with two JWTs); (b) `anon` has **no** `select` on `students`, `results`, `classes`; (c) `submit_result` rejects wrong pin, wrong sid, `correct>total`, unknown chapter, `total>50`, and rate-limits (e.g. 5 wrong PINs → lock); (d) `join_class` enforces grade server-side and rate-limits; (e) `list_classes` revoked from `anon`.
Do **not** expose the service-role key; none is present in the repo (verified by grep: only `sb_publishable_…`).
