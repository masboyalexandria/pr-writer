# other: Rework to the sealed snapshot + gate-verified package (+7 more)

## What
- README: free Yield Snapshot companion skill + Yield Scout link (be7ed31)
- README: live board preview (1 Dec 2026 top 10) + Agensi skill link (d0574e7)
- README: link the packaged skill on Agensi.io ($10) (be9a47f)
- Record round-2 resubmission (7296e73)
- Record round-2 fix + resubmit status (d6cd2b0)
- Fix run_deterministic: derive data.js timestamp from snapshot date (8f6cbc9)
- Ignore local build artifacts (out/, transcripts bundle, usage rows) (8ae5fd5)
- Rework to the sealed snapshot + gate-verified package (8e285d7)

## Why
No issue references found in the commit messages. Add the motivation here — the diff alone cannot explain intent.

## Changes
20 file(s), +1296/−23171 lines.

**Source (16)**
- `.gitignore` (+3/−0)
- `.makefun/owner.json` (+1/−0) — new
- `board.json` (+0/−22035) — deleted
- `dashboard/app.css` (+105/−0) — new
- `dashboard/app.js` (+27/−29)
- `dashboard/data.js` (+0/−4) — deleted
- `dashboard/index.html` (+25/−129)
- `data/defillama-protocols.json` (+0/−1) — deleted
- `dossier.json` (+0/−300) — deleted
- `lib/model.ts` (+613/−0) — new
- `main.ts` (+75/−450)
- `screenshots/1-board.png` (+0/−0) — new
- `screenshots/2-detail.png` (+0/−0) — new
- `screenshots/3-filtered.png` (+0/−0) — new
- `src/known-tokens.ts` (+0/−109) — deleted
- `vendor/makefun-board.ts` (+373/−0) — new

**Docs (3)**
- `README.md` (+30/−57)
- `STATUS.md` (+31/−44)
- `vendor/README.md` (+8/−9)

**Config (1)**
- `package.json` (+5/−4)

## Testing
No test files were changed in this range. Describe the manual verification you actually performed — do not leave this blank.

## Risks & notes for reviewers
- No test files changed alongside 16 source file(s) — reviewers should ask how this was verified.
- Large diff (24467 changed lines) — consider whether it should split.
- 5 file(s) deleted: board.json, dashboard/data.js, data/defillama-protocols.json, dossier.json, src/known-tokens.ts.
- Config touched: package.json — check environment parity before merge.


---
*Generated from `git log`/`git diff` over `8e285d7^..be7ed31` (8e285d7^ → be7ed31). Every number above is counted from the diff; intent ("Why") still needs a human sentence.*
