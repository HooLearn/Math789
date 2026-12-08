# CONTENT VERIFICATION — mathematical answer check
Date: 2026-11-27 · Scope: all 9 chapters, 1,387 questions.

## Method
1. **Automated exact check** (`tools/` not shipped; script described here): questions whose stem is a plain arithmetic expression ("حاصل …") were parsed and evaluated with exact fractions (Python `Fraction`) and compared with the key, and every distractor was checked for being value-equal to the key. 145 questions checked → 143 matched; the 2 flags were parser misreads (g7-c1 q060 is a word problem; g9-c2 g030 is correct, notation ambiguous).
2. **Manual reading** of every **easy** question (382) in all chapters: each answer re-derived independently; geometry/set/probability facts checked against standard Iranian-curriculum definitions.
3. **Pattern scan** for copy-paste corruption (identical distractor sets across different stems, option counts ≠ 4, yes/no options mixed into non-yes/no stems, answer number absent from explanation).
4. For g8-c3 (where corruption was found) **all 115 questions** were read, not only easy.

## Coverage
| Chapter | Easy | Read fully | Errors found | Fixed |
|---|---|---|---|---|
| g7-c1 | 45 | 45 | 0 | – |
| g7-c2 | 18 | 18 | 0 | – |
| g7-c3 | 75 | 75 | 1 (q255 stem) | ✔ |
| g8-c1 | 85 | 85 | 0 | – |
| g8-c2 | 29 | 29 | 0 | – |
| g8-c3 | 26 (+89 medium/hard read) | 115 | 15 (14 corrupted + q094) | ✔ |
| g9-c1 | 25 | 25 | 0 | – |
| g9-c2 | 58 | 58 | 0 (1 notation note) | – |
| g9-c3 | 21 | 21 | 0 | – |

## NOT yet verified (honest status)
- Medium and hard questions of every chapter except g8-c3 (≈ 1,000 questions): only automated/pattern checks so far. g8-c3's corruption shows this is worth doing.
- Parametrized families flagged by the pattern scan (g8-c1 q154–q192, g7-c3 q260–q275/q34xx/q43xx, g9-c2 g054–g067, g78–g86) were verified for the easy members only.
- Questions depending on pictures (g9-c1 q080, g8-c2 q120–q122, g9-c1 q066, g9-c2 q169, …): stem/answer logic is consistent, but the figures themselves were not rendered or checked.
- Persian wording quality / difficulty labels not evaluated.
