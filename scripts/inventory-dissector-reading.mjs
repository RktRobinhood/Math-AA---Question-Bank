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
const words = s => String(s ?? '').normalize('NFKC').toLowerCase().match(/[a-z][a-z-]+/g) || [];
const phrases = s => {
  const tokens = words(s);
  // A short complete label can be a giveaway even though it has no three-word span.
  if (tokens.length === 2) return new Set([tokens.join(' ')]);
  return new Set(tokens.slice(2).map((w, j) => [tokens[j], tokens[j + 1], w].join(' ')));
};
const contains = (haystack, phrase) => haystack.includes(' ' + phrase + ' ');
const wordIndex = s => ' ' + words(s).join(' ') + ' ';
function symbols(s) {
  const normalized = String(s ?? '').replace(/[−–]/g, '-').replace(/[×·]/g, '*')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '^' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))
    .replace(/\s*([=+*/^<>≤≥−-])\s*/g, '$1');
  return new Set((normalized.match(/[A-Za-z0-9.(][A-Za-z0-9.()=+*/^<>≤≥-]{4,}/g) || [])
    .filter(x => /[=<>≤≥]/.test(x) && /[0-9]/.test(x)));
}
function flags(card, source, caches) {
  const all = card.options.map(o => ({ right: card.correct.includes(o.id), words: wordIndex(o.label), phrases: phrases(o.label), math: symbols(o.label) }));
  const common = (piece, kind) => all.some(o => !o.right && (kind === 'math' ? o.math.has(piece) : contains(o.words, piece)));
  const right = all.filter(o => o.right);
  const hits = (index, kind) => right.some(o => [...o[kind === 'math' ? 'math' : 'phrases']]
    .some(piece => !common(piece, kind) && (kind === 'math' ? index.has(piece) : contains(index, piece))));
  const found = [];
  if (hits(caches?.words ?? wordIndex(source), 'words')) found.push('possible-source-echo');
  if (hits(wordIndex(card.prompt), 'words')) found.push('possible-prompt-echo');
  if (hits(caches?.math ?? symbols(source), 'math') || hits(symbols(card.prompt), 'math')) found.push('possible-symbolic-echo');
  if (card.proofTip || (card.reading && !card.reviewed && card.signal === 'show-that')) found.push('generic-proof-orientation');
  return found;
}
if (process.argv.includes('--self-test')) {
  const assert = (await import('node:assert/strict')).default;
  const card = (prompt, right, ...wrong) => ({ prompt, options: [right, ...wrong].map((label, id) => ({ id, label })), correct: [0] });
  assert.deepEqual(flags(card('Which approach fits?', 'geometric sequence', 'additive sequence'), 'This geometric sequence has terms.'), ['possible-source-echo']);
  assert.ok(flags(card('Which line fits? This is a geometric sequence.', 'geometric sequence', 'additive sequence'), '').includes('possible-prompt-echo'));
  assert.ok(flags(card('Which approach fits?', 'find a common multiplier', 'add a fixed amount'), 'find a common multiplier or add a fixed amount').includes('possible-source-echo'));
  assert.deepEqual(flags(card('Think about the common ratio.', 'multiply by the common ratio once', 'multiply by the common ratio twice', 'add the common ratio twice'), ''), []);
  assert.ok(flags(card('Which form?', '4x² + 9 = 0', '4x² + 3 = 0'), '4x^2+9=0').includes('possible-symbolic-echo'));
  assert.ok(flags({ ...card('What do you use?', 'A given fact', 'Copy the result'), reading: true, signal: 'show-that' }, '').includes('generic-proof-orientation'));
  console.log('Six reading-triage controls passed.');
  process.exit(0);
}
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
      const source = (raw?.intro || '') + ' ' + line;
      const caches = { words: wordIndex(source), math: symbols(source) };
      for (const spec of plan.filter(s => s.part === p.index)) {
        const seeds = ['skill', 'rule', 'plan', 'signal'].includes(spec.kind) ? [811, 17, 89] : [811];
        for (const seed of seeds) {
          const card = D.build(ctx, q, spec, scope, D.rng(seed));
          if (card.reviewed) row.reviewed = true;
          for (const finding of flags(card, source, caches)) flag(finding);
        }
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
