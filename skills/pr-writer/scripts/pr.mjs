#!/usr/bin/env node
// PR Writer — evidence-backed pull-request descriptions from a real git range.
// Node 22+, zero dependencies, no network, read-only git commands.
// It never invents a test plan: if no test files changed, it says so.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
function opt(name, dflt) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; }
const repo = opt('--repo', '.');
const outDir = opt('--out', null);
let range = opt('--range', null);
const base = opt('--base', null);

function git(a, okFail = false) {
  try { return execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { if (okFail) return ''; throw new Error(`git ${a.join(' ')} failed — is "${repo}" a git repository with that range?`); }
}
if (!range) {
  const b = base || git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], true).replace(/^origin\//, '') || 'main';
  range = `${b}...HEAD`;
}
const [baseRef, headRef = 'HEAD'] = range.split('...').length === 2 ? range.split('...') : range.split('..');
const logRaw = git(['log', '--format=%H%x1f%s%x1f%b%x1e', range]);
const commits = logRaw.split('\x1e').map((c) => c.trim()).filter(Boolean).map((c) => {
  const [hash, subject, body = ''] = c.split('\x1f');
  return { hash: hash.slice(0, 7), subject: (subject || '').trim(), body: body.trim() };
});
if (commits.length === 0) { console.error(`No commits in range ${range}. Nothing to describe.`); process.exit(2); }

const numstat = git(['diff', '--numstat', range]);
const files = numstat.split('\n').filter(Boolean).map((l) => {
  const [add, del, path] = l.split('\t');
  return { path, added: add === '-' ? 0 : +add, deleted: del === '-' ? 0 : +del, binary: add === '-' };
});
const status = git(['diff', '--name-status', range]);
const statusMap = new Map(status.split('\n').filter(Boolean).map((l) => { const [s, ...p] = l.split('\t'); return [p[p.length - 1], s]; }));

const isTest = (p) => /(^|\/)(test|tests|__tests__|spec|specs)(\/|$)|\.(test|spec)\.[a-z]+$|_test\.[a-z]+$|test_[^/]+\.py$/.test(p);
const isDoc = (p) => /\.mdx?$/.test(p) || /(^|\/)docs?\//.test(p);
const isConfig = (p) => /(^|\/)(\.env|.*\.config\.[a-z]+|tsconfig.*\.json|package\.json|.*\.toml|.*\.ya?ml|Dockerfile.*)$/.test(p);
const groups = { source: [], tests: [], docs: [], config: [], other: [] };
for (const f of files) {
  const g = isTest(f.path) ? 'tests' : isDoc(f.path) ? 'docs' : isConfig(f.path) ? 'config' : /\.[a-z]+$/i.test(f.path) ? 'source' : 'other';
  groups[g].push(f);
}
const totalAdd = files.reduce((s, f) => s + f.added, 0);
const totalDel = files.reduce((s, f) => s + f.deleted, 0);

