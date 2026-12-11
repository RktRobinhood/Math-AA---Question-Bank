// Triage, not a pedagogical verdict. Join by original question/part and deduplicate
// shared SL/HL papers. No exam text, keys, or working are written to the inventory.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
globalThis.window = {};
require('../assets/js/data.js');
const data = window.AASL_DATA;
const D = require('../assets/js/dissector-core.js');
const { questions: ocr } = JSON.parse(readFileSync(new URL('../data/question-text.json', import.meta.url), 'utf8'));
const rawFirst = JSON.parse(readFileSync(new URL('../data/dissector-first-marks.json', import.meta.url), 'utf8'));
const first = Object.fromEntries(Object.entries(rawFirst).map(([id, parts]) => [id, Object.fromEntries(
  Object.entries(parts).map(([label, row]) => [label, [row.first, row.rules, row.or || [], row.reviewed ? 1 : 0]]))]));
const papers = new Map(), examined = new Set();
const tok = s => String(s ?? '').toLowerCase().match(/[a-z][a-z-]+/g) || [];
const phrases = s => {
  const tokens = tok(s);
  return new Set(tokens.slice(2).map((w, j) => [tokens[j], tokens[j + 1], w].join(' ')));
};
const see = (s, body) => [...phrases(s)].some(p => body.has(p));
for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
  const ctx = D.prepare(data, course, first);
  const scope = new Set(ctx.statements.map(s => s.code));
  for (const q of D.eligible(ctx, scope, 5, 'real')) {
    examined.add(q.id);
    const plan = D.plan(q, 5, { ctx, learned: scope });
    for (const p of q.parts) {
      const key = q.id + '#' + (p.label || 'opening');
      const raw = ocr[q.id], line = raw?.parts?.[p.index]?.text ?? '';
      const row = papers.get(key) || { id: q.id, part: p.label, marks: p.marks, courses: [], flags: [], reviewed: false };
      if (!papers.has(key)) papers.set(key, row);
      row.courses.push(course);
      const flag = name => { if (!row.flags.includes(name)) row.flags.push(name); };
      if (!raw || !line.trim()) flag('read-image-directly');
      if (/\b(?:show|prove|verify)\s+that\b/i.test(line)) flag('proof');
      if (/\b(?:hence|using your|use your|using the result|use the result)\b/i.test(line)) flag('check-earlier-result');
      if (p.marks >= D.BIG) flag('multi-step-plan');
      const ips = phrases((raw?.intro || '') + ' ' + line);
      for (const spec of plan.filter(s => s.part === p.index)) {
        const card = D.build(ctx, q, spec, scope, D.rng(811));
        if (card.reviewed) row.reviewed = true;
        const right = card.options.filter(o => card.correct.includes(o.id));
        const wrong = card.options.filter(o => !card.correct.includes(o.id));
        if (right.some(o => see(o.label, ips)) && !wrong.some(o => see(o.label, ips))) flag('possible-source-echo');
      }
    }
  }
}
const rows = [...papers.values()].sort((a, b) => a.id.localeCompare(b.id) || a.part.localeCompare(b.part));
const allFlags = [...new Set(rows.flatMap(r => r.flags))].sort();
const counts = Object.fromEntries(allFlags.map(k => [k, rows.filter(r => r.flags.includes(k)).length]));
const proof = new Set(rows.filter(r => r.flags.includes('proof')).map(r => r.id));
const paired = new Set(rows.filter(r => proof.has(r.id) && r.flags.includes('check-earlier-result')).map(r => r.id));
console.log(JSON.stringify({ questions: examined.size, parts: rows.length, reviewedParts: rows.filter(r => r.reviewed).length, proofAndDependencyCandidates: paired.size, counts, ...(process.argv.includes('--full') && { rows }) }, null, 2));
