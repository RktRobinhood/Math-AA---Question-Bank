// Reads the printed text of every archived exam question into data/question-text.json.
// Needs Tesseract 5 (`apt-get install tesseract-ocr`); it is not part of `npm run check`.
// Tesseract is held to one thread per image: several multi-threaded copies at once stall.
//   node scripts/ocr-questions.mjs            all questions (about ten minutes on four cores)
//   node scripts/ocr-questions.mjs <id> ...   only these questions, merged into the file
// Each question image is read line by line, and a line is given to the question's opening (the
// text before the first part) or to a part, using the part anchors the archive already holds.
// Text between one part's marks line "[n]" and the next part's label leads into the next part.
// OCR reads words well and mathematics badly: the text is for finding wording, not for display.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';

const require = createRequire(import.meta.url);
globalThis.window = {};
require('../assets/js/data.js');
const DATA = globalThis.window.AASL_DATA;
const OUT = new URL('../data/question-text.json', import.meta.url);
// Where each printed line sits on its image: [image, left, top, width, height, text], as fractions.
const LINES = new URL('../data/question-lines.json', import.meta.url);
const root = new URL('..', import.meta.url).pathname;

const tsv = file => new Promise((ok, fail) => execFile('tesseract', [root + file, '-', '--psm', '6', 'tsv'], { maxBuffer: 1 << 26, timeout: 120000, env: { ...process.env, OMP_THREAD_LIMIT: '1' } }, (e, out) => (e ? fail(e) : ok(out))));
// The lines of one image, top to bottom, each with its top as a fraction of the image height.
async function lines(file) {
  const rows = (await tsv(file)).split('\n').slice(1).map(r => r.split('\t'));
  const page = rows.find(r => r[0] === '1'), W = page ? Number(page[8]) : 1, H = page ? Number(page[9]) : 1;
  const by = new Map();
  for (const r of rows) {
    if (r[0] !== '5' || !r[11] || !r[11].trim() || Number(r[10]) < 0) continue;
    const key = `${r[2]}.${r[3]}.${r[4]}`;
    const x = Number(r[6]), y = Number(r[7]);
    if (!by.has(key)) by.set(key, { left: x, top: y, right: x, bottom: y, words: [] });
    const l = by.get(key);
    l.left = Math.min(l.left, x); l.top = Math.min(l.top, y); l.right = Math.max(l.right, x + Number(r[8])); l.bottom = Math.max(l.bottom, y + Number(r[9]));
    l.words.push(r[11]);
  }
  // Each line keeps its box as fractions of the image, for the selectable text layer.
  return [...by.values()].map(l => ({ y: l.top / H, box: [l.left / W, l.top / H, (l.right - l.left) / W, (l.bottom - l.top) / H], text: l.words.join(' ') })).sort((a, b) => a.y - b.y);
}
// The "[Maximum mark: 14]" header is dropped: it is not part of the question's wording.
const clean = t => t.replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' ').replace(/\[\s*Maximum\s+marks?\s*:?\s*\d+\s*\]/gi, '').replace(/\s+/g, ' ').trim();
async function read(q) {
  const parts = q.parts || [], pos = (image, y) => image + y;
  const starts = parts.map(p => (p.anchor ? pos(p.anchor.image, p.anchor.y) - 0.006 : null));
  const end = q.end ? pos(q.end.image, q.end.y) : Infinity;
  const buckets = parts.map(() => []), intro = [], boxes = [];
  let lead = false, last = -1, forced = -1;
  for (let im = 0; im < q.paperImages.length; im++) {
    for (const l of await lines(q.paperImages[im])) {
      const at = pos(im, l.y);
      if (at > end) continue;
      boxes.push([im, ...l.box.map(v => Math.round(v * 10000) / 10000), l.text.replace(/\s*\|\s*/g, ' ').trim()]);
      let k = -1;
      starts.forEach((s, i) => { if (s !== null && at >= s) k = i; });
      // An anchor can sit a line below the part's own "(a)": a line that opens with the next
      // part's letter, just above its anchor, starts that part.
      const j = parts.findIndex((p, i) => i > Math.max(k, forced) && p.label && l.text.startsWith(`(${p.label[0]})`));
      if (j >= 0 && starts[j] !== null && at >= starts[j] - 0.08 && (j === 0 || parts[j - 1].label[0] !== parts[j].label[0])) forced = j;
      k = Math.max(k, forced);
      // A question without lettered parts is one part: its text is the opening and the part alike.
      if (parts.length === 1 && !parts[0].label) k = 0;
      if (k !== last) { lead = false; last = k; }
      if (k < 0) { intro.push(l.text); continue; }
      (lead && k + 1 < parts.length ? buckets[k + 1] : buckets[k]).push(l.text);
      if (/\[\d{1,2}\]\s*$/.test(l.text)) lead = true;
    }
  }
  return { lines: boxes, intro: clean(intro.join(' ')), parts: parts.map((p, i) => ({ label: p.label || '', text: clean(buckets[i].join(' ')) })) };
}

const only = process.argv.slice(2);
const todo = DATA.questions.filter(q => q.paperImages && q.paperImages.length && (!only.length || only.includes(q.id)));
const found = existsSync(OUT) && only.length ? JSON.parse(readFileSync(OUT, 'utf8')).questions : {};
const boxesOf = existsSync(LINES) && only.length ? JSON.parse(readFileSync(LINES, 'utf8')).questions : {};
let next = 0, done = 0;
await Promise.all(Array.from({ length: Math.max(1, os.cpus().length) }, async () => {
  while (next < todo.length) {
    const q = todo[next++];
    const { lines: boxed, ...text } = await read(q);
    found[q.id] = text; boxesOf[q.id] = boxed;
    if (++done % 200 === 0) console.log(`${done} of ${todo.length}`);
  }
}));
const questions = Object.fromEntries(Object.keys(found).sort().map(id => [id, found[id]]));
writeFileSync(OUT, JSON.stringify({
  about: 'The printed text of each archived exam question, read from its images by OCR (scripts/ocr-questions.mjs, Tesseract 5). intro is the text before the first part; each part has the text from its label to the next. Words are reliable; mathematics, diagrams and tables are not. Used to find wording, never shown in place of the image. Not reviewed by a person.',
  questions }, null, 1) + '\n');
writeFileSync(LINES, '{\n"about": ' + JSON.stringify('Every printed line of each archived exam question with its place on the image, from the same OCR run as question-text.json: [image, left, top, width, height, text], positions as fractions of the image. The build lays the readable lines over the image as selectable text. Not reviewed by a person.')
  + ',\n"questions": {\n' + Object.keys(boxesOf).sort().map(id => JSON.stringify(id) + ': ' + JSON.stringify(boxesOf[id])).join(',\n') + '\n}}\n');
console.log(`Wrote the text of ${Object.keys(questions).length} questions.`);
