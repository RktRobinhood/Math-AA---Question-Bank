#!/usr/bin/env node
// Keep GitHub branches to the few that hold live work (FAL-2095).
//
// For every branch except the default branch and branches with an open PR:
//   - work already on the default branch (ahead by 0)         -> delete (not if new and PR-less)
//   - head of a merged PR, tip unchanged since the merge       -> delete
//   - head of a PR closed unmerged more than STALE_DAYS ago    -> tag archive/<branch>, delete
//   - no PR and no commit for STALE_DAYS                       -> tag archive/<branch>, delete
//   - anything else                                            -> keep (a working branch)
// If more than MAX_WORKING branches remain, one issue labelled branch-hygiene
// lists them; the issue closes itself once the count is back under the limit.
//
// Dry run by default. Pass --apply to delete, tag and update the issue.
// Needs GITHUB_TOKEN (contents: write, issues: write) and GITHUB_REPOSITORY.
// Locally: GITHUB_TOKEN=$(gh auth token) GITHUB_REPOSITORY=owner/repo node scripts/branch-hygiene.mjs

const APPLY = process.argv.includes('--apply');
// --report-only: apply the issue update but never delete or tag (used on branch create).
const REPORT_ONLY = process.argv.includes('--report-only');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? Number(hit.split('=')[1]) : fallback;
};
const MAX_WORKING = arg('max-working', 5);
const STALE_DAYS = arg('stale-days', 14);
const FRESH_DAYS = 2;
const ISSUE_TITLE = 'Too many working branches';
const LABEL = 'branch-hygiene';

const token = process.env.GITHUB_TOKEN;
const repo = process.env.GITHUB_REPOSITORY;
if (!token || !repo) {
  console.error('Set GITHUB_TOKEN and GITHUB_REPOSITORY (owner/repo).');
  process.exit(2);
}
const [owner] = repo.split('/');
const API = `https://api.github.com/repos/${repo}`;

async function gh(path, { method = 'GET', body, allow404 = false } = {}) {
  const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (allow404 && (res.status === 404 || res.status === 422)) return null;
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function paged(path) {
  const all = [];
  for (let page = 1; ; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const batch = await gh(`${path}${sep}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

const enc = (ref) => ref.split('/').map(encodeURIComponent).join('/');
const ageDays = (iso) => (Date.now() - new Date(iso).getTime()) / 86_400_000;

async function decide(branch, defaultBranch) {
  const sha = branch.commit.sha;
  const prs = await paged(`/pulls?state=all&head=${owner}:${encodeURIComponent(branch.name)}`);
  if (prs.some((p) => p.state === 'open')) return { action: 'keep', why: 'open PR' };

  const cmp = await gh(`/compare/${enc(defaultBranch)}...${enc(branch.name)}`);
  const lastCommit = cmp.commits.at(-1)?.commit.committer.date ?? cmp.merge_base_commit.commit.committer.date;
  // A branch pushed before its first commit also sits at ahead_by 0; leave it alone
  // unless it has had a PR or its tip is older than FRESH_DAYS.
  if (cmp.ahead_by === 0 && (prs.length || ageDays(lastCommit) > FRESH_DAYS)) {
    return { action: 'delete', why: `already on ${defaultBranch}` };
  }

  const merged = prs.find((p) => p.merged_at && p.head.sha === sha);
  if (merged) return { action: 'delete', why: `PR #${merged.number} merged` };

  const closed = prs
    .filter((p) => p.closed_at && !p.merged_at)
    .sort((a, b) => b.closed_at.localeCompare(a.closed_at))[0];
  if (closed && closed.head.sha === sha && ageDays(closed.closed_at) > STALE_DAYS) {
    return { action: 'archive', why: `PR #${closed.number} closed unmerged ${Math.floor(ageDays(closed.closed_at))} days ago` };
  }
  if (!prs.length && ageDays(lastCommit) > STALE_DAYS) {
    return { action: 'archive', why: `no PR, no commit for ${Math.floor(ageDays(lastCommit))} days` };
  }
  return { action: 'keep', why: `working, last commit ${lastCommit.slice(0, 10)}`, lastCommit };
}

async function archiveTag(name, sha) {
  for (let n = 0; ; n++) {
    const tag = `archive/${name}${n ? `-${n}` : ''}`;
    const existing = await gh(`/git/ref/tags/${enc(tag)}`, { allow404: true });
    if (existing?.object?.sha === sha) return tag;
    if (!existing) {
      await gh('/git/refs', { method: 'POST', body: { ref: `refs/tags/${tag}`, sha } });
      return tag;
    }
  }
}

async function syncIssue(working) {
  const open = (await paged(`/issues?state=open&labels=${LABEL}`)).filter((i) => !i.pull_request);
  const issue = open[0];
  if (working.length <= MAX_WORKING) {
    if (issue && APPLY) {
      await gh(`/issues/${issue.number}/comments`, { method: 'POST', body: { body: `🤖 Back to ${working.length} working branches (limit ${MAX_WORKING}). Closing.` } });
      await gh(`/issues/${issue.number}`, { method: 'PATCH', body: { state: 'closed' } });
    }
    return issue ? `closed #${issue.number}` : 'none needed';
  }
  const body = [
    `🤖 ${working.length} working branches are open; the limit is ${MAX_WORKING}. Merge, close or finish one before starting another (FAL-2095).`,
    '',
    '| Branch | Why kept |',
    '|---|---|',
    ...working.map((w) => `| \`${w.name}\` | ${w.why} |`),
    '',
    'Updated by `.github/workflows/branch-hygiene.yml`.',
  ].join('\n');
  if (!APPLY) return issue ? `would update #${issue.number}` : 'would open an issue';
  if (issue) {
    await gh(`/issues/${issue.number}`, { method: 'PATCH', body: { body } });
    return `updated #${issue.number}`;
  }
  await gh('/labels', { method: 'POST', body: { name: LABEL, color: 'd93f0b' } }).catch(() => {});
  const created = await gh('/issues', { method: 'POST', body: { title: ISSUE_TITLE, body, labels: [LABEL] } });
  return `opened #${created.number}`;
}

const { default_branch: defaultBranch } = await gh('');
const branches = (await paged('/branches')).filter((b) => b.name !== defaultBranch);
const rows = [];
for (const b of branches) {
  const d = await decide(b, defaultBranch);
  if (APPLY && !REPORT_ONLY && d.action !== 'keep') {
    if (d.action === 'archive') d.tag = await archiveTag(b.name, b.commit.sha);
    await gh(`/git/refs/heads/${enc(b.name)}`, { method: 'DELETE' });
  }
  rows.push({ name: b.name, ...d });
}
const working = rows.filter((r) => r.action === 'keep');
const issueResult = await syncIssue(working);

const acted = APPLY && !REPORT_ONLY;
const verb = { delete: acted ? 'deleted' : 'would delete', archive: acted ? 'archived + deleted' : 'would archive + delete', keep: 'kept' };
const lines = [
  `## Branch hygiene (${acted ? 'applied' : REPORT_ONLY ? 'report only' : 'dry run'})`,
  '',
  `${branches.length} branches besides \`${defaultBranch}\`; ${working.length} working (limit ${MAX_WORKING}). Issue: ${issueResult}.`,
  '',
  '| Branch | Result | Why |',
  '|---|---|---|',
  ...rows.map((r) => `| \`${r.name}\` | ${verb[r.action]}${r.tag ? ` (tag \`${r.tag}\`)` : ''} | ${r.why} |`),
];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}