// conventional-commit typing + issue refs + breaking signals
const typeOf = (s) => { const m = s.match(/^(\w+)(\([^)]*\))?(!)?:/); return m ? { type: m[1], breaking: !!m[3] } : { type: 'other', breaking: false }; };
const byType = {};
let breaking = [];
const issues = new Set();
for (const c of commits) {
  const t = typeOf(c.subject);
  (byType[t.type] ||= []).push(c);
  if (t.breaking || /BREAKING[ -]CHANGE/.test(c.body)) breaking.push(c);
  for (const m of (c.subject + ' ' + c.body).matchAll(/(?:#(\d+)|([A-Z][A-Z0-9]+-\d+))/g)) issues.add(m[1] ? `#${m[1]}` : m[2]);
}
const deletedFiles = files.filter((f) => statusMap.get(f.path) === 'D');
const renamed = [...statusMap.entries()].filter(([, s]) => s.startsWith('R')).length;

const risks = [];
if (groups.source.length && groups.tests.length === 0) risks.push(`No test files changed alongside ${groups.source.length} source file(s) — reviewers should ask how this was verified.`);
if (totalAdd + totalDel > 500) risks.push(`Large diff (${totalAdd + totalDel} changed lines) — consider whether it should split.`);
if (deletedFiles.length) risks.push(`${deletedFiles.length} file(s) deleted: ${deletedFiles.map((f) => f.path).join(', ')}.`);
if (groups.config.length) risks.push(`Config touched: ${groups.config.map((f) => f.path).join(', ')} — check environment parity before merge.`);
if (breaking.length) risks.push(`Breaking-change signal in ${breaking.map((c) => c.hash).join(', ')} — call out migration steps explicitly.`);

const topType = Object.keys(byType).sort((a, b) => byType[b].length - byType[a].length)[0];
const title = commits.length === 1 ? commits[0].subject : topType === 'other' ? `${commits[commits.length - 1].subject} (+${commits.length - 1} more)` : `${topType}: ${commits[commits.length - 1].subject.replace(/^\w+(\([^)]*\))?!?:\s*/, '')} (+${commits.length - 1} more)`;
const list = (arr, f) => arr.map(f).join('\n');
const fileLine = (f) => `- \`${f.path}\` (+${f.added}/−${f.deleted})${statusMap.get(f.path) === 'A' ? ' — new' : statusMap.get(f.path) === 'D' ? ' — deleted' : ''}`;

const md = `# ${title}

## What
${list(commits, (c) => `- ${c.subject} (${c.hash})`)}

## Why
${issues.size ? `Linked references found in commits: ${[...issues].join(', ')}. (Confirm these are the right issues before submitting.)` : 'No issue references found in the commit messages. Add the motivation here — the diff alone cannot explain intent.'}

## Changes
${files.length} file(s), +${totalAdd}/−${totalDel} lines${renamed ? `, ${renamed} rename(s)` : ''}.
${groups.source.length ? `\n**Source (${groups.source.length})**\n${list(groups.source, fileLine)}` : ''}${groups.tests.length ? `\n\n**Tests (${groups.tests.length})**\n${list(groups.tests, fileLine)}` : ''}${groups.docs.length ? `\n\n**Docs (${groups.docs.length})**\n${list(groups.docs, fileLine)}` : ''}${groups.config.length ? `\n\n**Config (${groups.config.length})**\n${list(groups.config, fileLine)}` : ''}${groups.other.length ? `\n\n**Other (${groups.other.length})**\n${list(groups.other, fileLine)}` : ''}

## Testing
${groups.tests.length ? `Test files changed: ${groups.tests.map((f) => `\`${f.path}\``).join(', ')}. State the command you ran and its result here (e.g. \`npm test\` — 42 passed). This tool does not run your tests and will not claim they passed.` : 'No test files were changed in this range. Describe the manual verification you actually performed — do not leave this blank.'}

## Risks & notes for reviewers
${risks.length ? list(risks, (r) => `- ${r}`) : '- No automatic risk flags (tests touched, diff size moderate, no deletions or config changes). Still read the diff.'}
${breaking.length ? `\n**Breaking changes:** ${breaking.map((c) => `${c.hash} — ${c.subject}`).join('; ')}. Add migration notes before merge.` : ''}

---
*Generated from \`git log\`/\`git diff\` over \`${range}\` (${baseRef} → ${headRef}). Every number above is counted from the diff; intent ("Why") still needs a human sentence.*
`;
const evidence = { tool: 'pr-writer', version: '1.0.0', range, commits, files: files.map((f) => ({ ...f, status: statusMap.get(f.path) || 'M' })), totals: { files: files.length, added: totalAdd, deleted: totalDel }, issues: [...issues], breaking: breaking.map((c) => c.hash), risks };
if (outDir) { mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, 'PR.md'), md); writeFileSync(join(outDir, 'pr.json'), JSON.stringify(evidence, null, 2)); }
console.log(md);
