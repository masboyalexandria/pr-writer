# PR Description Writer: From Diff to Review-Ready

![logo](logo.png)

Fixes stuff" is not a pull-request description. PR Writer reads your real branch diff and drafts What, Why, Changes, Testing and Risks — every number counted from git, and an honest flag when no tests changed. No invented test plans.

**Get it free on Agensi:** [PR Description Writer](https://www.agensi.io/r/MASBOY?to=/skills/pr-description-writer-from-diff-to-review-ready) (affiliate link) · **All 22 skills:** [Mas Boy on Agensi](https://www.agensi.io/r/MASBOY?to=/creators/masboyalexandria)

## Install

```sh
gh skill install masboyalexandria/pr-writer
npx skills add masboyalexandria/pr-writer
```

Or copy `skills/pr-writer/` into your agent's skills folder.

## Real proof (real subjects, measured)

Proof — a real range from a real repo: 8 commits, 20 files,
+1,296/−23,171 lines. The draft lists every commit with its hash,
groups 16 source / 3 docs / 1 config files with counted line deltas,
and flags four risks a reviewer needs: no test files changed alongside
16 source files; a 24,467-line diff that should probably split; 5
deleted files, named; package.json touched. The Testing section says
plainly that no test files changed and asks for the manual
verification performed. The Why section reports that no issue
references exist in the commit messages. Nothing is invented — every
number is counted from `git log` and `git diff`.

## Get it on Agensi

**→ [Mas Boy's creator profile on Agensi](https://www.agensi.io/r/MASBOY?to=/creators/masboyalexandria)** — this skill is free; the direct listing link replaces this line the moment it goes live.

## Pair it with

PR Writer is the middle of the git trio: Commit Craft Lite (free)
writes the commit messages this tool reads, and Release Pack Pro turns
merged history into versioned release notes. Commit, describe, release
— one workflow, three skills.

---

Disclosure: links to Agensi on this page are affiliate links — if you sign up through them, Mas Boy may earn a commission at no extra cost to you.
