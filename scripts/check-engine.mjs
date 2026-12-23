#!/usr/bin/env node
// Automated checks for the practice engine. Exits non-zero on any failure.
//
//   node scripts/check-engine.mjs [--seeds 300] [--only <text in generator id>] [--jobs <n>] [--verbose]
//
// The full run is shared between processes, one per processor up to four (--jobs changes that):
// each checks its part of the generators (--part 0/4, 1/4, ...) and one more runs the tests
// (--part tests). Nothing is left out, and the run fails if any process does.
//
// For every generator, every level it offers, and --seeds seeds (300 unless told otherwise):
//   1 deterministic      the same request and seed give an identical question
//   2 verified           each answer is recomputed by the generator's independent verifier in
//                        a file of scripts/engine-checks/ (a generator with no verifier fails)
//   3 number quality     no NaN, undefined, Infinity, -0, "+ -", "1x", unsimplified fractions;
//                        no-calculator answers exact, calculator answers to 3 s.f. and not all "nice"
//   4 constraints        the verifier's require() conditions hold
//   5 renders            every string passes KaTeX with errors thrown
//   6 marking            mark() accepts the stored answer, rejects wrong ones; options distinct
//   7 marks              part marks sum to the question's marks and fit the level's range
//   8 graphs             every graph and figure gives SVG with finite coordinates inside the view box;
//                        figures are sound, with every label drawn clear of the lines; shaded regions show;
//                        wrong graph options differ visibly from the correct one
// Then: selection rules (scripted students), storage and migration, variants and worksheets.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { ROOT, ENGINE_DIR, ENGINE_FILES, generatorFiles, loadEngine, loadCatalogue, mergeFragments, checkPractice, browserCatalogue, coverageMarkdown, standaloneContext } from "./lib/practice-build.mjs";
import { makeTools, VerifyError } from "./engine-checks/tools.mjs";

const args = process.argv.slice(2);
const argOf = (flag, def) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : def);
const SEEDS = Number(argOf("--seeds", 300));
const ONLY = argOf("--only", null);
const VERBOSE = args.includes("--verbose");
const PART = argOf("--part", null), JOBS = Number(argOf("--jobs", Math.min(4, os.availableParallelism())));
if (!ONLY && !PART && JOBS > 1) {
  const run = (part) => new Promise((done) => {
    const child = spawn(process.execPath, [new URL(import.meta.url).pathname, ...args, "--part", part], { stdio: ["ignore", "pipe", "pipe"] });
    let text = "";
    child.stdout.on("data", (d) => (text += d));
    child.stderr.on("data", (d) => (text += d));
    child.on("error", (e) => { console.log(`---- part ${part} ----\n${e}`); done(false); });
    child.on("close", (code) => { console.log(`---- part ${part} ----\n${text.trimEnd()}`); done(code === 0); });
  });
  const results = await Promise.all(["tests", ...Array.from({ length: JOBS }, (_, i) => `${i}/${JOBS}`)].map(run));
  if (!results.every(Boolean)) { console.error("check-engine: FAILED (see the part above)"); process.exit(1); }
  console.log("check-engine: every part passed");
  process.exit(0);
}
const [PART_AT, PARTS] = PART && PART !== "tests" ? PART.split("/").map(Number) : [0, 1];
if (!(PARTS >= 1 && PART_AT >= 0 && PART_AT < PARTS)) throw new Error(`bad --part ${PART}`);

const E = loadEngine();
const T = makeTools(E);

// ---- KaTeX ---------------------------------------------------------------------
let katex = null;
try { katex = createRequire(import.meta.url)("katex"); } catch (_) {
  // not installed: fall back to the copy the site ships, if it is there
  const vendored = path.join(ROOT, "assets/vendor/katex/katex.min.js");
  try { if (fs.existsSync(vendored)) katex = createRequire(import.meta.url)(vendored); } catch (_e) { /* unusable */ }
}
if (!katex) {
  const line = "!".repeat(78);
  console.warn(`${line}\n!! KaTeX is not installed, so check 5 (every string renders) is SKIPPED.\n!! Run "npm install" (devDependency katex) to enable it. CI installs it and fails without it.\n${line}`);
  if (process.env.CI) { console.error("KaTeX is required in CI."); process.exit(1); }
}
const texCache = new Map();
function texError(src) {
  if (!katex) return null;
  if (texCache.has(src)) return texCache.get(src);
  let err = null;
  try { katex.renderToString(src, { throwOnError: true, strict: "error" }); } catch (e) { err = String(e.message || e).slice(0, 120); }
  if (texCache.size > 200000) texCache.clear();
  texCache.set(src, err);
  return err;
}

// ---- verifiers ---------------------------------------------------------------------
const verifiers = {}, morePartVerifiers = {};
const checkDir = path.join(ROOT, "scripts", "engine-checks");
// every .mjs file of the folder except the shared tools: topicN.mjs and any file added beside them
for (const f of fs.readdirSync(checkDir).filter((x) => x.endsWith(".mjs") && x !== "tools.mjs").sort()) {
  const mod = await import(pathToFileURL(path.join(checkDir, f)).href);
  for (const [id, fn] of Object.entries(mod.default || {})) {
    if (verifiers[id]) throw new Error(`verifier for ${id} defined twice (${f})`);
    verifiers[id] = fn;
  }
  // "more" verifies single parts beside the main verifier of the same generator
  for (const [id, fn] of Object.entries(mod.more || {})) {
    if (morePartVerifiers[id]) throw new Error(`extra verifier for ${id} defined twice (${f})`);
    morePartVerifiers[id] = fn;
  }
}

// ---- per-question checks ---------------------------------------------------------------------
const W = 320, H = 240;
// the largest extent of a figure, in its own units
function figureSpan(graph) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const see = (p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); };
  for (const sh of graph.shapes) {
    for (const k of ["at", "from", "to"]) if (Array.isArray(sh[k])) see(sh[k]);
    (sh.points || []).forEach(see);
    if (sh.centre) { see([sh.centre[0] - sh.radius, sh.centre[1] - sh.radius]); see([sh.centre[0] + sh.radius, sh.centre[1] + sh.radius]); }
  }
  return Math.max(x1 - x0, y1 - y0);
}
function svgProblems(graph) {
  const bad = [];
  let svg;
  try { svg = E.graph.toSVG(graph, { width: W, height: H }); } catch (e) { return ["toSVG threw: " + e.message]; }
  if (/NaN|Infinity|undefined/.test(svg)) bad.push("NaN/Infinity in SVG");
  const check = (x, y) => { if (!(x >= -0.01 && x <= W + 0.01 && y >= -0.01 && y <= H + 0.01)) bad.push(`point (${x}, ${y}) outside the view box`); };
  for (const mt of svg.matchAll(/ d="([^"]*)"/g)) {
    let x = 0, y = 0;
    for (const c of mt[1].matchAll(/([MLHV])\s*(-?[\d.]+)(?:[ ,](-?[\d.]+))?/g)) {
      if (c[1] === "H") x = Number(c[2]); else if (c[1] === "V") y = Number(c[2]); else { x = Number(c[2]); y = Number(c[3]); }
      check(x, y);
    }
  }
  for (const mt of svg.matchAll(/<(?:circle|text)[^>]*?\b(?:cx|x)="(-?[\d.]+)"[^>]*?\b(?:cy|y)="(-?[\d.]+)"/g)) check(Number(mt[1]), Number(mt[2]));
  if (graph.shapes) {
    // a figure: a sound description, something drawn, every label drawn and clear of the lines and
    // of the other labels, at each size the page uses
    if (graph.x || graph.functions) bad.push("a figure cannot also be a plot");
    if (!graph.alt) bad.push("figure has no alt text");
    if (!/class="qb-graph-shape"/.test(svg)) bad.push("the figure draws no shape");
    const wanted = graph.shapes.reduce((n, sh) => n + (sh.label ? 1 : 0) + (sh.type === "north" || sh.type === "text" ? 1 : 0) + (sh.labels || []).filter(Boolean).length + (sh.sides || []).filter(Boolean).length, 0);
    if (!wanted) bad.push("the figure has no labels");
    for (const [w, h] of [[W, H], [420, 320], [260, 200]]) {
      const info = E.graph.figureInfo(graph, { width: w, height: h });
      for (const b of info.problems) bad.push(`${b} (at ${w} by ${h})`);
      if (info.labels.length !== wanted) bad.push(`${wanted} labels described, ${info.labels.length} drawn`);
      for (const l of info.labels) if (!(l.x - l.w / 2 >= 0 && l.x + l.w / 2 <= w && l.y - l.h / 2 >= 0 && l.y + l.h / 2 <= h)) bad.push(`label "${l.text}" is cut off (at ${w} by ${h})`);
      if (info.scale * figureSpan(graph) < 0.3 * Math.min(w, h)) bad.push(`the figure is drawn very small (at ${w} by ${h})`);
    }
    if ((svg.match(/class="qb-graph-shade"/g) || []).length !== graph.shapes.filter((sh) => sh.fill).length) bad.push("a shaded shape is not drawn");
    return bad;
  }
  if ((graph.functions || []).length && !/class="qb-graph-curve/.test(svg)) bad.push("no curve is visible in the window");
  E.graph.pieces(graph).forEach((pieces, i) => { if (!pieces.length) bad.push(`function ${i} is not visible in the window`); });
  // shaded regions: each is drawn and covers a visible part of the window
  if (graph.regions) {
    if ((svg.match(/class="qb-graph-shade"/g) || []).length !== graph.regions.length) bad.push("a shaded region is not drawn");
    E.graph.regionOutlines(graph).forEach((pts, i) => {
      let area = 0;
      for (let k = 0; k < pts.length; k++) { const q = pts[(k + 1) % pts.length]; area += Math.abs(pts[k].x * q.y - q.x * pts[k].y) / 2; }
      const r = graph.regions[i];
      if (!(r.x[1] > r.x[0]) || r.x[0] < graph.x[0] - 1e-9 || r.x[1] > graph.x[1] + 1e-9) bad.push(`region ${i} is not inside the window`);
      if (!(area > 0.002 * (graph.x[1] - graph.x[0]) * (graph.y[1] - graph.y[0]))) bad.push(`region ${i} is too small to see`);
    });
  }
  return bad;
}

function checkQuestion(g, level, seed, stats) {
  const fails = [];
  const fail = (n, msg) => fails.push(`[${n}] ${msg}`);
  const req = { course: g.home, generator: g.id, level, seed };
  let q;
  try { q = E.make(req); } catch (e) { return [`[1] make() threw: ${e.message}`]; }
  // 1 deterministic
  if (JSON.stringify(q) !== JSON.stringify(E.make(req))) fail(1, "two calls with the same seed differ");
  try { if (JSON.stringify(E.make(q.request)) !== JSON.stringify(q) && E.generators({ course: q.course, type: q.type, unknown: q.unknown, representation: q.representation, format: q.format, level }).length === 1) fail(1, "question.request does not reproduce the question"); }
  catch (e) { fail(1, "question.request cannot be made: " + e.message); }
  if (q.level !== level || q.type !== g.type) fail(1, "level or type not carried through");

  // 7 marks
  const range = E.LEVELS[level].marks;
  if (q.parts.some((p) => !Number.isInteger(p.marks) || p.marks < 1)) fail(7, "a part has no marks");
  if (q.parts.reduce((s, p) => s + p.marks, 0) !== q.marks) fail(7, "part marks do not sum to the question's marks");
  if (q.marks < range[0] || q.marks > range[1]) fail(7, `${q.marks} marks is outside level ${level}'s range ${range[0]}-${range[1]}`);
  if (E.LEVELS[level].calculator === false && q.calculator) fail(7, "level 3 is Paper 1 style: no calculator");
  if (new Set(q.parts.map((p) => p.label)).size !== q.parts.length) fail(7, "part labels repeat");

  // 3 number quality, 5 renders
  for (const s of E.strings(q)) {
    if (typeof s.text !== "string" || !s.text.trim()) { fail(3, `${s.where}: empty`); continue; }
    for (const b of E.lintText(s.text, s.strict)) fail(3, `${s.where}: ${b} in "${s.text.slice(0, 80)}"`);
    for (const seg of E.segments(s.text)) if (seg.math) { const e = texError(seg.text); if (e) fail(5, `${s.where}: KaTeX: ${e} in "${seg.text.slice(0, 60)}"`); }
  }
  let needsThree = false;
  for (const p of q.parts) {
    if (!p.prompt) fail(3, `(${p.label}) has no prompt`);
    if (!p.working.length) fail(3, `(${p.label}) has no worked solution`);
    const a = p.answer;
    if (!a || !["number", "choice", "graph", "expression", "self"].includes(a.kind)) { fail(6, `(${p.label}) has no valid answer`); continue; }
    if (a.kind === "number") {
      if (!isFinite(a.value) || Object.is(a.value, -0)) fail(3, `(${p.label}) value is ${Object.is(a.value, -0) ? "-0" : a.value}`);
      const exact = a.tolerance === 0 || a.exact === true;
      if (!q.calculator && !exact) fail(3, `(${p.label}) a no-calculator answer must be exact`);
      if (q.calculator && !exact && a.sigfigs !== undefined && a.sigfigs !== 3) fail(3, `(${p.label}) calculator answers are given to 3 s.f.`);
      if (a.sigfigs === undefined && a.tolerance === undefined) fail(3, `(${p.label}) number answer needs tolerance or sigfigs`);
      if (Math.abs(a.value - Number(a.value.toPrecision(2))) > 1e-9 * Math.max(1, Math.abs(a.value))) needsThree = true;
    }
  }
  if (q.calculator && level === 4) { stats.p2++; if (!needsThree) stats.p2nice++; }

  // 6 marking round trip
  for (const p of q.parts) {
    const a = p.answer, mk = (r) => E.mark(q, p.label, r);
    if (a.kind === "number") {
      const tol = E.toleranceOf(a);
      if (!mk(a.value).correct) fail(6, `(${p.label}) the stored value is not accepted`);
      if (!mk(String(a.value)).correct) fail(6, `(${p.label}) the stored value typed as text is not accepted`);
      if (a.sigfigs && !mk(String(E.fmt.roundSf(a.value, a.sigfigs))).correct) fail(6, `(${p.label}) the value to ${a.sigfigs} s.f. is not accepted`);
      if (!mk(a.value + 0.9 * tol).correct || !mk(a.value - 0.9 * tol).correct) fail(6, `(${p.label}) a value inside the tolerance is rejected`);
      const out = Math.max(2.5 * tol, 1e-6 * Math.max(1, Math.abs(a.value)));
      if (mk(a.value + out).correct || mk(a.value - out).correct) fail(6, `(${p.label}) a value outside the tolerance is accepted`);
      if (mk("abc").correct || mk("").correct) fail(6, `(${p.label}) nonsense is accepted`);
      for (const mc of a.misconceptions || []) if (mk(mc.value).correct) fail(6, `(${p.label}) a misconception value is marked correct`);
    } else if (a.kind === "choice" || a.kind === "graph") {
      const n = a.options.length;
      if (n < 3) fail(6, `(${p.label}) fewer than three options`);
      if (!(a.correct >= 0 && a.correct < n)) fail(6, `(${p.label}) correct index out of range`);
      if (new Set(a.options.map((o) => JSON.stringify(o))).size !== n) fail(6, `(${p.label}) options are not distinct`);
      for (let i = 0; i < n; i++) if (mk(i).correct !== (i === a.correct)) fail(6, `(${p.label}) option ${i} is marked wrongly`);
      if (a.kind === "choice" && !mk(a.options[a.correct]).correct) fail(6, `(${p.label}) the correct option text is not accepted`);
      if (mk(n).correct || mk(-1).correct) fail(6, `(${p.label}) an option that does not exist is accepted`);
    } else if (a.kind === "expression") {
      if (!mk(a.source).correct) fail(6, `(${p.label}) the model expression is not accepted: ${a.source}`);
      const [l, r] = a.equation ? a.source.split("=") : [null, a.source.replace(/^[^=]*=/, "")];
      if (a.equation ? !mk(`3(${r}) = 3(${l})`).correct : !mk(`(2(${a.constant ? r.replace(/\+\s*C\s*$/, "") : r}))/2${a.constant ? " + C" : ""}`).correct) fail(6, `(${p.label}) an equivalent form is rejected`);
      if (mk(a.equation ? `${l} = ${r} + 1` : `(${r})*${1 + Math.max(0.001, 5 * (a.rel || 0))}${a.constant ? " + " + a.vars[0] : ""}`).correct || mk(a.equation ? `${l} = ${r} + ${a.vars[0]}` : `-(${r})`).correct) fail(6, `(${p.label}) a wrong expression is accepted`);
      if (!mk("abc?").invalid || !mk("").invalid) fail(6, `(${p.label}) nonsense is accepted`);
      if (E.algebra.preview(a.source, a).why) fail(6, `(${p.label}) the model expression has no preview`);
      else { const e = texError(E.algebra.preview(a.source, a).tex); if (e) fail(5, `(${p.label}) preview: KaTeX: ${e}`); }
    } else {
      if (!a.display) fail(6, `(${p.label}) a self-marked part needs a model answer`);
      if (!mk(true).correct || mk(false).correct) fail(6, `(${p.label}) self-marking does not follow the student's verdict`);
    }
  }

  // 8 graphs
  const graphs = [];
  if (q.graph) graphs.push(["question graph", q.graph]);
  for (const p of q.parts) if (p.answer.kind === "graph") p.answer.options.forEach((o, i) => graphs.push([`(${p.label}) option ${i}`, o]));
  for (const [where, gr] of graphs) for (const b of svgProblems(gr)) fail(8, `${where}: ${b}`);
  for (const p of q.parts) {
    if (p.answer.kind !== "graph") continue;
    const o = p.answer.options;
    for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
      if (!E.graph.distinct(o[i], o[j])) fail(8, `(${p.label}) options ${i} and ${j} look the same (difference ${E.graph.difference(o[i], o[j]).toFixed(3)})`);
    }
  }
  stats.graphs += graphs.length;

  // 2 verified independently, 4 constraints
  const v = verifiers[g.id];
  if (v) {
    let expected = null;
    try { expected = v(q, T); if (morePartVerifiers[g.id]) expected = { ...expected, ...morePartVerifiers[g.id](q, T) }; } catch (e) { fail(e instanceof VerifyError ? 4 : 2, `verifier: ${e.message}`); }
    if (expected) {
      for (const p of q.parts) {
        const a = p.answer, x = expected[p.label];
        if (a.kind === "self") { if (x !== undefined && a.value !== undefined && !T.close(x, a.value)) fail(2, `(${p.label}) self answer value ${a.value}, verifier ${x}`); continue; }
        if (x === undefined) { fail(2, `(${p.label}) is not verified`); continue; }
        if (a.kind === "number") {
          const val = typeof x === "number" ? x : x.value, tol = typeof x === "number" ? 1e-6 * Math.max(1, Math.abs(val)) : x.tol;
          if (!(Math.abs(val - a.value) <= tol)) fail(2, `(${p.label}) answer ${a.value}, verifier ${val}`);
        } else if (a.kind === "expression") {
          // the verifier gives a function of the letters; for an equation, one that is zero on its solutions
          const f = E.algebra.model(a).f, at = E.algebra.points(a, 9).map((pt) => [f({ C: 0, ...pt }), x(pt), pt]).filter(([u, w]) => Number.isFinite(u) && Number.isFinite(w));
          const top = at.reduce((b, r) => (Math.abs(r[0]) > Math.abs(b[0]) ? r : b), [0, 1]), k = a.equation ? top[1] / top[0] : 1, d = a.constant ? at[0][1] - at[0][0] : 0;
          const tol = (w) => Math.max(1e-5, a.rel || 0) * Math.max(1e-3, Math.abs(w), Math.abs(d));
          if (at.length < 5 || !at.every(([u, w]) => Math.abs(w - k * u - d) <= tol(w))) fail(2, `(${p.label}) expression ${a.source} disagrees with the verifier`);
        } else {
          let idx = x.index;
          if (x.optionValue !== undefined) {
            const hits = a.values.map((ov, i) => (JSON.stringify(ov) === JSON.stringify(x.optionValue) || (typeof ov === "number" && typeof x.optionValue === "number" && T.close(ov, x.optionValue)) ? i : -1)).filter((i) => i >= 0);
            idx = hits.length === 1 ? hits[0] : -1;
          }
          if (idx !== a.correct) fail(2, `(${p.label}) correct option ${a.correct}, verifier ${idx}`);
        }
        stats.verified++;
      }
    }
  }
  if (VERBOSE && seed === 1) console.log(JSON.stringify(q, null, 1));
  return fails;
}

// ---- run the generators ---------------------------------------------------------------------
const gens = PART === "tests" ? [] : E.registry.filter((g) => !ONLY || g.id.includes(ONLY)).filter((g, i) => i % PARTS === PART_AT);
let failedGens = 0, questions = 0;
const totals = { verified: 0, graphs: 0, p2: 0, p2nice: 0 };
const started = Date.now();
console.log(`Checking ${gens.length} generators x levels x ${SEEDS} seeds`);
for (const g of gens) {
  const problems = [];
  if (!verifiers[g.id]) problems.push("[2] no independent verifier in scripts/engine-checks/ (every generator needs one)");
  const before = T.asserts;
  for (const level of g.levels) {
    const stats = { verified: 0, graphs: 0, p2: 0, p2nice: 0 };
    const sigs = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const fails = checkQuestion(g, level, seed, stats);
      questions++;
      for (const f of fails) if (problems.length < 6 && !problems.some((p) => p.slice(0, 40) === `L${level} seed ${seed}: ${f}`.replace(/seed \d+/, "seed").slice(0, 40))) problems.push(`L${level} seed ${seed}: ${f}`);
      if (!fails.length) sigs.add(E.signature(E.make({ generator: g.id, level, seed, course: g.home })));
    }
    if (stats.p2 >= 100 && !g.niceOk && stats.p2nice / stats.p2 > 0.2) problems.push(`[3] L${level}: ${stats.p2nice} of ${stats.p2} Paper 2 style questions have only "nice" answers`);
    if (SEEDS >= 100 && sigs.size < 4 && !g.fixedPool) problems.push(`[3] L${level}: only ${sigs.size} different questions in ${SEEDS} seeds`);
    for (const k of Object.keys(totals)) totals[k] += stats[k];
  }
  if (problems.length) { failedGens++; console.log(`FAIL ${g.id} (levels ${g.levels.join(",")})\n       ${problems.join("\n       ")}`); }
  else if (VERBOSE) console.log(`ok   ${g.id} (levels ${g.levels.join(",")}; ${T.asserts - before} constraint checks)`);
}
const missing = Object.keys(verifiers).filter((id) => !E.generator(id));
if (missing.length && !ONLY) { failedGens++; console.log(`FAIL verifiers with no generator: ${missing.join(", ")}`); }
console.log(`Generators: ${gens.length - failedGens > 0 ? gens.length - failedGens : 0} passed, ${failedGens} failed; ${questions} questions made, ${totals.verified} answers verified independently, ${T.asserts} constraint checks, ${totals.graphs} graphs drawn, KaTeX ${katex ? `checked ${texCache.size} distinct strings` : "SKIPPED"} (${((Date.now() - started) / 1000).toFixed(1)} s)`);

// ---- selection, storage, variants, worksheet ---------------------------------------------------------------------
const tests = [];
const test = (name, fn) => { try { fn(); tests.push([name, null]); } catch (e) { if (process.env.QB_TRACE) console.error(e); tests.push([name, e.message || String(e)]); } };
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

if (!ONLY && (!PART || PART === "tests")) {
  const ctx = standaloneContext();
  const errors = [];
  const quiet = console.log; console.log = () => {};
  const practice = checkPractice({ ...ctx, errors });
  console.log = quiet;
  const QB = browserCatalogue(practice);
  E.useCatalogue(QB);
  const L = E.learner;
  const course = QB.course;
  const DAY = 86400000;
  const newLearner = (extra = {}) => {
    const clock = { t: 1800000000000 };
    const backend = L.memoryBackend();
    const lr = L.createLearner({ course, catalogue: QB, backend, now: () => clock.t, ...extra });
    return { lr, clock, backend };
  };
  const cov = E.coverage(course);
  const withGens = Object.keys(cov).filter((c) => cov[c].levels.some((l) => l >= 1 && l <= 4));
  const answer = (it, correct) => {
    // Answers through mark() where the question can be checked, so marking is exercised too.
    if (it.kind === "generated") {
      for (const p of it.question.parts) {
        const a = p.answer;
        const r = a.kind === "expression" ? (correct ? a.source : "0") : a.kind === "number" ? (correct ? a.value : a.value + 10 * E.toleranceOf(a) + 1) : a.kind === "self" ? correct : correct ? a.correct : (a.correct + 1) % a.options.length;
        assert(E.mark(it.question, p.label, r).correct === correct, `mark() disagreed with the scripted answer on ${it.question.id}`);
      }
    }
    return { correct, selfMarked: it.kind === "real", timeMs: 1000 };
  };

  test("catalogue and generators validate", () => assert(!errors.length, errors.slice(0, 3).join("; ")));

  test("quadratic modulus exercises cover both intersection counts and line directions", () => {
    const generator = "fn-ahl-modulus-equations/modulus-vs-quadratic/equation";
    const seen = new Map(), stems = new Set();
    for (let seed = 1; seed <= 512; seed++) {
      const q = E.make({ course: "aa-hl", generator, level: 4, seed });
      const outcome = q.parts[0].answer.value + "/" + q.params.slope;
      seen.set(outcome, (seen.get(outcome) || 0) + 1);
      stems.add(q.stem);
    }
    assert(seen.size === 4 && ["2/-1", "2/1", "4/-1", "4/1"].every(k => seen.get(k) >= 70), "modulus outcomes are missing or skewed: " + JSON.stringify([...seen]));
    assert(stems.size >= 90, "too few distinct modulus equations");
  });

  test("arch widths vary in Exam and Challenge without changing the assessed method", () => {
    const type = "fn-midterm-quadratic-profile";
    for (const [level, unknown, part] of [[4, "check-the-width-at-a-marked-height", 3], [5, "find-the-shared-access-width", 2]]) {
      const counts = new Map(), stems = new Set();
      for (let seed = 1; seed <= 512; seed++) {
        const q = E.make({ course: "aa-sl", generator: type + "/" + unknown + "/graph", level, seed });
        const width = q.parts[part].answer.value;
        counts.set(width, (counts.get(width) || 0) + 1);
        stems.add(q.stem + JSON.stringify(q.graph.points));
      }
      assert(counts.size === 2 && [2, 4].every(w => counts.get(w) >= 175), "arch width outcomes are missing or skewed: " + JSON.stringify([...counts]));
      assert(stems.size >= 45, "too few distinct arch profiles");
    }
  });

  test("quadratic records require both floor crossings and the marked height", () => {
    const generator = "fn-midterm-quadratic-profile/check-two-records-of-the-profile/graph";
    const seen = new Set(), positions = new Set();
    const value = ([a, b, c], x) => a + b * x + c * x * x;
    for (let seed = 1; seed <= 768; seed++) {
      const q = E.make({ course: "aa-sl", generator, level: 3, seed });
      const [left, right, , marked] = q.graph.points;
      const { values, correct } = q.parts[2].answer;
      const floor = p => value(p, left.x) === 0 && value(p, right.x) === 0;
      const height = p => value(p, marked.x) === marked.y;
      assert(values.filter(floor).length === 2, "floor crossings alone identify the correct model");
      assert(values.filter(height).length === 2, "the marked height alone identifies the correct model");
      assert(values.filter(p => floor(p) && height(p)).length === 1 && floor(values[correct]) && height(values[correct]), "both records must identify one correct model");
      seen.add(JSON.stringify(q.graph.points));
      positions.add(correct);
    }
    assert(seen.size === 64 && positions.size === 4, "quadratic practice lost profiles or answer positions");
  });

  test("composite graph questions do not give away other parts", () => {
    const type = "fn-midterm-graph-converter/";
    for (const [level, name] of [[2, "chain-two-graphs"], [3, "reverse-the-two-stage-converter"], [4, "check-a-recorded-pair"], [5, "choose-inputs-for-an-output-band"]]) {
      const tuples = new Set();
      for (let seed = 1; seed <= 512; seed++) {
        const q = E.make({ course: "aa-sl", generator: type + name + "/graph", level, seed });
        const { a, b, c } = q.params;
        const [solid, dashed] = q.graph.functions.map(s => s.fn.points);
        const f = x => solid[x][1], g = x => dashed[x][1];
        if (level === 2 || level === 4) {
          const undo = q.parts[1];
          assert(b !== f(a) && b !== a && g(b) !== a && b !== g(a), "inverse question cues the composite step");
          assert(undo.answer.value === b && undo.prompt.includes("(" + g(b) + ")"), "inverse prompt and plotted answer disagree");
        }
        if (level >= 3) {
          const back = q.parts[level === 5 ? 1 : 2];
          assert(c !== a, "forward and reverse tasks reuse one input");
          assert(back.answer.value === c && back.prompt.includes("=" + g(f(c)) + "$"), "reverse prompt and plotted answer disagree");
        }
        tuples.add(q.parts.map(p => p.answer.value).join("/"));
      }
      assert(tuples.size >= 24, "not enough composite answers at level " + level);
    }
  });

  test("Challenge converter bands require both endpoint readings", () => {
    const generator = "fn-midterm-graph-converter/choose-inputs-for-an-output-band/graph";
    const pairs = new Set(), widths = new Map();
    for (let seed = 1; seed <= 512; seed++) {
      const q = E.make({ course: "aa-sl", generator, level: 5, seed });
      const [f, g] = q.graph.functions.map(s => s.fn.points);
      const [low, high] = Array.from(q.parts[2].prompt.matchAll(/\$(-?\d+)\$/g), m => Number(m[1]));
      const allowed = f.filter(([, y]) => g[y] && g[y][1] >= low && g[y][1] <= high).map(([x]) => x);
      const a = allowed[0], b = allowed.at(-1), width = b-a;
      assert(allowed.length === width+1 && [1,2].includes(width), "missing allowed integer inputs or unsupported band shape");
      assert(q.parts[2].answer.value === a && q.parts[3].answer.value === b, "endpoint answers disagree with the plotted converters");
      pairs.add(a + "/" + b);
      widths.set(width, (widths.get(width) || 0) + 1);
    }
    assert(pairs.size === 6 && [1,2].every(w => widths.get(w) >= 175), "insufficient variation among the Challenge band endpoints");
  });

  test("domino Challenge repairs vary both counts and the forced partner", () => {
    const generator = "t1-v12-domino-parity/refute-balance-then-repair/graph";
    const pairs = new Map(), tuples = new Set(), boards = new Set(), positions = [0,0,0];
    for (let seed = 1; seed <= 768; seed++) {
      const q = E.make({ course: "aa-sl", generator, level: 5, seed });
      const [a,b,c] = q.parts.map(p=>p.answer);
      const key=b.value+"/"+c.value;
      pairs.set(key,(pairs.get(key)||0)+1);
      tuples.add(a.values[a.correct]+"/"+key);
      boards.add(q.params.shape);
      positions[a.correct]++;
    }
    assert(boards.size===6 && pairs.size===10 && pairs.has("1/1") && pairs.has("2/2"), "domino repairs lost a count case");
    assert(tuples.size===30 && positions.every(n=>n>=195&&n<=325), "domino repairs lost answer or position variety");
  });

  test("Challenge discriminants include zero roots that must be excluded", () => {
    const generator = "fn-midterm-parameter-parabolas/count-positive-intersections/equation";
    const zeroSettings=new Set(), counts=new Set();
    let boundaryCases=0;
    for(let seed=1;seed<=768;seed++){
      const q=E.make({course:"aa-sl",generator,level:5,seed});
      const {m,s,n,c0}=q.params, a=q.parts[3];
      let total=0, zero=0;
      for(let k=-n;k<=n+m+s;k++){
        const c=2*m*k+c0, d=k*k-c;
        if(d>0&&k-Math.sqrt(d)>0)total++;
        if(d>0&&c===0&&k>0){zero++;zeroSettings.add(k);}
      }
      assert(a.answer.value===total,"positive-root count differs from the actual roots");
      if(zero){
        boundaryCases++;
        assert(!E.mark(q,"d",total+zero).correct && a.working.some(line=>line.includes("One root is zero")),"zero-root case is not explicitly excluded");
      }
      counts.add(total);
    }
    assert(boundaryCases>=190&&boundaryCases<=320&&zeroSettings.size===2&&counts.size===7,"insufficient zero-root boundary or answer variety");
  });

  test("Three Pegs induction cannot be answered by copying the initial score", () => {
    const generator = "t1-v03-peg-score-proof/prove-the-total-score/graph", cases=new Set(), answers=new Set();
    for(let seed=1;seed<=768;seed++){
      const q=E.make({course:"aa-hl",generator,level:3,seed}), {s,c}=q.params, a=q.parts[0], b=q.parts[1];
      assert(a.answer.value===2*s+c&&!E.mark(q,"a",s).correct&&!E.mark(q,"a",s+c).correct,"the copied rule must predict a distinct score");
      assert(a.marks===1&&b.marks===4&&b.answer.kind==="self","the induction proof retains its four marks");
      cases.add(s+"/"+c);answers.add(a.answer.value);
    }
    assert(cases.size===40&&answers.size===16,"lost coefficient or answer variety");
  });

  test("rail drills cover all designed visible cases and answer outcomes", () => {
    const type = "t3-v10-rail-network-repair";
    for (const [level, unknown, caseCount, outcomes] of [
      [2, "join-two-rows-with-one-link", 9, ["2/6", "3/6", "4/6"]],
      [3, "enumerate-two-row-repairs", 16, ["1/0", "1/1", "2/1"]],
    ]) {
      const byOutcome = new Map(), visible = new Set();
      for (let seed = 1; seed <= 512; seed++) {
        const q = E.make({ course: "ai-hl", generator: type + "/" + unknown + "/graph", level, seed });
        visible.add(q.stem + "\n" + q.parts[1].prompt);
        const key = q.parts.map(p => p.answer.value).join("/");
        byOutcome.set(key, (byOutcome.get(key) || 0) + 1);
      }
      assert(visible.size === caseCount, "rail visible coverage changed: " + visible.size);
      assert(byOutcome.size === 3 && outcomes.every(k => byOutcome.get(k) >= 120), "rail answers fixed or skewed: " + JSON.stringify([...byOutcome]));
    }
  });

  // Guard repaired families against cosmetic rerolls. Use choice meaning, not option position.
  test("repaired generators vary the answers pupils solve for", () => {
    const cases = [
      ["aa-hl", "t1-v2-code-board/count-restricted-codes/table", 2, [6, 4], 8],
      ["ai-hl", "t1-w2-log-ratio-compare/log-ratio-compare/equation", 1, [8], 8],
      ["ai-sl", "t3-next20-campus-refill/nearest-station/graph", 2, [3, 3], 8],
      ["aa-sl", "fn-midterm-discriminant-plot/infer-the-number-of-intersections/graph", 2, [3, 3, 3], 18],
      ["aa-hl", "fn-scale-ahl-reciprocal-symmetry/reasoning/equation", 2, [25, 2], 30],
    ];
    const key = (answer) => {
      if (answer.kind === "choice") return answer.values[answer.correct] ?? answer.options[answer.correct];
      if (answer.kind === "number") return answer.exact || !answer.sigfigs ? answer.value : Number(answer.value.toPrecision(answer.sigfigs));
      throw new Error("Missing semantic key for answer kind " + answer.kind);
    };
    for (const [course, generator, level, minimumParts, minimumTuples] of cases) {
      const byPart = minimumParts.map(() => new Set());
      const tuples = new Set();
      for (let seed = 1; seed <= 256; seed++) {
        const { parts } = E.make({ course, generator, level, seed });
        assert(parts.length === byPart.length, generator + " changed its assessed parts; review variety targets");
        const values = parts.map((p, index) => {
          const value = key(p.answer);
          byPart[index].add(value);
          return value;
        });
        tuples.add(JSON.stringify(values));
      }
      assert(tuples.size >= minimumTuples, generator + ": only " + tuples.size + " distinct answer sets");
      byPart.forEach((s, i) => assert(s.size >= minimumParts[i], generator + ": part " + (i + 1) + " only has " + s.size + " distinct answers"));
    }
  });

  test("diagnostic code boards and network routes vary what must be inferred", () => {
    const codeKeys = new Set(), diagnostics = new Set(), routeKeys = new Set();
    for (let seed = 1; seed <= 256; seed++) {
      const code = E.make({ course: "aa-hl", generator: "t1-v2-code-board/choose-a-diagnostic-code-test/table", level: 5, seed });
      codeKeys.add(JSON.stringify(code.parts.slice(0, 2).map(p => p.answer.value)));
      diagnostics.add(code.params.diagnostic.length);
      const route = E.make({ course: "ai-hl", generator: "w3-graph-cycle-chord-route/reasoning/words", level: 3, seed });
      routeKeys.add(JSON.stringify([route.parts[0].answer.value, route.parts[3].answer.values[route.parts[3].answer.correct]]));
    }
    assert(codeKeys.size >= 12 && diagnostics.size === 3, "the code boards lost diagnostic variation");
    assert(routeKeys.size === 3, "the network routes lost an odd-degree or circuit outcome");
  });

  test("both rational families vary their horizontal asymptote", () => {
    const ids = ["fn-ahl-rational-quadratic/linear-over-quadratic-graph/graph", "fn-ahl-rational-quadratic/range-rational/equation"];
    for (const [i, generator] of ids.entries()) {
      const seen = new Set(Array.from({ length: 256 }, (_, seed) => E.make({ course: "aa-hl", generator, level: i === 0 ? 2 : 4, seed: seed + 1 }).parts[0].answer.value));
      assert(seen.size === 7, generator + " lost horizontal asymptote variety");
    }

  });

  test("one-sided flow estimates vary which claims are guaranteed", () => {
    const generator = "t5-ai-trapezoidal/flow-limit-from-one-sided-estimate/words";
    for (const course of ["ai-sl","ai-hl"]) {
      const sets = new Set(Array.from({length: 400}, (_, i) => E.make({course,generator,level:4,seed:i+1}).parts.map(p => p.answer.values[p.answer.correct]).join("/")));
      assert(sets.size >= 28, course + " lost variation in which bounds guarantee a target");
    }
  });

  test("model limits and divisibility can reach different mathematical decisions", () => {
    const cases = [
      ["ai-sl","w5-fn-in-range-unphysical-model/reasoning/words",3],
      ["ai-hl","w5-fn-in-range-unphysical-model/reasoning/words",3],
      ["aa-sl","w4-t1-divisibility-condition/reasoning/equation",2],
      ["aa-hl","w4-t1-divisibility-condition/reasoning/equation",2],
    ];
    for (const [course,generator,count] of cases) {
      const sets = new Set(Array.from({length: 256}, (_, i) => {
        const {answer} = E.make({course,generator,level:1,seed:i+1}).parts[0];
        return answer.values[answer.correct];
      }));
      assert(sets.size === count, course + " lost actual decisions in " + generator);
    }
  });

  test("a proposed edge changes the actual Euler and Hamilton answers across diagrams", () => {
    const generator = "t3-ai-graph-algorithms/add-one-edge-route-tests/diagram";
    const choices = p => p.answer.values[p.answer.correct];
    const tuples = new Set(Array.from({length: 256}, (_, i) => {
      const {parts} = E.make({course:"ai-hl", generator, level:4, seed:i+1});
      return [choices(parts[0]), parts[1].answer.value, choices(parts[2]), parts[3].answer.value].join("/");
    }));
    assert(tuples.size === 6 && tuples.has("euler-only/2/no/4") && tuples.has("trail-only/4/yes/6"),
      "Network diagrams lost meaningful answer variation");
  });

  test("normal rule estimates vary intervals rather than only measurements", () => {
    const generator = "t4-normal-properties/empirical-count/words";
    for (const course of ["aa-sl","aa-hl"]) {
      const sets = new Set(Array.from({length: 384}, (_, i) =>
        E.make({course,generator,level:2,seed:i+1}).parts.map(p => p.answer.value).join("/")));
      assert(sets.size === 40, course+" lost central interval, tail or sample-count variety");
    }
  });

  test("inflexion evidence varies both stationarity and concavity", () => {
    const generator = "t5-ext-curve-sign-evidence/audit-inflexion-claim/words";
    for (const course of ["aa-sl","aa-hl"]) {
      const sets = new Set(Array.from({length: 256}, (_, i) =>
        E.make({course,generator,level:2,seed:i+1}).parts.map(({answer}) => answer.values[answer.correct]).join("/")));
      assert(sets.size === 4 && sets.has("true/no-inflexion") && sets.has("true/stationary") &&
        sets.has("false/no-inflexion") && sets.has("false/nonstationary"), course+" lost a valid case");
    }
  });

  test("temperature rates vary direction and whether the change speeds up", () => {
    const generator = "t5-ext-context-rate/interpret-cooling-curvature/words";
    for (const course of ["aa-sl","aa-hl"]) {
      const sets = new Set(), pairs = new Set();
      for (let seed=1; seed<=384; seed++) {
        const [a,b]=E.make({course,generator,level:2,seed}).parts;
        const key=b.answer.values[b.answer.correct];
        sets.add(key); pairs.add(a.answer.value+"/"+key);
      }
      assert(sets.size===4 && pairs.size===54, course+" lost meaningful temperature rate variation");
    }
  });

  test("restricted rows vary both adjacency and end conditions", () => {
    const sets = new Set(Array.from({length: 256}, (_, i) =>
      E.make({course:"aa-hl",generator:"t1-ahl-counting/together/words",level:3,seed:i+1}).parts.map(({answer}) => answer.value).join("/")));
    assert(sets.size === 24, "expected all 24 restricted-row answer tuples");
  });

  test("gradient vertices can mark both stationary and non-stationary inflexions", () => {
    const generator = "t5-ext-derivative-trends/gradient-graph-vertex/graph";
    for (const course of ["aa-sl","aa-hl"]) {
      const sets = new Set(Array.from({length: 384}, (_, i) => {
        const {parts:p}=E.make({course,generator,level:2,seed:i+1});
        return [p[0].answer.value,p[1].answer.values[p[1].answer.correct]].join("/");
      }));
      assert(sets.size === 18, course+" lost answer diversity");
    }
  });

  test("slant floor varies angle and horizontal projection", () => {
    const generator = "t3-scale-slant-floor/solve/words";
    for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
      const sets = new Set(Array.from({length: 384}, (_, i) =>
        E.make({course,generator,level:2,seed:i+1}).parts.map(p=>p.answer.value).join("/")));
      assert(sets.size === 33, course+" lost answer diversity");
    }
  });

  test("normal timer questions vary scores, probabilities and timer direction", () => {
    const generator = "t4-next20-ghost-trial/set-one-track-cutoff/table";
    for (const course of ["ai-sl","ai-hl"]) {
      const questions=Array.from({length:384},(_,i)=>E.make({course,generator,level:3,seed:i+1}));
      const sets=new Set(questions.map(q=>q.parts.map(p=>p.answer.value).join("/")));
      assert(sets.size>=120 && new Set(questions.map(q=>q.parts[0].answer.value)).size===4 &&
        new Set(questions.map(q=>q.parts[1].answer.value)).size===4 &&
        new Set(questions.map(q=>Math.sign(q.params.z1-q.params.z0))).size===2,course+" lost substantive answer variation");
    }
  });

  test("short graph walks vary the two-step count across zero, one and two", () => {
    const generator = "t3-ai-adjacency-walks/count-walks/diagram", frequency = [0, 0, 0], diagrams = new Set();
    for (let seed = 1; seed <= 768; seed++) {
      const q = E.make({ course: "ai-hl", generator, level: 2, seed });
      const n = q.parts[0].answer.value;
      assert(Number.isInteger(n) && n >= 0 && n <= 2 && q.parts[1].answer.value >= 2, "short-walk route left its designed answer cases");
      frequency[n]++;
      diagrams.add(JSON.stringify(q.graph));
    }
    assert(frequency.every(n => n >= 210 && n <= 300), "one two-step walk answer dominated the varied input");
    assert(diagrams.size >= 24, "not enough different graph inputs");
  });

  test("product and quotient log laws cover all designed answer cases", () => {
    const generator = "t1-log-laws/value-hidden/equation";
    for (const course of ["aa-sl", "aa-hl"]) {
      const pairs = new Map(), bases = new Set();
      for (let seed = 1; seed <= 768; seed++) {
        const q = E.make({ course, generator, level: 2, seed });
        const [a, b] = q.parts.map(p => p.answer.value), key = [a, b].join("/");
        pairs.set(key, (pairs.get(key) || 0) + 1);
        bases.add([q.params.b, a, b].join("/"));
      }
      T.require(pairs.size === 9 && [...pairs.values()].every(n => n >= 55 && n <= 120), course + " all nine answer pairs are well represented");
      T.require(bases.size === 44, course + " all 44 legal base and exponent branches appear");
    }
  });
  test("disabled-input range varies the number of retained outputs", () => {
    const generator="w6-fn-blocked-input-range-gaps/reasoning/table";
    for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
      const counts=new Map(), answers=new Set();
      for(let seed=1;seed<=384;seed++){
        const q=E.make({course,generator,level:2,seed});
        const [count,minimum]=q.parts.map(part=>part.answer.value);
        counts.set(count,(counts.get(count)||0)+1);
        answers.add(count+"/"+minimum);
      }
      T.require(counts.size===3&&[2,3,4].every(n=>counts.get(n)>=95&&counts.get(n)<=160),course+" retained counts are all well represented");
      T.require(answers.size>=55,course+" keeps varied pairs of graded answers");
    }
  });
  test("chi independence varies table dimensions and both significance decisions", () => {
    const generator = "t4-scale-chi-decision-changed-level/chi-decision-changed-level/table";
    for (const course of ["ai-sl","ai-hl"]) {
      const decisions = new Set(), combinations = new Set();
      for(let seed=1;seed<=384;seed++){
        const q=E.make({course,generator,level:4,seed}), p=q.params.p;
        const key=q.parts[2].answer.options[q.parts[2].answer.correct];
        decisions.add(key);
        combinations.add(q.parts[1].answer.value+"/"+key);
        assert(key.includes(p<.01?"at both":p<.05?"at the lower level; reject":"at either"),"wrong follow-up conclusion");
      }
      assert(decisions.size===3 && combinations.size===9,course+" lost decision variety");
    }
  });

  test("typed algebra: equivalent forms are right, near misses are wrong, unreadable input is not marked", () => {
    const cases = [
      [["\\dfrac{2x}{5} - 12x^{-4}", ["x"]], ["2x/5-12x^-4", "f'(x) = 0.4x - 12/x^4", "(2x^5-60)/(5x^4)"], ["2x/5-12x^4", "2x/5"], ["2y/5", "2x/5-", "(2x/5"]],
      [["-\\dfrac{x\\cos(kx)}{k}+\\dfrac{\\sin(kx)}{k^{2}}+C", ["x", "k"], { constant: true }], ["sin(kx)/k^2 - x cos(kx)/k + c"], ["sin(kx)/k^2 - x cos(kx)/k", "sin(kx)/k^2 + x cos(kx)/k + C"], []],
      [["7x+6y=85", ["x", "y"], { equation: true }], ["y=(85-7x)/6", "14x+12y=170"], ["7x+6y=84", "0=0"], ["7x+6y"]],
      [["-\\dfrac{k}{h-8}", ["h", "k"], { ranges: { h: [9, 17] } }], ["k/(8-h)", "dh/dt = -k/(h-8)"], ["-k/h-8"], []],
    ];
    for (const [args, right, wrong, unreadable] of cases) {
      const question = { id: "typed-algebra", parts: [{ label: "a", answer: E.ans.expr(...args) }] };
      for (const x of right) assert(E.mark(question, "a", x).correct, "equivalent form refused: " + x);
      for (const x of wrong) { const m = E.mark(question, "a", x); assert(!m.correct && !m.invalid, "a wrong form was not marked wrong: " + x); }
      for (const x of unreadable) { const m = E.mark(question, "a", x); assert(m.invalid && m.why, "unreadable input was marked: " + x); }
    }
    const missing = E.mark({ id: "c", parts: [{ label: "a", answer: E.ans.expr("x^2+C", ["x"], { constant: true }) }] }, "a", "x^2");
    assert(!missing.correct && /constant/.test(missing.misconception), "a missing constant of integration is not explained");
    assert(E.algebra.preview("e^(-t/5)", E.ans.expr("t", ["t"])).tex.includes("\\frac"), "no preview");
  });

  test("fixed choices: options are shuffled per question, and the same for the same question", () => {
    const id = "t1-w2-third-report-check/third-report-check/equation", places = new Set();
    for (let seed = 1; seed <= 40; seed++) {
      const make = () => E.make({ course: "aa-hl", generator: id, level: E.generator(id).levels[0], seed }).parts.find((p) => p.answer.kind === "choice").answer;
      assert(JSON.stringify(make()) === JSON.stringify(make()), "the order changed for the same seed");
      places.add(make().correct);
    }
    assert(places.size === 3, "the right answer is not spread over the options");
  });

  test("signature: new options, a new table or a new graph make a new question; a new option order does not", () => {
    const q = E.make({ course: "aa-sl", generator: "t5-vary-signs-at-a-point/signs-of-both-derivatives/graph", level: 1, seed: 3 }), copy = () => JSON.parse(JSON.stringify(q));
    const base = E.signature(q), moved = copy(), other = copy(), graph = copy();
    const a = moved.parts.find((p) => p.answer.kind === "choice").answer;
    a.options.reverse(); a.correct = a.options.length - 1 - a.correct;
    other.parts.find((p) => p.answer.kind === "choice").answer.options[0] += ".";
    graph.graph.x = [graph.graph.x[0], graph.graph.x[1] + 1];
    assert(E.signature(moved) === base, "the order of the options changes the signature");
    assert(E.signature(other) !== base && E.signature(graph) !== base, "a different question has the same signature");
  });

  test("scientific notation: base-ten numbers grade without evaluating expressions", () => {
    const question = { id: "scientific-input-test", parts: [{ label: "a", answer: E.ans.sf(-2.4e-6) }] };
    for (const response of ["-2.4e-6", "−2,4 × 10^−6", "-2.4x10^(-6)", "-0.0000024"]) {
      assert(E.mark(question, "a", response).correct, "valid input rejected: " + response);
    }
    const wrong = E.mark(question, "a", "-2.4e-5");
    assert(!wrong.correct && !wrong.invalid, "an incorrect exponent should be graded, not called invalid");
    for (const response of ["2e3+2", "2x9^3", "2x10^(-6", "1e700", "1e-9999"]) {
      assert(E.mark(question, "a", response).invalid, "unsupported input accepted: " + response);
    }
  });

  test("always-correct student climbs to the exam rung", () => {
    assert(withGens.length > 0, "no subtopic has generators");
    const scope = withGens.filter((c) => c.startsWith("2.")).slice(0, 4);
    const { lr, clock } = newLearner();
    const seenSeeds = new Set(), levelsSeen = {};
    let lastType = null, repeats = 0, steps = 0;
    for (; steps < 400; steps++) {
      if (lr.summary(scope).every((r) => r.status === "exam")) break;
      const it = lr.next(scope);
      assert(it.kind !== "none", "next() returned nothing: " + it.why);
      assert(scope.includes(it.unit), "question outside the scope");
      if (it.kind === "generated") {
        assert(!seenSeeds.has(String(it.question.seed)), "a seed was repeated");
        seenSeeds.add(String(it.question.seed));
        if (it.type === lastType) repeats++;
        (levelsSeen[it.unit] = levelsSeen[it.unit] || new Set()).add(it.level);
      }
      lastType = it.kind === "generated" ? it.type : null;
      const { change } = lr.record(it, answer(it, true));
      if (change) assert(typeof lr.explain(change) === "string" && lr.explain(change).length > 5 && !/[{}]/.test(lr.explain(change)), "a level change has no plain-words message");
      clock.t += 60000;
    }
    const sum = lr.summary(scope);
    assert(sum.every((r) => r.status === "exam"), `after ${steps} correct answers not every subtopic is at the exam rung: ${sum.map((r) => r.code + ":" + r.status + ":" + r.level).join(" ")}`);
    // Every level from 2 to 4, in turn. A Challenge, offered once a subtopic is Exam Ready, is not a step of the climb.
    for (const c of scope) assert(cov[c].levels.filter((l) => l >= 2 && l <= 4).every((l) => levelsSeen[c].has(l)) && !levelsSeen[c].has(1), `subtopic ${c} skipped a level on the way up`);
    assert(repeats <= steps / 5, `the same question type came twice in a row ${repeats} times in ${steps}`);
    // At the exam rung: mostly exam-level exercises, with a self-marked past-paper question now and then.
    const served = [];
    for (let i = 0; i < 24; i++) { const it = lr.next(scope); served.push(it); lr.record(it, answer(it, true)); clock.t += 60000; }
    const reals = served.filter((it) => it.kind === "real");
    assert(reals.length >= 2 && reals.length <= 5, `the exam rung served ${reals.length} real questions in 24`);
    assert(reals.every((it) => it.reason === "exam" && /^aa-sl-\d{4}/.test(it.questionId)), "a wrong real question at the exam rung");
    assert(served.every((it) => it.kind === "real" || it.level >= 2), "an exam-rung exercise below level 2");
  });

  test("reviews come due after 3, 7 and 14 days; a miss drops one level", () => {
    const code = withGens.find((c) => c.startsWith("2."));
    const { lr, clock } = newLearner();
    for (let i = 0; i < 50 && lr.summary([code])[0].status !== "exam"; i++) lr.record(lr.next([code]), { correct: true });
    assert(lr.summary([code])[0].status === "exam", "did not reach the exam rung");
    assert(lr.next([code]).reason === "exam", "a review was served before it was due");
    for (const [i, days] of [3, 7, 14].entries()) {
      clock.t += days * DAY - 1000;
      assert(lr.summary([code])[0].status === "exam", `review ${i + 1} due early`);
      clock.t += 2000;
      assert(lr.summary([code])[0].status === "review-due", `review ${i + 1} not due after ${days} days`);
      const it = lr.next([code]);
      assert(it.reason === "review", `review ${i + 1} not served`);
      const { change } = lr.record(it, { correct: true });
      assert(change.kind === "review-passed", "review pass not reported");
    }
    assert(lr.state.courses[course].units[code].nextReview === null, "reviews continue after the last one");
    // a second learner misses the first review
    const b = newLearner();
    for (let i = 0; i < 50 && b.lr.summary([code])[0].status !== "exam"; i++) b.lr.record(b.lr.next([code]), { correct: true });
    b.clock.t += 3 * DAY + 1000;
    const it = b.lr.next([code]);
    const { change } = b.lr.record(it, { correct: false });
    const top = Math.max(...cov[code].levels.filter((l) => l <= 4));
    assert(change.kind === "review-missed" && b.lr.summary([code])[0].level === top, "a missed review did not drop to the top generated level");
  });

  test("one missed review retains Challenge eligibility until weighted mastery drops", () => {
    const { lr, clock, backend } = newLearner();
    const form = E.generators({course, level: 5}).find(g =>
      withGens.includes(g.syllabus[0]) && lr.summary([g.syllabus[0]])[0].hasReal);
    assert(form, "need a Challenge whose primary subtopic has generated and real questions");
    const scope = form.syllabus, code = scope[0];
    lr.summary(scope); // initialise this course before seeding the persisted fixture
    const c = lr.state.courses[course];
    for (const k of scope) {
      c.units[k] = {level: 4, rung: "exam", started: true, mastery: {rank: 5},
        nextReview: k === code ? clock.t : null, reviewStage: 0, recent: [],
        refresh: null, lastSeen: 0, realSeen: [], attempts: 8, correct: 7};
    }
    const review = lr.next(scope);
    assert(review.kind === "real" && review.reason === "review", "due review should come before the first Challenge");
    const {change} = lr.record(review, {correct: false});
    assert(change?.kind === "review-missed" && !/back to level/i.test(change.message), "recovery must not claim a rank drop");
    const reloaded = L.createLearner({course, catalogue: QB, backend, now: () => clock.t});
    const row = reloaded.summary([code])[0];
    assert(row.milestone === 5 && row.status === "level", "expected preserved Exam Ready rank and targeted recovery on reload");
    assert(reloaded.next(scope, {levels: [5]}).level === 5, "manual Challenge must still be available after the review");
    const adaptive = reloaded.next(scope);
    assert(adaptive.reason === "synoptic" && adaptive.level === 5 && adaptive.question.syllabus.includes(code), "the still-ready topic must remain eligible in Adapt");
    const recovery = reloaded.next(scope);
    assert(recovery.reason === "progress" && recovery.unit === code && recovery.level < 5, "Challenge spacing must leave room for targeted recovery");
    reloaded.record(recovery, {correct: false});
    const state = reloaded.state.courses[course];
    state.sinceSynoptic = L.CONFIG.synopticEvery;
    assert(reloaded.summary([code])[0].milestone === 4, "a second consecutive miss should lower weighted mastery");
    const next = reloaded.next(scope);
    assert(next.reason !== "synoptic" || !next.question.syllabus.includes(code), "falling below Exam Ready must remove adaptive Challenge eligibility");
    assert(reloaded.next(scope, {levels: [5]}).level === 5, "manual Challenge remains available below Exam Ready");
  });

  test("always-wrong student descends to prerequisites and stops there", () => {
    // a subtopic whose prerequisites have generators
    const { lr: probe } = newLearner();
    const code = withGens.find((c) => c.startsWith("2.") && probe.prerequisites(c).length > 0);
    assert(code, "no Topic 2 subtopic has prerequisites with generators");
    const { lr, clock } = newLearner();
    const kinds = [];
    let steps = 0;
    for (; steps < 60; steps++) {
      const it = lr.next([code]);
      assert(it.kind === "generated", "expected generated questions on the way down");
      const { change } = lr.record(it, answer(it, false));
      if (change) kinds.push(change.kind);
      clock.t += 60000;
    }
    const lowest = cov[code].levels.filter((l) => l >= 1 && l <= 4)[0];
    assert(kinds.includes("refresh-start"), "never routed to prerequisites: " + kinds.join(","));
    assert(kinds.filter((k) => k === "refresh-start").length === 1, "prerequisites were queued more than once");
    assert(!kinds.includes("up") && !kinds.includes("exam-reached"), "moved up on wrong answers");
    const row = lr.summary([code])[0];
    assert(row.status === "refresh", "did not stay in the refresher: " + row.status);
    const u = lr.state.courses[course].units[code];
    assert(u.level === lowest, `refresher started above the lowest level (${u.level} vs ${lowest})`);
    // it stops there: the queue does not grow, and every further question is a prerequisite one
    const queued = JSON.stringify(u.refresh.items.map((x) => x.id));
    for (let i = 0; i < 20; i++) {
      const it = lr.next([code]);
      assert(lr.summary([code])[0].status === "refresh" && it.unit === code, "left the refresher while still getting it wrong");
      assert(it.refreshFor === code || it.level <= Math.max(2, lowest), "neither a prerequisite question nor an easy one on the subtopic");
      lr.record(it, answer(it, false));
    }
    assert(JSON.stringify(u.refresh.items.map((x) => x.id)) === queued, "the prerequisite queue changed while failing");
    const msg = lr.config.messages["refresh-start"];
    assert(/refresh/i.test(msg), "no refresh message");
    // and it comes back: two in a row on each prerequisite returns to the subtopic at its lowest level
    let back = null;
    for (let i = 0; i < 60 && !back; i++) { const it = lr.next([code]); const { change } = lr.record(it, answer(it, true)); if (change && change.kind === "refresh-done") back = change; }
    assert(back && lr.summary([code])[0].status === "level" && lr.summary([code])[0].level <= lowest + 1, "did not return to the subtopic after the refresher");
  });

  test("subtopics with no generator are served real questions, short to long", () => {
    const statements = QB.statements[course].map((s) => s.code);
    const noGen = statements.filter((c) => !withGens.includes(c));
    for (const c of statements) assert((QB.real[course][c] || []).length > 0, `subtopic ${c} has no real questions`);
    if (!noGen.length) return;
    const code = noGen[0];
    const { lr } = newLearner();
    const list = QB.real[course][code];
    const main = list.filter((r) => r[2] >= 50);
    for (let i = 1; i < main.length; i++) assert(main[i - 1][1] <= main[i][1], "main real questions are not ordered short to long");
    const served = [];
    for (let i = 0; i < Math.min(5, list.length); i++) {
      const it = lr.next([code]);
      assert(it.kind === "real" && it.reason === "real-only", "expected a real question for " + code);
      served.push(it.questionId);
      lr.record(it, { correct: i % 2 === 0, selfMarked: true });
    }
    assert(JSON.stringify(served) === JSON.stringify(list.slice(0, served.length).map((r) => r[0])), "real questions are not served in list order");
    assert(lr.summary([code])[0].status === "real-only", "summary does not say real-only");
    assert(lr.next([]).kind === "none" && lr.next(["99.9"]).kind === "none", "an empty or unknown scope should give nothing");
  });

  test("a real-questions-only subtopic rests after two right, so it does not crowd out the scope", () => {
    const noGen = QB.statements[course].map((s) => s.code).filter((c) => !withGens.includes(c));
    if (!noGen.length || !withGens.length) return;
    const { lr } = newLearner();
    const scope = [noGen[0], withGens[0]];
    let realServed = 0;
    // While the other subtopic still has levels to climb, the resting one is left alone.
    for (let i = 0; i < 30 && lr.summary([withGens[0]])[0].level !== "exam"; i++) {
      const it = lr.next(scope);
      if (it.unit === noGen[0]) realServed++;
      lr.record(it, { correct: true, selfMarked: it.kind === "real" });
    }
    assert(realServed <= 3, `the real-only subtopic was served ${realServed} times while other work remained`);
    assert(/Next check|Secure/.test(lr.summary([noGen[0]])[0].next), "summary does not say the real-only subtopic is resting");
  });

  test("every subtopic of the course can be practised", () => {
    const { lr } = newLearner();
    for (const s of QB.statements[course]) {
      const it = lr.next([s.code]);
      assert(it.kind === "generated" || it.kind === "real", `nothing to practise for ${s.code}`);
    }
  });

  // ---- all four courses ----
  const COURSES = Object.keys(QB.statements);
  const learnerFor = (c, extra = {}) => {
    const clock = { t: 1800000000000 };
    const backend = extra.backend || L.memoryBackend();
    return { lr: L.createLearner({ course: c, catalogue: QB, now: () => clock.t, ...extra, backend }), clock, backend };
  };

  test("refreshers: every subtopic has one, it is short, and it asks in a different way each time", () => {
    for (const c of Object.keys(QB.statements)) for (const { code } of QB.statements[c]) {
      const store = L.createStore({ getItem: () => null, setItem: () => {}, removeItem: () => {} });
      let t = 1e12, inside = false, asked = [], message = "";
      const lr = L.createLearner({ course: c, catalogue: QB, store, now: () => (t += 60000) });
      for (let i = 0; i < 60; i++) {
        const it = lr.next([code]);
        if (it.kind !== "generated") break;
        if (inside) asked.push(it.question.generator);
        const { change } = lr.record(it, { correct: inside });
        if (change && change.kind === "refresh-start") { inside = true; message = change.message; }
        if (change && change.kind === "refresh-done") { inside = false; break; }
      }
      assert(asked.length && !inside, `${c} ${code}: no refresher, or one that does not end`);
      assert(asked.length <= lr.config.refreshRight + 1, `${c} ${code}: ${asked.length} questions in a refresher answered right`);
      assert(new Set(asked).size === asked.length, `${c} ${code}: a refresher asks the same way twice`);
      assert(message.length < 200, `${c} ${code}: the refresher message is too long: ${message}`);
    }
  });

  test("borrowed questions do not mislead: no needless refreshers, steady Exam Ready, reviews at exam level", () => {
    for (const c of COURSES) {
      let refreshers = 0, drops = 0, reviews = 0, asked = 0;
      for (const st of QB.statements[c]) {
        if (!E.generators({ course: c, syllabus: st.code, primary: true, level: 1 }).length) continue;
        // right at level 1, wrong above it: placed correctly, so nothing to refresh
        const a = learnerFor(c);
        for (let i = 0; i < 40; i++) {
          const it = a.lr.next([st.code]), { change } = a.lr.record(it, { correct: it.level <= 1, selfMarked: it.kind === "real" });
          if (change?.kind === "refresh-start") refreshers++;
          a.clock.t += 60000;
        }
        // right nine times in ten, with a review due after every fifteenth question
        const b = learnerFor(c); let rank = 0;
        for (let i = 0; i < 75; i++) {
          if (i % 15 === 14) b.clock.t += 15 * DAY;
          const it = b.lr.next([st.code]);
          if (it.reason === "review") { reviews++; assert(it.level === "exam" || it.level >= 3, `${c} ${st.code}: a review at level ${it.level}`); }
          b.lr.record(it, { correct: i < 12 || i % 10 !== 3, selfMarked: it.kind === "real" });
          const now = b.lr.summary([st.code])[0].milestone;
          if (rank >= 5 && now < 5) drops++;
          rank = now; asked++; b.clock.t += 60000;
        }
      }
      assert(refreshers <= 2, `${c}: ${refreshers} refreshers for students who are secure at level 1`);
      assert(drops <= 3, `${c}: Exam Ready lost ${drops} times by students who are right nine times in ten`);
      assert(reviews > 50, `${c}: only ${reviews} reviews in ${asked} questions`);
    }
  });

  test("a scope with one Challenge does not serve it every few questions", () => {
    const { lr, clock } = learnerFor("aa-sl"), at = new Map();
    for (const st of QB.statements["aa-sl"].slice(0, 12)) {
      at.clear();
      for (let i = 0; i < 60; i++) {
        const it = lr.next([st.code]);
        if (it.reason === "synoptic") { const g = it.question.generator; assert(!at.has(g) || i - at.get(g) >= 10, `${st.code}: ${g} came back after ${i - at.get(g)}`); at.set(g, i); }
        lr.record(it, { correct: true, selfMarked: it.kind === "real" }); clock.t += 60000;
      }
    }
  });

  test("old saves without the newer fields, or from before a subtopic had exercises, carry on", () => {
    const { lr } = learnerFor("aa-sl");
    lr.state.courses["aa-sl"] = { units: { "2.7": { level: 4, rung: "exam", recent: [], started: true, lastSeen: 0, attempts: 8, correct: 8, nextReview: null, reviewStage: 0, refresh: null },
      "2.6": { level: null, rung: "real", recent: [1], started: true, lastSeen: 0, attempts: 1, correct: 1, nextReview: null, reviewStage: 0, refresh: null } }, seen: {}, lastType: null, sinceReview: 0, sinceSynoptic: 0 };
    for (const code of ["2.7", "2.6"]) for (let i = 0; i < 8; i++) {
      const it = lr.next([code]);
      assert(it.kind === "generated" || it.reason !== "real-only", `${code}: ${it.kind} ${it.reason}`);
      lr.record(it, { correct: true, selfMarked: it.kind === "real" });
    }
  });

  // The promise of "Adapt to me": however long a student stays, it keeps changing.
  for (const c of COURSES) test(`${c}: an hour on one subtopic never turns repetitive`, () => {
    const students = { strong: () => true, mixed: (i) => i % 3 !== 0, weak: (i) => i % 3 === 0 };
    for (const [n, st] of QB.statements[c].entries()) {
      const forms = E.generators({ course: c, syllabus: st.code, primary: true }).filter((g) => g.levels.some((l) => l >= 1 && l <= 4));
      if (!forms.length) continue;
      const who = Object.keys(students)[n % 3], label = `${c} ${st.code} (${who})`;
      const { lr, clock } = learnerFor(c);
      const ids = [], reals = new Set();
      for (let i = 0; i < 40; i++) {
        const it = lr.next([st.code], { mixUnits: true });
        assert(it.kind !== "none", `${label}: ran out at question ${i + 1}`);
        if (it.kind === "real") { assert(!reals.has(it.questionId), `${label}: ${it.questionId} came twice`); reals.add(it.questionId); }
        const id = it.kind === "real" ? it.questionId : it.question.generator;
        assert(!ids.slice(-2).includes(id), `${label}: ${id} came back within two questions`);
        ids.push(id);
        lr.record(it, { correct: students[who](i), selfMarked: it.kind === "real" });
        clock.t += 60000;
      }
      assert(reals.size <= 8, `${label}: ${reals.size} of 40 were past-paper questions`);
    }
  });
  const idOf = (c, code) => QB.statements[c].find((s) => s.code === code).id;

  test("each of the four courses: every subtopic can be practised, by a generator or its real questions", () => {
    assert(COURSES.join() === "aa-sl,aa-hl,ai-sl,ai-hl", "expected the four courses, got " + COURSES.join());
    // The one known gap: a statement with no generator and no tagged question in the bank.
    // (it stops being one when a generator is written for it)
    assert(practice.empty.every((x) => x === "ai-hl 1.10"), "subtopics with nothing to practise changed: " + practice.empty.join(", "));
    for (const c of COURSES) {
      const { lr } = learnerFor(c);
      const all = E.coverage(c), cov = Object.fromEntries(Object.keys(all).filter((k) => all[k].levels.some((l) => l >= 1 && l <= 4)).map((k) => [k, all[k]]));
      let gen = 0, realOnly = 0;
      for (const s of QB.statements[c]) {
        const it = lr.next([s.code]);
        if (practice.empty.includes(`${c} ${s.code}`)) { assert(it.kind === "none" && lr.summary([s.code])[0].status === "unavailable", `${c} ${s.code} should be unavailable`); continue; }
        assert(it.kind === "generated" || it.kind === "real", `${c}: nothing to practise for ${s.code}`);
        assert(it.unit === s.code && it.course === c, `${c} ${s.code}: item for the wrong subtopic`);
        if (it.kind === "generated") {
          gen++;
          assert(cov[s.code], `${c} ${s.code}: generated without coverage`);
          assert(it.question.course === c && it.question.syllabus[0] === s.code && it.question.id.startsWith(c + ":"), `${c} ${s.code}: question ${it.question.id} is not under this course's code`);
        } else {
          realOnly++;
          assert(!cov[s.code] && it.reason === "real-only", `${c} ${s.code}: a real question although generators exist`);
          assert(QB.real[c][s.code].some((r) => r[0] === it.questionId), `${c} ${s.code}: real question from another list`);
        }
      }
      assert(gen === practice.perCourse[c].withGenerators && gen > 0, `${c}: ${gen} subtopics generated, build says ${practice.perCourse[c].withGenerators}`);
      assert(c !== "aa-sl" || realOnly === 0, `${c}: unexpected number of real-only subtopics (${realOnly})`);
    }
  });

  test("a generator is offered where the syllabus fits and the course is not excluded", () => {
    for (const c of COURSES) {
      const ids = new Set(QB.statements[c].map((s) => s.id));
      const offered = new Set(E.generators({ course: c }).map((d) => d.id));
      for (const g of E.registry) {
        const d = E.generators({ type: g.type }).find((x) => x.id === g.id);
        assert(d.statements && d.statements.length === g.syllabus.length, `${g.id}: statement ids not resolved`);
        const fits = d.statements.every((id) => ids.has(id)) && !(g.notFor || []).includes(c);
        assert(fits === offered.has(g.id), `${g.id} ${fits ? "should" : "should not"} be offered in ${c}`);
        assert(d.courses.includes(c) === fits && d.courses[0] === g.home && d.home === g.home, `${g.id}: courses list is wrong for ${c}`);
        if (!fits) { let threw = false; try { E.make({ course: c, generator: g.id, seed: 1 }); } catch (_) { threw = true; } assert(threw, `make() built ${g.id} for ${c}`); }
      }
    }
    assert(E.registry.filter((g) => g.home === "aa-sl" && !(g.notFor || []).includes("aa-hl")).every((g) => E.generators({ course: "aa-hl", type: g.type }).some((d) => d.id === g.id)), "AA HL should be offered every non-excluded AA SL generator");
    assert(E.generators({ course: "ai-sl" }).length < E.registry.length && E.generators({ course: "ai-sl" }).length > 50, "AI SL should be offered some generators, not all");
  });

  test("AA arithmetic-series practice does not transfer to AI solely on a shared syllabus code", () => {
    const type = "w3-number-balanced-block-read";
    for (const c of ["aa-sl", "aa-hl"]) {
      const ways = E.generators({ course: c, type });
      assert(ways.length === 1 && ways[0].levels.join(",") === "1" && ways[0].syllabus[0] === "1.2", c + " arithmetic series availability");
    }
    for (const c of ["ai-sl", "ai-hl"]) {
      assert(idOf(c, "1.2") === "SL1.2", c + " should still have arithmetic sequences");
      assert(E.generators({ course: c, type }).length === 0, c + " should not serve the AA-calibrated family");
      assert(E.generators({ course: c, syllabus: "1.2", primary: true }).some(d => d.levels.includes(1)), c + " should keep warm-up coverage");
    }
  });

  test("a shared AI statement gets generated questions under its AI code", () => {
    // AI HL 1.11 is the statement AA numbers 1.8 (SL1.8).
    assert(idOf("ai-hl", "1.11") === "SL1.8" && idOf("aa-sl", "1.8") === "SL1.8", "the shared statement moved");
    const ai = E.generators({ course: "ai-hl", syllabus: "1.11", primary: true });
    const aa = E.generators({ course: "aa-sl", syllabus: "1.8", primary: true });
    assert(ai.length > 0 && ai.every((d) => aa.some((x) => x.id === d.id)), "AI HL 1.11 does not get the SL1.8 generators");
    assert(ai.every((d) => d.syllabus[0] === "1.11"), "generators are not described under the AI code");
    assert(E.generators({ course: "ai-hl", syllabus: "1.8", primary: true }).every((d) => d.home !== "aa-sl" && d.home !== "aa-hl"), "AI HL 1.8 (an AI-only statement) was given AA 1.8 generators");
    assert(E.generators({ course: "aa-hl", syllabus: "1.11", primary: true }).every((d) => !aa.some((x) => x.id === d.id)), "AA HL 1.11 (partial fractions) was given the AA 1.8 generators");
    assert(E.coverage("ai-hl")["1.11"] && !E.coverage("ai-sl")["1.11"], "coverage() is not in the course's codes");
    const { lr } = learnerFor("ai-hl");
    const seen = new Set();
    for (let i = 0; i < 12; i++) {
      const it = lr.next(["1.11"]);
      if (it.reason === "exam") break;
      assert(it.kind === "generated" && it.unit === "1.11" && it.question.syllabus[0] === "1.11", "expected a generated question under 1.11");
      assert(it.request.course === "ai-hl" && JSON.stringify(E.make(it.request)) === JSON.stringify(it.question), "the request does not reproduce the question");
      // the same generator, level and seed give the same mathematics in the home course
      const home = E.make({ ...it.request, course: "aa-sl" });
      assert(home.stem === it.question.stem && home.syllabus[0] === "1.8" && home.id !== it.question.id, "the AA SL twin differs or shares an id");
      seen.add(it.level);
      lr.record(it, answer(it, true));
    }
    assert(seen.size > 1, "the level did not move in AI HL");
    assert(lr.state.courses["ai-hl"].units["1.11"] && !lr.state.courses["ai-hl"].units["1.8"], "state is not keyed by the AI code");
    // the exam rung serves AI HL questions tagged 1.11
    for (let i = 0; i < 30 && lr.summary(["1.11"])[0].status !== "exam"; i++) { const it = lr.next(["1.11"]); lr.record(it, answer(it, true)); }
    let ex;
    for (let i = 0; i < 8; i++) { ex = lr.next(["1.11"]); if (ex.kind === "real") break; lr.record(ex, answer(ex, true)); }
    assert(ex.kind === "real" && QB.real["ai-hl"]["1.11"].some((r) => r[0] === ex.questionId), "the exam rung of AI HL 1.11 does not serve its own real questions");
    // variants stay inside the course
    for (const d of E.generators({ course: "ai-sl" }).slice(0, 40)) {
      const q = E.make({ course: "ai-sl", generator: d.id, seed: 3 });
      for (const v of E.variants(q)) assert(v.request.course === "ai-sl" && E.make(v.request).course === "ai-sl", "a variant left the course");
    }
  });

  test("a question made for a course carries that course's codes", () => {
    for (const c of COURSES) {
      const codeOf = new Map(QB.statements[c].map((s) => [s.id, s.code]));
      for (const d of E.generators({ course: c })) {
        const q = E.make({ course: c, generator: d.id, seed: 9 });
        const want = d.statements.map((id) => codeOf.get(id));
        assert(JSON.stringify(q.syllabus) === JSON.stringify(want) && JSON.stringify(d.syllabus) === JSON.stringify(want), `${d.id} in ${c}: codes ${q.syllabus} should be ${want}`);
        assert(q.course === c && q.request.course === c && q.id.split(":")[0] === c, `${d.id}: course missing from the question made for ${c}`);
      }
    }
    const moved = E.generators({ course: "ai-hl" }).filter((d) => JSON.stringify(d.syllabus) !== JSON.stringify(E.generator(d.id).syllabus));
    assert(moved.length > 0, "no generator changes code between AA SL and AI HL, so the mapping is untested");
  });

  test("an AHL or AI-only statement falls back to that course's real questions; Paper 3 comes last", () => {
    const cases = [["aa-hl", (s) => s.id.startsWith("AHL")], ["ai-hl", (s) => s.id.startsWith("AI-AHL")], ["ai-sl", (s) => s.id.startsWith("AI-SL")], ["ai-hl", (s) => s.id.startsWith("AI-SL")]];
    for (const [c, pick] of cases) {
      // those with no generator yet (the list shrinks as generators are written for this content)
      const list = QB.statements[c].filter(pick).filter((s) => (QB.real[c][s.code] || []).length && !E.generators({ course: c, syllabus: s.code, primary: true }).length);
      for (const s of list) {
        const { lr } = learnerFor(c);
        const real = QB.real[c][s.code];
        const it = lr.next([s.code]);
        assert(it.kind === "real" && it.reason === "real-only" && it.questionId === real[0][0], `${c} ${s.code}: expected its first real question`);
        assert(lr.summary([s.code])[0].status === "real-only", `${c} ${s.code}: summary is not real-only`);
        const main = real.filter((r) => r[2] >= 50);
        for (let i = 1; i < main.length; i++) assert(main[i - 1][1] <= main[i][1], `${c} ${s.code}: main real questions are not short to long`);
        for (const r of real) assert(new RegExp(`^${c.slice(0, 2)}-[sh]l-\\d{4}`).test(r[0]), `${c} ${s.code}: ${r[0]} is from another subject`);
      }
      if (!list.length) continue;   // every such statement in this course now has generators
      const w = E.worksheet({ course: c, scope: [list[0].code], count: 2, seed: 1, real: L.realIndex(QB, c) });
      assert(w.items.length > 0 && w.items.every((x) => x.kind === "real"), `${c}: worksheet on ${list[0].code} should use real questions`);
    }
    // A Paper 3 question is long: wherever a list has a shorter main question, it is served first.
    for (const c of ["aa-hl", "ai-hl"]) {
      let p3 = 0;
      for (const [code, list] of Object.entries(QB.real[c])) {
        const main = list.filter((r) => r[2] >= 50);
        const first = list[0];
        if (/-p3-/.test(first[0])) assert(main.every((r) => r[1] >= first[1]), `${c} ${code}: a Paper 3 question is served before a shorter one`);
        p3 += list.filter((r) => /-p3-/.test(r[0])).length;
      }
      assert(p3 > 0, `${c}: no Paper 3 question in the real lists`);
    }
    // A question shared by an SL and an HL paper is in both courses' lists, under the stored (SL) id.
    for (const [sl, hl] of [["aa-sl", "aa-hl"], ["ai-sl", "ai-hl"]]) {
      const slIds = new Set(Object.values(QB.real[sl]).flat().map((r) => r[0]));
      const sharedInHl = Object.values(QB.real[hl]).flat().filter((r) => r[0].startsWith(sl + "-"));
      assert(sharedInHl.length > 0 && sharedInHl.every((r) => slIds.has(r[0])), `${hl}: shared SL questions are missing or unknown`);
      assert(!Object.values(QB.real[sl]).flat().some((r) => r[0].startsWith(hl + "-")), `${sl}: lists an HL-only question`);
    }
  });

  test("switching course does not mix learner state", () => {
    const backend = L.memoryBackend();
    const clock = { t: 1800000000000 };
    const open = (c) => L.createLearner({ course: c, catalogue: QB, backend, now: () => clock.t });
    // "1.5" is a subtopic of every course; "2.5" is a different statement in AA and AI.
    const scope = ["1.5", "2.5"];
    assert(idOf("aa-sl", "2.5") !== idOf("ai-sl", "2.5"), "2.5 should be a different statement in AA and AI");
    let aa = open("aa-sl");
    for (let i = 0; i < 9; i++) { const it = aa.next(scope); aa.record(it, answer(it, true)); clock.t += 1000; }
    const aaBefore = JSON.stringify(aa.summary(scope)), aaUnits = JSON.stringify(aa.state.courses["aa-sl"]);
    let ai = open("ai-sl");
    assert(ai.loadStatus === "loaded" && ai.summary(scope).every((r) => r.attempts === 0 && (r.status === "not-started" || r.status === "real-only")), "AI SL starts with AA SL's progress");
    for (let i = 0; i < 7; i++) { const it = ai.next(scope); assert(it.course === "ai-sl", "item for the wrong course"); ai.record(it, { correct: false, selfMarked: it.kind === "real" }); clock.t += 1000; }
    assert(JSON.stringify(ai.state.courses["aa-sl"]) === aaUnits, "practising AI SL changed AA SL's state");
    aa = open("aa-sl");
    assert(JSON.stringify(aa.summary(scope)) === aaBefore, "AA SL progress changed after practising AI SL");
    assert(aa.state.attempts.filter((a) => a.course === "aa-sl").length === 9 && aa.state.attempts.filter((a) => a.course === "ai-sl").length === 7, "the attempt log lost a course");
    const hl = open("aa-hl");
    assert(hl.summary(scope).every((r) => r.attempts === 0), "AA HL starts with AA SL's progress");
    // an export holds every course; an import brings them all back
    const file = aa.exportJSON();
    const fresh = learnerFor("ai-sl");
    fresh.lr.importJSON(file);
    assert(Object.keys(fresh.lr.state.courses).sort().join() === "aa-sl,ai-sl" && fresh.lr.summary(scope).reduce((n, r) => n + r.attempts, 0) === 7, "export and import did not keep both courses");
    // resetting one course leaves the other alone and keeps the old save aside
    ai = open("ai-sl");
    const { keptAs } = ai.resetCourse();
    assert(keptAs && backend.getItem(keptAs) && ai.summary(scope).every((r) => r.attempts === 0), "resetCourse did not clear the course or keep the old save");
    aa = open("aa-sl");
    assert(JSON.stringify(aa.summary(scope)) === aaBefore && !aa.state.attempts.some((a) => a.course === "ai-sl"), "resetting AI SL touched AA SL");
  });

  test("Practice shuffles all selected units on Skip and Next, without counting skips", () => {
    for (const c of COURSES) {
      const byCode = E.coverage(c);
      const scope = Object.keys(byCode).filter(k => byCode[k].levels.includes(2)).slice(0, 5);
      assert(scope.length === 5, "test requires more than the old three-unit cap");
      for (const mode of [{}, { levels: [1, 2] }]) {
        const { lr, clock } = learnerFor(c);
        const firstType = lr.typesOf(scope[0]).find(t => t.levels.includes(2));
        const opts = { ...mode, mixUnits: true, types: { [scope[0]]: [firstType.id] } };
        const before = lr.state.attempts.length, order = [];
        for (let i = 0; i < 3 * scope.length; i++) {
          const it = lr.next(i % 2 ? scope.slice().reverse() : scope, opts);
          assert(it.kind === "generated" && scope.includes(it.unit), `${c}: question left the selected units`);
          assert(it.unit !== order.at(-1), `${c}: repeated a unit while others were available`);
          if (it.unit === scope[0]) assert(it.type === firstType.id, `${c}: lost narrowing after shuffle`);
          if (mode.levels) assert(mode.levels.includes(it.level), "changed fixed difficulty");
          order.push(it.unit);
          if (i >= scope.length && i % 2 === 0) { lr.record(it, answer(it, true)); clock.t += 1000; }
        }
        for (let i = 0; i < order.length; i += scope.length) {
          assert(new Set(order.slice(i, i + scope.length)).size === scope.length, `${c}: a round missed a selected unit: ${order}`);
        }
        assert(lr.state.attempts.length - before === 5, "a Skip was recorded as an attempt");
        const changed = scope.filter(code => code !== order.at(-1)).slice(1, 3);
        const after = [lr.next(changed, opts).unit, lr.next(changed, opts).unit];
        assert(changed.every(code => after.includes(code)), "an edited scope served a removed unit");
        assert(lr.next([changed[0]], opts).unit === changed[0], "single-subtopic scope stopped working");
        assert(lr.next(changed, opts).unit !== changed[0], "re-expanding scope repeated the single unit");
      }
    }
  });

  test("Skipping due reviews in mixed Practice still lets other selected areas through", () => {
    const scope = ["1.1", "1.2", "2.1"];
    for (const dueCodes of [scope.slice(0, 1), scope]) {
      const fixture = learnerFor("aa-sl");
      for (const code of scope) fixture.lr.next([code]);
      const state = fixture.lr.state.courses["aa-sl"];
      for (const code of scope) {
        const unit = state.units[code];
        unit.started = true;
        unit.rung = "exam";
        unit.nextReview = fixture.clock.t + (dueCodes.includes(code) ? -1000 : DAY);
      }
      fixture.backend.setItem(L.CONFIG.storageKey, JSON.stringify(fixture.lr.state));
      const lr = L.createLearner({ course: "aa-sl", catalogue: QB, backend: fixture.backend, now: () => fixture.clock.t });
      assert(lr.loadStatus === "loaded", "expected saved progress");
      const opts = { mixUnits: true };
      const baseline = JSON.stringify(lr.summary(scope));
      const served = [];
      for (let i = 0; i < 9; i++) served.push(lr.next(scope, opts));
      assert(dueCodes.includes(served[0].unit) && served[0].reason === "review", "due review lost first priority");
      for (let i = 0; i < served.length; i += scope.length) {
        assert(new Set(served.slice(i, i + scope.length).map(it => it.unit)).size === scope.length,
          "a skipped due review crowded out other areas: " + served.map(it => it.unit).join(","));
      }
      assert(served.every((it, i) => !i || it.unit !== served[i - 1].unit), "consecutive review area after Skip");
      assert(JSON.stringify(lr.summary(scope)) === baseline && !lr.state.attempts.length, "skipping changed progress");
      const review = served.findLast(it => it.reason === "review");
      const result = lr.record(review, { correct: true, selfMarked: true });
      assert(result.change.kind === "review-passed" && lr.summary([review.unit])[0].nextReview > fixture.clock.t,
        "an answered review did not advance");
    }
  });

  test("fixed-level practice honors the chosen bands and records bounded mastery evidence", () => {
    for (const c of COURSES) {
      const cov = E.coverage(c);
      const gen = Object.keys(cov).filter((k) => [1, 2].every((l) => cov[k].levels.includes(l)) && cov[k].levels.includes(3)).slice(0, 3);
      const realOnly = QB.statements[c].map((s) => s.code).filter((k) => !cov[k] && (QB.real[c][k] || []).length).slice(0, 1);
      const scope = [...gen, ...realOnly];
      assert(gen.length === 3, `${c}: not enough subtopics with levels 1 to 3`);
      const { lr, clock } = learnerFor(c);
      // some adaptive history first
      for (let i = 0; i < 4; i++) { const it = lr.next([gen[0]]); lr.record(it, answer(it, true)); clock.t += 1000; }
      const unrelated = QB.statements[c].map(r => r.code).find(code => !scope.includes(code));
      const before = JSON.stringify(lr.summary([unrelated]));
      for (const [levels, right] of [[[1, 2], true], [[3, 4], false]]) {
        const units = {}, seenLevels = new Set();
        for (let i = 0; i < 6 * scope.length; i++) {
          const it = lr.next(scope, { levels });
          assert(it.reason === "fixed" && scope.includes(it.unit), "fixed practice left the scope");
          units[it.unit] = (units[it.unit] || 0) + 1;
          if (it.kind === "generated") { assert(levels.includes(it.level) && it.question.level === it.level, `${c}: level ${it.level} outside ${levels}`); seenLevels.add(it.level); }
          else assert(realOnly.includes(it.unit), "a real question for a subtopic that has generators");
          const { change, mastery } = lr.record(it, right ? answer(it, true) : { correct: false, selfMarked: it.kind === "real" });
          assert(change === null, "fixed practice invoked the old adaptive streak logic");
          assert(mastery.every(step => step.unit === it.unit && Math.abs(step.to - step.from) <= 1), "an unrelated topic or multiple ranks changed");
          clock.t += 1000;
        }
        assert(scope.every((k) => units[k] === 6), `${c}: fixed practice is not mixed evenly: ${JSON.stringify(units)}`);
        assert(seenLevels.size >= 1 && [...seenLevels].every((l) => levels.includes(l)), "wrong levels served");
      }
      assert(JSON.stringify(lr.summary([unrelated])) === before, `${c}: fixed practice affected unselected work`);
      assert(lr.state.attempts.filter((a) => a.reason === "fixed").length === 12 * scope.length, "fixed practice was not logged");
      assert(lr.summary(scope).every((r) => r.attempts >= 12), "fixed practice was not counted");
      // a subtopic with none of the wanted levels gives its nearest level
      const low = Object.keys(cov).find((k) => !cov[k].levels.includes(4) && cov[k].levels.some((l) => l >= 1 && l < 4));
      if (low) { const it = lr.next([low], { levels: [4] }); assert(it.kind === "generated" && it.level === Math.max(...cov[low].levels.filter((l) => l <= 4)), "no nearest level for a subtopic without level 4"); }
    }
  });

  test("explicit Challenge types survive normalization, Skip, dice and worksheets, without changing Adapt", () => {
    const c="ai-hl", lr=L.createLearner({course:c,catalogue:QB,store:L.createStore({backend:null,now:()=>Date.UTC(2026,0,1)}),now:()=>Date.UTC(2026,0,1)});
    const g=E.generators({course:c,level:5}).find(x=>x.type==="t4-cw4-markov-stay-in-band");
    assert(g && g.syllabus.join()==="4.19","missing Markov fixture");
    const code=g.syllabus[0], wanted={[code]:[g.type]}, opts={levels:[5],types:wanted};
    assert(!lr.typesOf(code).some(x=>x.id===g.type),"core catalogue must stay unchanged");
    assert(lr.typesOf(code,true).some(x=>x.id===g.type&&x.levels.join()==="5"),"Challenge catalogue dropped a level-five-only type");
    assert(lr.narrowing(wanted,true)[code]?.includes(g.type),"normalization lost chosen Challenge type");
    assert(!lr.narrowing(wanted)[code],"core normalization changed");
    const before=lr.state.attempts.length;
    const seen=new Set();
    for(let i=0;i<12;i++){
      const it=lr.next([code],opts), die=lr.pickLucky([code],opts);
      assert(it.kind==="generated"&&it.question.type===g.type&&die.kind==="generated"&&die.question.type===g.type,"skip or dice ignored the type");
      seen.add(E.signature(it.question));
    }
    assert(seen.size>1&&lr.state.attempts.length===before,"questions must vary and skips must stay neutral");
    const adaptive=lr.next([code],{types:wanted});
    assert(adaptive.kind!=="generated"||adaptive.question.level<5,"new learner must not be put into Challenge");
    const sheet=E.worksheet({course:c,scope:[code],types:wanted,count:5,levels:{5:1},seed:19});
    assert(sheet.items.length===5&&sheet.items.every(it=>it.question.type===g.type&&it.question.level===5),"strict sheet dropped chosen type");
  });

  test("Level 5 has the Challenge student label in all four courses", () => {
  for (const course of ["aa-sl", "aa-hl", "ai-sl", "ai-hl"]) assert(E.levelName(5, course) === "Challenge", course + " shows the wrong level name");
});

test("calculator wording follows the course's papers", () => {
    assert(QB.courses["aa-sl"].papers.some((p) => p.calculator === false) && QB.courses["ai-sl"].papers.every((p) => p.calculator === true), "course papers missing from the catalogue");
    for (const c of COURSES) {
      const strict = E.hasNoCalculatorPaper(c);
      assert(strict === c.startsWith("aa"), `${c}: wrong calculator policy`);
      let exact = 0;
      for (const d of E.generators({ course: c, level: 3 }).slice(0, 60)) {
        const q = E.make({ course: c, generator: d.id, level: 3, seed: 2 });
        const label = E.calculatorLabel(q);
        if (!q.calculator) exact++;
        assert(q.calculator ? label === "Calculator" : label === (strict ? "No calculator" : "Exact answer expected"), `${c}: calculator label "${label}"`);
      }
      assert(exact > 0, `${c}: no level 3 question without a calculator`);
      assert(strict ? /Paper/.test(E.levelName(3, c)) : !/Paper|No calculator/.test(E.levelName(3, c) + E.levelName(4, c)), `${c}: level names`);
    }
  });

  test("worksheet in another course: its codes, generated where shared, real where not", () => {
    const c = "ai-hl", cov = E.coverage(c);
    const noGen = QB.statements[c].map((s) => s.code).find((k) => !cov[k] && (QB.real[c][k] || []).length >= 2);
    const scope = ["1.11", "4.3", noGen].filter(Boolean);   // noGen: none once every subtopic has a generator
    const w = E.worksheet({ course: c, scope, count: 9, levels: { 2: 1, 3: 1 }, seed: 4, real: L.realIndex(QB, c) });
    assert(JSON.stringify(w) === JSON.stringify(E.worksheet({ course: c, scope, count: 9, levels: { 2: 1, 3: 1 }, seed: 4, real: L.realIndex(QB, c) })), "not reproducible");
    assert(w.course === c && w.items.length >= 6, `worksheet has ${w.items.length} items`);
    for (const it of w.items) {
      assert(scope.includes(it.code), "item outside the scope");
      if (it.code === noGen) assert(it.kind === "real" && QB.real[c][noGen].some((r) => r[0] === it.questionId), "the AI-only subtopic should give its real questions");
      else assert(it.kind === "generated" && it.question.course === c && it.question.syllabus[0] === it.code, "generated item is not under the AI code");
    }
  });

  test("a fresh Practice page does not replay the skipped seed stream", () => {
    const scope = ["1.1", "2.2", "4.5"];
    for (const c of COURSES) {
      const backend = L.memoryBackend(), key = L.CONFIG.storageKey;
      const open = seedNonce => learnerFor(c, { backend, seedNonce }).lr;
      const old = open();
      assert(old.record(old.next(["2.2"], { levels: [2] }), { correct: true }).saved, c + ": fixture save failed");
      const saved = backend.getItem(key), oldAttempts = JSON.stringify(JSON.parse(saved).attempts);
      const first = open("test-first-session"), second = open("test-second-session");
      const draw = lr => Array.from({ length: 9 }, () => {
        const it = lr.next(scope, { levels: [2,3], mixUnits: true });
        assert(it.kind === "generated" && scope.includes(it.unit), c + ": selected topics changed");
        return it.question.seed;
      });
      const firstSeeds = new Set(draw(first)), secondSeeds = draw(second);
      assert(firstSeeds.size === 9 && new Set(secondSeeds).size === 9 && secondSeeds.every(s => !firstSeeds.has(s)), c + ": replayed a skipped seed");
      assert(backend.getItem(key) === saved && JSON.stringify(second.state.attempts) === oldAttempts, c + ": Skip altered saved attempts");
      assert(JSON.stringify(draw(open())) === JSON.stringify(draw(open())), c + ": non-browser deterministic calls changed");
    }
  });

  test("progress survives a reload, an export and an import", () => {
    const { lr, backend, clock } = newLearner();
    const scope = withGens.slice(0, 3);
    for (let i = 0; i < 25; i++) { const it = lr.next(scope); lr.record(it, { correct: i % 3 !== 0, timeMs: 500 }); clock.t += 1000; }
    const before = JSON.stringify(lr.summary(scope));
    const again = L.createLearner({ course, catalogue: QB, backend, now: () => clock.t });
    assert(again.loadStatus === "loaded" && JSON.stringify(again.summary(scope)) === before, "reload lost progress");
    assert(again.state.attempts.length === 25 && again.state.attempts[0].skills && again.state.attempts[0].request, "attempt log incomplete");
    const file = lr.exportJSON();
    const clean = newLearner();
    clean.clock.t = clock.t;
    clean.lr.record(clean.lr.next(scope), { correct: true });
    const { keptAs } = clean.lr.importJSON(file);
    assert(JSON.stringify(clean.lr.summary(scope)) === before, "import on a clean profile did not restore progress");
    assert(keptAs && clean.backend.getItem(keptAs), "the save replaced by an import was not kept aside");
    let threw = false;
    try { clean.lr.importJSON("{\"hello\":1}"); } catch (_) { threw = true; }
    assert(threw && JSON.stringify(clean.lr.summary(scope)) === before, "a bad import file was accepted or damaged the state");
  });

  test("storage: migration, unreadable saves kept aside, log capped", () => {
    const key = L.CONFIG.storageKey;
    // version 0 (pre-release layout) migrates
    const b0 = L.memoryBackend();
    const v0 = { units: { "2.7": { level: 3, rung: "generated", recent: [1], lastSeen: 5, nextReview: null, reviewStage: 0, refresh: null, realSeen: [], attempts: 4, correct: 3, started: true } }, log: [{ t: 1, unit: "2.7", correct: true }], nextSeed: 9, salt: "old" };
    b0.setItem(key, JSON.stringify(v0));
    const s0 = L.createStore({ backend: b0, now: () => 42 }).load();
    assert(s0.status === "migrated" && s0.state.version === L.VERSION, "version 0 save did not migrate");
    assert(s0.state.courses["aa-sl"].units["2.7"].level === 3 && s0.state.attempts[0].course === "aa-sl" && s0.state.nextSeed === 9, "migration lost data");
    const lr0 = L.createLearner({ course, catalogue: QB, backend: b0, now: () => 42 });
    assert(lr0.loadStatus === "migrated" && lr0.summary(["2.7"])[0].level === 3, "learner did not pick up the migrated save");
    // every version below the current one has a migration
    for (let v = 0; v < L.VERSION; v++) assert(typeof L.MIGRATIONS[v] === "function", `no migration from version ${v}`);
    // unreadable and too-new saves are kept, not wiped
    for (const raw of ["{not json", JSON.stringify({ version: L.VERSION + 5, courses: {} }), JSON.stringify([1, 2]), JSON.stringify({ version: 1, app: "other" })]) {
      const b = L.memoryBackend();
      b.setItem(key, raw);
      const r = L.createStore({ backend: b, now: () => 77 }).load();
      assert(r.status === "unreadable" && r.state.version === L.VERSION && r.state.attempts.length === 0, "unreadable save not replaced by a fresh state");
      assert(b.getItem(r.keptAs) === raw, "unreadable save was not kept aside");
      assert(b.getItem(key) === raw, "unreadable save was overwritten on load");
    }
    // fresh, and a backend that throws
    assert(L.createStore({ backend: L.memoryBackend() }).load().status === "new", "empty storage should give a new state");
    const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() {} };
    const lb = L.createLearner({ course, catalogue: QB, backend: broken, now: () => 1 });
    const it = lb.next(withGens.slice(0, 1));
    assert(lb.record(it, { correct: true }).saved === false, "a blocked backend should report saved: false, not throw");
    // attempt log cap
    const { lr } = newLearner({ config: { attemptCap: 30 } });
    for (let i = 0; i < 45; i++) lr.record(lr.next(withGens.slice(0, 2)), { correct: i % 2 === 0 });
    assert(lr.state.attempts.length === 30, "attempt log is not capped");
    // reset keeps the old save
    const r = lr.reset();
    assert(r.keptAs && lr.state.attempts.length === 0, "reset did not keep the old save aside");
  });

  test("variants: match the course, primary code and practice band", () => {
    let multi = 0, same = 0;
    for (const course of E.courses()) {
      for (const g of E.generators({ course })) {
        const types = E.generators({ type: g.type, course, syllabus: g.syllabus[0], primary: true }).filter((v) => v.id !== g.id);
        for (const level of g.levels) {
          const q = E.make({ generator: g.id, seed: 11, course, level });
          for (const band of [null, [1, 2], [2, 3], [3, 4]]) {
            const allowed = band || [level];
            const want = new Map(types
              .map((v) => [v.id, v.levels.filter((l) => allowed.includes(l)).sort((a, b) => Math.abs(a - level) - Math.abs(b - level) || a - b)[0]])
              .filter(([, l]) => l !== undefined));
            const vs = E.variants(q, band || undefined);
            assert(vs.length === want.size, `variants() of ${q.id} is incomplete or overscoped: ${allowed}`);
            if (vs.length) multi++;
            for (const v of vs) {
              assert(want.get(v.generator) === v.level, `variant ${v.generator} is not in-band at the nearest available level`);
              want.delete(v.generator);
              const q2 = E.make(v.request);
              assert(q2.generator === v.generator && q2.type === q.type && q2.course === course &&
                q2.syllabus[0] === q.syllabus[0] && q2.level === v.level && q2.seed === q.seed, `variant escaped the question's scope: ${q2.id}`);
              if (v.sameSituation) {
                same++;
                assert(JSON.stringify(q2.params.sit) === JSON.stringify(q.params.sit), `variant ${v.generator} does not keep the situation of ${q.generator}`);
              }
            }
          }
        }
      }
    }
    assert(multi >= 4 && same >= 2, "in-band variant or same-situation examples disappeared");
    const q = E.make({ course: "aa-hl", generator: "t3-ahl-two-lines/classify-parallel/equation", level: 2, seed: 11 });
    const both = E.variants(q, [3, 4]).find((v) => v.generator === "t3-ahl-two-lines/intersection-point/equation");
    assert(both && both.level === 3, "nearest allowable level must be reselected for a multilevel generator");
    assert(E.variants(q, []).length === 0, "an explicitly empty band should not offer an alternative");
  });

  test("worksheet: N questions for a scope and level mix, reproducible", () => {
    const scope = withGens.filter((c) => c.startsWith("2.")).slice(0, 5);
    const real = L.realIndex(QB, course);
    const a = E.worksheet({ course, scope, count: 12, levels: { 2: 2, 3: 1 }, seed: 7, real });
    const b = E.worksheet({ course, scope, count: 12, levels: { 2: 2, 3: 1 }, seed: 7, real });
    assert(JSON.stringify(a) === JSON.stringify(b), "the same options gave two different worksheets");
    assert(a.items.length === 12, `asked for 12 questions, got ${a.items.length}`);
    assert(a.items.every((it) => it.kind === "generated" && [2, 3].includes(it.question.level) && scope.includes(it.code)), "worksheet strayed from the scope or levels");
    assert(new Set(a.items.map((it) => E.signature(it.question))).size === 12, "worksheet repeats a question");
    assert(a.items.every((it) => it.question.parts.every((p) => p.working.length)), "worksheet question without an answer key");
    const other = E.worksheet({ course, scope, count: 12, levels: { 2: 2, 3: 1 }, seed: 8, real });
    assert(JSON.stringify(other) !== JSON.stringify(a), "a different seed gave the same worksheet");
    const noGen = QB.statements[course].map((s) => s.code).filter((c) => !withGens.includes(c));
    if (noGen.length) {
      const w = E.worksheet({ course, scope: [noGen[0]], count: 3, seed: 1, real });
      assert(w.items.length > 0 && w.items.every((it) => it.kind === "real"), "a subtopic without generators should give real questions on a worksheet");
    }
  });

  test("worksheet: new links can use different graphs without changing older sheets", () => {
    const fixtures = [
      ["aa-sl", "5.1", "t5-ext-gradient-from-graph"],
      ["aa-hl", "2.15", "fn-wave2-ahl-comparison-at-discrete-inputs"],
      ["ai-sl", "5.1", "t5-ext-gradient-from-graph"],
      ["ai-hl", "5.1", "t5-ext-gradient-from-graph"],
    ];
    for (const [id, code, type] of fixtures) {
      const opts = {course: id, scope: [code], count: 10, levels: {1: 1}, seed: 1, types: {[code]: [type]}};
      const legacy = E.worksheet(opts);
      const next = E.worksheet({...opts, selectionVersion: 2});
      assert(JSON.stringify(legacy) === JSON.stringify(E.worksheet({...opts, selectionVersion: 1})), "a legacy shared worksheet changed");
      assert(legacy.items.length === 4 && next.items.length === 10, "new worksheet discarded visibly different questions");
      assert(JSON.stringify(next) === JSON.stringify(E.worksheet({...opts, selectionVersion: 2})), "a fresh shared worksheet changed");
      assert(new Set(next.items.map(({question: q}) => JSON.stringify([q.stem, q.table, q.graph, q.parts.map(p => p.prompt)]))).size === 10, "new worksheet contains a visible repeat");
      assert(next.items.every(({question: q}) => q.level === 1 && q.course === id && q.type === type), "worksheet changed the chosen course, type, or difficulty");
    }
  });

  test("worksheet: Challenge spans topics but honors a selected anchor, level and course", () => {
    for (const id of ["aa-sl", "aa-hl", "ai-sl", "ai-hl"]) {
      const scope = QB.statements[id].map(s => s.code);
      const opts = {course: id, scope, count: 20, levels: {5: 1}, seed: 7, real: L.realIndex(QB, id)};
      const sheet = E.worksheet(opts);
      assert(sheet.items.length === 20 && sheet.levelCount[5] === 20, "broad pool should give twenty Challenge items");
      assert(sheet.items.every(it => it.kind === "generated" && it.question.course === id && it.question.level === 5 && it.question.syllabus.includes(it.code)), "Challenge escaped course, level or selected anchor");
      assert(sheet.challengeTypesUsed === Math.min(sheet.items.length, sheet.availableChallengeTypes), "repeat before a different Challenge type was used");
      assert(new Set(sheet.items.map(it => E.signature(it.question))).size === 20, "repeated Challenge question");
      assert(JSON.stringify(sheet) === JSON.stringify(E.worksheet(opts)), "same Challenge link changed the sheet");
      const mixed = E.worksheet({...opts, count: 10, levels: {1:1,2:1,3:1,4:1,5:1}});
      assert(mixed.items.length === 10 && [1,2,3,4,5].every(l => mixed.levelCount[l] === 2), "broad mixed worksheet should include every offered level");
      const g = E.generators({course: id, level:5}).find(x => x.syllabus.length > 1);
      const anchor = g.syllabus[1];
      const single = E.worksheet({...opts, scope:[anchor], count:5, related:true});
      assert(single.items.length && single.items.every(it => it.code === anchor && it.question.syllabus.includes(anchor)), "secondary anchors must work");
      const only = E.worksheet({...opts, scope:[anchor], count:5, related:true, types:{[anchor]:[g.type]}});
      assert(only.items.length && only.items.every(it => it.question.type === g.type && it.question.syllabus.some(c => c !== anchor)), "selected type should be respected and companion code retained");
      const strict = E.worksheet({...opts, scope:[anchor], count:5, types:{[anchor]:[g.type]}});
      assert(strict.items.every(it => it.question.syllabus.every(code => code === anchor)), "strict worksheet printed an unselected topic");
      const strictBroad = E.worksheet({...opts, scope:g.syllabus, count:5, types:{[anchor]:[g.type]}});
      assert(strictBroad.items.length && strictBroad.items.every(it => it.question.syllabus.every(code => g.syllabus.includes(code))), "strict mode should work once all companion topics are selected");
      const empty = E.worksheet({...opts, scope:[anchor], related:true, types:{[anchor]:["__not-a-challenge__"]}});
      assert(empty.items.length === 0 && empty.marks === 0, "Challenge must not substitute out-of-filter or real questions");
    }
  });

  test("worksheet: shuffled choices are not new printed Challenge questions", () => {
    const g = E.generators({course, level:5}).find(x => x.syllabus.length);
    const anchor=g.syllabus[0], make=E.make;
    let calls=0;
    try {
      E.make = opts => ({course, type:g.type, level:5, marks:1, syllabus:g.syllabus, stem:"A fixed exercise.",
        parts:[{prompt:"Pick the answer.", answer:{kind:"choice",options:++calls%2 ? ["yes","no"] : ["no","yes"]}}]});
      const sheet=E.worksheet({course, scope:[anchor], related:true, types:{[anchor]:[g.type]}, count:5, levels:{5:1}});
      assert(sheet.items.length===1 && calls>1, "option order must not pad a short Challenge set");
    } finally { E.make=make; }
  });

  test("the files run as plain browser scripts and give the same questions", () => {
    // a bare global with no require, module or process, as a <script> tag would see
    const sandbox = vm.createContext({});
    vm.runInContext("var window = this;", sandbox);
    vm.runInContext("window.QB_TYPES = " + JSON.stringify(QB) + ";", sandbox);
    for (const f of [...ENGINE_FILES, ...generatorFiles().map((g) => "generators/" + g)]) vm.runInContext(fs.readFileSync(path.join(ROOT, ENGINE_DIR, f), "utf8"), sandbox, { filename: f });
    const out = JSON.parse(vm.runInContext(`(function () {
      var first = QBEngine.registry[0], q = QBEngine.make({ generator: first.id, level: first.levels[0], seed: 5 });
      var learner = QBEngine.learner.createLearner({ course: QB_TYPES.course, catalogue: QB_TYPES, now: function () { return 1; } });
      var item = learner.next(["2.7"]);
      var rec = learner.record(item, { correct: true });
      // with only window.QB_TYPES to go on, the engine still maps generators onto another course
      var ai = QBEngine.make({ course: "ai-hl", generator: QBEngine.generators({ course: "ai-hl", syllabus: "1.11", primary: true })[0].id, seed: 5 });
      return JSON.stringify({ n: QBEngine.registry.length, q: q, kind: item.kind, saved: rec.saved, ai: ai.syllabus[0], keys: Object.keys(window).filter(function (k) { return k !== "window"; }) });
    })()`, sandbox));
    assert(out.n === E.registry.length, "not every generator registered in the browser-like global");
    const g0 = E.registry[0];
    assert(JSON.stringify(out.q) === JSON.stringify(E.make({ generator: g0.id, level: g0.levels[0], seed: 5 })), "the browser-like run made a different question");
    assert(out.kind === "generated" && out.saved === true, "the learner did not run without localStorage");
    assert(out.ai === "1.11", "the browser-like run did not map a generator onto AI HL");
    assert(out.keys.sort().join() === "QBEngine,QB_TYPES", "the scripts leak globals: " + out.keys.join(", "));
  });

  test("no Math.random() or Date in the engine and generators", () => {
    const dir = path.join(ROOT, "assets/js/engine");
    const files = [...fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f)), ...generatorFiles().map((f) => path.join(dir, "generators", f))];
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      assert(!/Math\.random/.test(src), `${path.basename(f)} uses Math.random()`);
      if (!f.endsWith("learner.js")) assert(!/\bDate\b/.test(src), `${path.basename(f)} uses Date`);
      assert(!/\b(document|window)\./.test(src), `${path.basename(f)} touches the DOM`);
    }
  });

  // ---- home courses and catalogue fragments ----
  // Throwaway generators, registered for these tests only and taken out again.
  const THROWAWAY = ["zz-test-complex/modulus/equation", "zz-test-approx/percentage-error/words"];
  const withThrowaways = (fn) => {
    const build = ({ rng }) => { const k = rng.int(2, 9); return { stem: `Let $k = ${k}$.`, parts: [{ prompt: "Write down $k$.", marks: 3, answer: E.ans.int(k), working: [`$k = ${k}$`] }] }; };
    try {
      // one generator states its home itself; registerAll sets it once for a whole file
      E.register({ home: "aa-hl", type: "zz-test-complex", unknown: "modulus", representation: "equation", format: "value", levels: [2], syllabus: ["1.12"], skills: ["AHL1.12.modulus-argument-values"], build });
      E.registerAll({ home: "ai-sl", syllabus: ["1.6"], skills: ["AI-SL1.6.percentage-error"] }, [{ type: "zz-test-approx", unknown: "percentage-error", representation: "words", format: "value", levels: [2], build }]);
      fn();
    } finally {
      for (const id of THROWAWAY) E.unregister(id);
      E.useCatalogue(QB);
    }
  };
  const testFragment = { file: "data/question-types/zz-test.json", data: { home: "aa-hl",
    types: [
      { id: "zz-test-complex", topic: 1, source: "extension", kind: "skill", name: "Test type on an AHL statement", syllabus: ["1.12"], skills: ["AHL1.12.modulus-argument-values"] },
      { id: "zz-test-approx", home: "ai-sl", topic: 1, source: "extension", kind: "skill", name: "Test type on an AI statement", syllabus: ["1.6"], skills: ["AI-SL1.6.percentage-error"] },
    ],
  } };
  // a statement no catalogue file lists yet, for the fragment's subtopics (none once all are listed)
  const freeSub = QB.statements["aa-hl"].map((s) => s.id).find((id) => !QB.subtopics[id]);
  const testSubtopics = freeSub ? { [freeSub]: { prereqs: ["SL1.1"], skills: [{ id: "AHL1.12.modulus-argument-values", levels: [2, 3], paper: "either" }] } } : {};
  const checkWith = (fragments) => {
    const errs = [];
    const keep = console.log; console.log = () => {};
    let out;
    try { out = checkPractice({ ...ctx, errors: errs, fragments }); } finally { console.log = keep; E.useCatalogue(QB); }
    return { out, errs };
  };
  const offeredIn = (id) => COURSES.filter((c) => E.generators({ course: c }).some((d) => d.id === id));
  const throws = (fn) => { try { fn(); } catch (_) { return true; } return false; };

  test("home: an aa-hl generator on an AHL statement is offered in AA HL only, under AA HL codes", () => {
    assert(idOf("aa-hl", "1.12") === "AHL1.12" && idOf("ai-hl", "1.12") !== "AHL1.12", "the statements this test relies on moved");
    const before = E.registry.length;
    withThrowaways(() => {
      const id = THROWAWAY[0];
      assert(offeredIn(id).join() === "aa-hl", `offered in ${offeredIn(id).join()}`);
      const d = E.generators({ course: "aa-hl", syllabus: "1.12", primary: true }).find((x) => x.id === id);
      assert(d && d.home === "aa-hl" && d.courses.join() === "aa-hl" && d.statements.join() === "AHL1.12" && d.syllabus.join() === "1.12", "description is wrong: " + JSON.stringify(d));
      assert(!E.generators({ course: "ai-hl", syllabus: "1.12" }).some((x) => x.id === id), "AI HL 1.12 (another statement with the same number) was given the generator");
      const q = E.make({ generator: id, seed: 3 });   // no course: its home
      assert(q.course === "aa-hl" && q.syllabus.join() === "1.12" && q.id.startsWith("aa-hl:zz-test-complex:") && q.request.course === "aa-hl", "question is not an AA HL question: " + q.id);
      assert(JSON.stringify(E.make(q.request)) === JSON.stringify(q), "the request does not reproduce the question");
      assert(E.make({ type: "zz-test-complex", seed: 3 }).id === q.id, "make() by type without a course did not fall back to the home course");
      for (const c of ["aa-sl", "ai-sl", "ai-hl"]) assert(throws(() => E.make({ course: c, generator: id, seed: 3 })), `make() built it for ${c}`);
      const cov = E.coverage("aa-hl")["1.12"];
      assert(cov && cov.generators.includes(id) && cov.levels.includes(2), "not counted in AA HL coverage");
      for (const c of ["aa-sl", "ai-sl", "ai-hl"]) assert(!Object.values(E.coverage(c)).some((x) => x.generators.includes(id)), `counted in ${c} coverage`);
      // the learner, the worksheet and variants follow (other generators may share the subtopic)
      const mine = E.generators({ course: "aa-hl", syllabus: "1.12", primary: true }).map((x) => x.id);
      const it = learnerFor("aa-hl").lr.next(["1.12"]);
      assert(it.kind === "generated" && mine.includes(it.question.generator) && it.unit === "1.12" && it.question.syllabus[0] === "1.12", "the AA HL learner does not serve generated questions for 1.12");
      const ws = E.worksheet({ course: "aa-hl", scope: ["1.12"], count: 2, levels: { 2: 1 }, seed: 1 });
      assert(ws.items.length === 2 && ws.items.every((x) => x.kind === "generated" && mine.includes(x.question.generator) && x.question.course === "aa-hl"), "the AA HL worksheet does not generate for 1.12");
      assert(E.variants(q).length === 0, "unexpected variants");
      // the build: its type comes from a fragment, its skill id is an AA HL sub-tag
      const base = practice.perCourse;
      const { out, errs } = checkWith([testFragment]);
      assert(!errs.length, "build problems: " + errs.join("; "));
      const grew = (c) => out.perCourse[c].generators - base[c].generators;
      assert(grew("aa-sl") === 0 && grew("aa-hl") === 1 && grew("ai-sl") === 1 && grew("ai-hl") === 1, `generators offered grew by ${COURSES.map((c) => `${c} ${grew(c)}`).join(", ")}`);
      assert(out.perCourse["aa-hl"].withGenerators >= base["aa-hl"].withGenerators && E.coverage("aa-hl")["1.12"].generators.includes(id), "AA HL coverage lost the subtopic");
      const doc = coverageMarkdown(out); E.useCatalogue(QB);
      const hl = doc.slice(doc.indexOf("## AA HL"), doc.indexOf("## AI SL"));
      // columns: subtopic, release minimum, full, exam types, levels, question types, ways of asking, generators
      const row = /^\| 1\.12 [^|]*\|(?:[^|]*\|){3}([^|]*)\|(?:[^|]*\|){2} (\d+) \|/m.exec(hl);
      assert(row && row[1].split(", ").map(Number).includes(2) && Number(row[2]) === mine.length, "the coverage document does not count the generator under AA HL 1.12");
      assert(!checkWith([]).errs.every((e) => !/zz-test-complex.*not in the catalogue/.test(e)), "a generator whose type is in no catalogue file should be a build error");
      assert(checkWith([{ file: "x.json", data: { types: [{ ...testFragment.data.types[0], home: "aa-hl" }, { ...testFragment.data.types[1], home: "aa-sl", id: "zz-test-approx" }] } }]).errs.length === 0, "a type may name another home than its generators");
      assert(checkWith([{ file: "x.json", data: { home: "aa-hl", types: [{ ...testFragment.data.types[0], skills: ["AHL1.12.no-such-skill"] }, testFragment.data.types[1]] } }]).errs.some((e) => /unknown skill AHL1.12.no-such-skill/.test(e)), "an unknown skill id passed");
    });
    assert(E.registry.length === before && !E.generator(THROWAWAY[0]) && offeredIn(THROWAWAY[0]).length === 0, "the throwaway generators were not taken out");
    assert(throws(() => E.register({ home: "aa-hl", courses: ["aa-sl"], type: "zz", unknown: "u", representation: "r", format: "value", levels: [2], syllabus: ["1.12"], skills: [], build() {} })), "courses without the home course was accepted");
  });

  test("home: an ai-sl generator on an AI-only statement is offered in AI SL and AI HL, not in AA", () => {
    assert(idOf("ai-sl", "1.6") === "AI-SL1.6" && idOf("ai-hl", "1.6") === "AI-SL1.6" && idOf("aa-sl", "1.6") === "SL1.6", "the statements this test relies on moved");
    withThrowaways(() => {
      const id = THROWAWAY[1];
      assert(offeredIn(id).join() === "ai-sl,ai-hl", `offered in ${offeredIn(id).join()}`);
      for (const c of ["ai-sl", "ai-hl"]) {
        const code = QB.statements[c].find((s) => s.id === "AI-SL1.6").code;
        const d = E.generators({ course: c, syllabus: code, primary: true }).find((x) => x.id === id);
        assert(d && d.home === "ai-sl" && d.courses.join() === "ai-sl,ai-hl" && d.syllabus[0] === code, `${c}: not described under its own code`);
        const q = E.make({ course: c, generator: id, seed: 4 });
        assert(q.course === c && q.syllabus[0] === code && q.id.startsWith(c + ":"), `${c}: question under the wrong course or code`);
        assert(E.coverage(c)[code].generators.includes(id), `${c}: not in coverage`);
        const it = learnerFor(c).lr.next([code]);
        assert(it.kind === "generated" && it.question.syllabus[0] === code && it.course === c, `${c}: the learner does not serve generated questions for ${code}`);
      }
      assert(E.make({ course: "ai-sl", generator: id, seed: 4 }).stem === E.make({ course: "ai-hl", generator: id, seed: 4 }).stem, "the two courses got different mathematics");
      assert(E.make({ generator: id, seed: 4 }).course === "ai-sl", "the default course is not the home course");
      for (const c of ["aa-sl", "aa-hl"]) {
        assert(!E.generators({ course: c, syllabus: "1.6" }).some((x) => x.id === id), `AA 1.6 (another statement) was given the generator in ${c}`);
        assert(throws(() => E.make({ course: c, generator: id, seed: 4 })), `make() built it for ${c}`);
      }
    });
  });

  test("catalogue fragments: types are merged, duplicate ids and wrong codes are build errors", () => {
    // in memory, through the whole build check
    const extra = { ...testFragment.data.types[0], id: "zz-test-extra" };
    const { out, errs } = checkWith([{ file: "a.json", data: { home: "aa-hl", types: [extra], subtopics: testSubtopics } }]);
    assert(!errs.length, "build problems: " + errs.join("; "));
    const merged = browserCatalogue(out);
    const t = merged.types.find((x) => x.id === "zz-test-extra");
    assert(t && t.home === "aa-hl" && t.courses.join() === "aa-hl" && t.syllabus.join() === "1.12" && merged.types.length === QB.types.length + 1, "the fragment's type is not in the catalogue");
    if (freeSub) assert(merged.subtopics[freeSub] && merged.subtopics[freeSub].prereqs.join() === "SL1.1" && merged.subtopics[freeSub].skills.join() === "AHL1.12.modulus-argument-values", "the fragment's subtopic is not in the catalogue");
    assert(QB.types.every((x) => x.home) && !QB.types.some((x) => x.id.startsWith("zz-test")) && !loadCatalogue().types.some((x) => x.id.startsWith("zz-test")), "the catalogue on disk changed");
    const dupMain = checkWith([{ file: "a.json", data: { types: [{ ...extra, id: QB.types[0].id }] } }]).errs;
    assert(dupMain.some((e) => e.includes(`type ${QB.types[0].id} listed twice`)), "a type id already in the main file was accepted");
    const dupFrag = checkWith([{ file: "a.json", data: { home: "aa-hl", types: [extra] } }, { file: "b.json", data: { home: "aa-hl", types: [extra] } }]).errs;
    assert(dupFrag.some((e) => /type zz-test-extra listed twice \(a\.json and b\.json\)/.test(e)), "the same type id in two fragments was accepted");
    assert(checkWith([{ file: "a.json", data: { types: [], subtopics: { "SL1.1": { prereqs: [] } } } }]).errs.some((e) => /subtopic SL1.1 listed twice/.test(e)), "a subtopic already in the main file was accepted");
    // a type's codes are read in its home course's numbering
    assert(checkWith([{ file: "a.json", data: { types: [extra] } }]).errs.some((e) => /zz-test-extra: 1\.12 is not a syllabus code of aa-sl/.test(e)), "an AHL code passed without a home course");
    assert(checkWith([{ file: "a.json", data: { home: "aa-xl", types: [extra] } }]).errs.some((e) => /unknown home course aa-xl/.test(e)), "an unknown home course passed");
    assert(checkWith([{ file: "a.json", data: { home: "aa-hl", typs: [] } }]).errs.some((e) => /unknown key "typs"/.test(e)), "a misspelt key passed");
    // on disk: every .json of data/question-types/ is read, in name order
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qb-fragments-"));
    try {
      fs.mkdirSync(path.join(tmp, "data", "question-types"), { recursive: true });
      const put = (p, v) => fs.writeFileSync(path.join(tmp, "data", p), typeof v === "string" ? v : JSON.stringify(v));
      put("question-types.json", { course: "aa-sl", subtopics: [], types: [{ id: "main-type", name: "m", skills: [] }] });
      put("question-types/b.json", { home: "ai-sl", types: [{ id: "b-type", name: "b", skills: [] }] });
      put("question-types/a.json", { types: [{ id: "a-type", name: "a", skills: [], home: "aa-hl" }], subtopics: { "AHL1.12": { skills: ["AHL1.12.conjugate"] } } });
      put("question-types/README.md", "not a fragment");
      let cat = loadCatalogue(tmp);
      assert(cat.types.map((x) => `${x.id}:${x.home || ""}:${(x.courses || []).join()}`).join(" ") === "main-type:: a-type:aa-hl:aa-hl b-type:ai-sl:ai-sl" && !cat.problems.length, "fragments on disk were not merged: " + JSON.stringify(cat.types) + cat.problems.join());
      assert(JSON.stringify(cat.subtopics) === JSON.stringify([{ skills: [{ id: "AHL1.12.conjugate" }], id: "AHL1.12", prereqs: [] }]), "the subtopic on disk was not merged: " + JSON.stringify(cat.subtopics));
      put("question-types/c.json", { types: [{ id: "b-type", name: "again", skills: [] }] });
      put("question-types/d.json", "{ not json");
      cat = loadCatalogue(tmp);
      assert(cat.types.length === 3 && cat.problems.length === 2 && cat.problems.some((x) => x.includes("type b-type listed twice (data/question-types/b.json and data/question-types/c.json)")) && cat.problems.some((x) => x.startsWith("data/question-types/d.json:")), "a duplicate id or a broken file on disk was not reported: " + cat.problems.join("; "));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    assert(mergeFragments({ course: "aa-sl", types: [], subtopics: [] }, [{ file: "f", data: [] }], []).types.length === 0, "mergeFragments accepted a list");
    // the catalogue that ships: every fragment file in the folder is valid (checked by the build) and was read
    const shipped = fs.existsSync(path.join(ROOT, "data/question-types")) ? fs.readdirSync(path.join(ROOT, "data/question-types")).filter((f) => f.endsWith(".json")) : [];
    const n = shipped.reduce((sum, f) => sum + (JSON.parse(fs.readFileSync(path.join(ROOT, "data/question-types", f), "utf8")).types || []).length, 0);
    assert(practice.catalogue.types.length === JSON.parse(fs.readFileSync(path.join(ROOT, "data/question-types.json"), "utf8")).types.length + n, "the shipped fragments are not all in the catalogue");
  });

  test("rotation: distinct ways of asking come before repeats in a fresh subtopic level", () => {
    // subtopics with at least five generators at one level
    const cases = [];
    for (const code of withGens) for (const l of [1, 2, 3, 4]) {
      const pool = E.generators({ course, syllabus: code, primary: true, level: l }).map((g) => g.id);
      if (pool.length >= 5) cases.push([code, l, pool]);
    }
    assert(cases.length >= 3, `only ${cases.length} subtopic levels have five generators`);
    const run = (code, l, pool, mode) => {
      const { lr, clock } = newLearner();
      // adaptive: hold the student at this level (always right, then the level is put back)
      const hold = () => { lr.state.courses[course] = lr.state.courses[course] || { units: {}, seen: {}, lastType: null, sinceReview: 0, sinceSynoptic: 0 };
        lr.state.courses[course].units[code] = Object.assign(lr.state.courses[course].units[code] || { lastSeen: 0, realSeen: [], attempts: 0, correct: 0 },
          { level: l, rung: "generated", mastery: {rank: l}, recent: [], nextReview: null, reviewStage: 0, refresh: null, started: true }); };
      const n = Object.fromEntries(pool.map((id) => [id, 0])), order = [], seeds = new Set();
      for (let i = 0; i < 30; i++) {
        if (mode === "adaptive") hold();
        const it = mode === "fixed" ? lr.next([code], { levels: [l] }) : lr.next([code]);
        const id = it.question && it.question.generator;
        // Once every form has come up lately, Adapt borrows one from a neighbouring level.
        if (mode === "adaptive" && it.kind === "generated" && it.level !== l) {
          assert(order.length >= pool.length && pool.length <= L.CONFIG.recentForms && lr.levelsOf(code).includes(it.level), `${code} L${l}: left the level at draw ${i} while a form was free`);
          lr.record(it, answer(it, true)); clock.t += 1000;
          continue;
        }
        assert(it.kind === "generated" && it.level === l && pool.includes(id), `${code} L${l} ${mode}: draw ${i} is not a level ${l} question of the subtopic`);
        assert(!seeds.has(it.question.seed), `${code} L${l} ${mode}: a seed was used twice`);
        seeds.add(it.question.seed);
        n[id]++; order.push(id);
        if (n[id] >= 2) assert(pool.every((g) => n[g] >= 1), `${code} L${l} ${mode}: ${id} repeated at draw ${i + 1} while ${pool.filter((g) => !n[g]).join(", ")} had not been asked`);
        if (order.length >= 2 * pool.length) assert(pool.every((g) => n[g] >= 1), `${code} L${l} ${mode}: after ${i + 1} draws ${pool.filter((g) => !n[g]).join(", ")} had not been asked`);
        lr.record(it, answer(it, true));
        clock.t += 1000;
      }
      // spread evenly: no generator far ahead of another
      const counts = Object.values(n);
      if (pool.length <= 15) assert(Math.max(...counts) - Math.min(...counts) <= 2, `${code} L${l} ${mode}: uneven rotation ${JSON.stringify(n)}`);
      return order.join();
    };
    for (const [code, l, pool] of cases) for (const mode of ["fixed", "adaptive"]) {
      assert(run(code, l, pool, mode) === run(code, l, pool, mode), `${code} L${l} ${mode}: the same state gave two different orders`);
    }
    // a question that was built for next() and not handed out does not count, and a skipped one does
    const [code, l, pool] = cases[0];
    const { lr } = newLearner();
    const skipped = new Set();
    for (let i = 0; i < pool.length; i++) skipped.add(lr.next([code], { levels: [l] }).question.generator);   // never recorded
    assert(skipped.size === pool.length, `skipping through ${code} L${l} showed ${skipped.size} of its ${pool.length} generators`);
  });

  test("question types: a narrowed subtopic is practised with the chosen types only, at the nearest level they have", () => {
    const real = L.realIndex(QB, course);
    const probe = newLearner().lr;
    const names = new Map(QB.types.map((t) => [t.id, t.name]));
    for (const c of withGens) {
      const ts = probe.typesOf(c), pool = E.generators({ course, syllabus: c, primary: true }).filter((g) => g.levels.some((l) => l >= 1 && l <= 4));
      assert(ts.length === new Set(pool.map((g) => g.type)).size && ts.reduce((sum, t) => sum + t.generators, 0) === pool.length, `typesOf(${c}) does not match its generators`);
      assert(ts.every((t) => t.name === names.get(t.id) && t.levels.length && t.levels.every((l) => probe.levelsOf(c).includes(l))), `typesOf(${c}): a name or a level is wrong`);
    }
    const noGen = QB.statements[course].map((x) => x.code).find((c) => !withGens.includes(c));
    if (noGen) assert(probe.typesOf(noGen).length === 0, "a subtopic with real questions only lists question types");
    const code = withGens.find((c) => probe.typesOf(c).length >= 4);
    const other = withGens.find((c) => c.split(".")[0] !== code.split(".")[0] && probe.typesOf(c).length >= 2);
    assert(code && other, "no subtopic with four question types");
    const all = probe.typesOf(code).map((t) => t.id), two = all.slice(1, 3);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    assert(same(probe.narrowing({ [code]: [two[1], "no-such-type", two[0]] }), { [code]: two }), "narrowing() did not clean the list");
    assert(same(probe.narrowing({ [code]: all, [other]: [], zz: ["x"] }), {}) && same(probe.narrowing({ [code]: ["no-such-type"] }), {}) && same(probe.narrowing(null), {}), "a list of all, none or unknown types should not narrow");

    // adaptive, mixed with a whole subtopic: always right, to the exam rung
    const types = { [code]: two };
    const allowed = new Set(probe.typesOf(code).filter((t) => two.includes(t.id)).flatMap((t) => t.levels));
    {
      const { lr, clock } = newLearner();
      let mine = 0, others = new Set(), exam = false;
      for (let i = 0; i < 60; i++) {
        const it = lr.next([code, other], { types });
        if (it.unit === code && it.reason === "exam") exam = true;
        if (it.unit === code && it.kind === "generated") {
          mine++;
          assert(two.includes(it.type) && two.includes(it.question.type), `${code}: served ${it.type}, which was not chosen`);
          assert(allowed.has(it.level), `${code}: level ${it.level} is not a level of the chosen types`);
          assert(same(it.types, two), "the item does not carry the chosen types");
        } else if (it.unit === code) { exam = true; assert(it.kind === "real" && ["exam", "review"].includes(it.reason), "unexpected item for the narrowed subtopic"); }
        else { assert(it.types === undefined, "the whole subtopic carries a type choice"); if (it.kind === "generated") others.add(it.type); }
        lr.record(it, answer(it, true));
        clock.t += 1000;
      }
      // A student starts in the middle, so not every level of the chosen types need be visited.
      assert(mine >= 2 && exam === allowed.has(4), `${code}: ${mine} narrowed questions, exam rung ${exam}, top selected ${Math.max(...allowed)}`);
      assert(others.size >= 2, "the other subtopic was narrowed too");
      assert((lr.summary([code])[0].milestone >= 5) === allowed.has(4), "narrowed practice should not grant Exam Ready on easier variants alone");
    }

    // chosen types that lack levels the subtopic has: the nearest level, up and down the levels they have
    let found = null;
    for (const c of withGens) {
      const ls = probe.levelsOf(c), ts = probe.typesOf(c);
      const t = ts.length >= 2 && ts.find((x) => x.levels.length < ls.length && !x.levels.includes(2));
      if (t) { found = [c, t, ls]; break; }
    }
    assert(found, "no question type that lacks level 2 in a subtopic that has it");
    const [c2, t2, ls2] = found;
    const sel = { [c2]: [t2.id] };
    const near = (want) => t2.levels.reduce((best, l) => (Math.abs(l - want) < Math.abs(best - want) ? l : best), t2.levels[0]);
    {
      const { lr, clock } = newLearner();
      const first = lr.next([c2], { types: sel });
      assert(first.kind === "generated" && first.type === t2.id && first.level === near(2), `${c2} narrowed to ${t2.id}: started at level ${first.level}, nearest to 2 is ${near(2)}`);
      const levels = [];
      for (let i = 0, it = first; i < 4 * t2.levels.length + 2; i++, it = lr.next([c2], { types: sel })) {
        if (it.kind !== "generated") break;
        assert(it.type === t2.id && t2.levels.includes(it.level), `${c2}: served ${it.type} at level ${it.level}`);
        levels.push(it.level);
        const { change } = lr.record(it, answer(it, true));
        if (change && change.kind === "up") assert(t2.levels.includes(change.to), `moved up to level ${change.to}, which ${t2.id} does not have`);
        clock.t += 1000;
      }
      assert(levels.length >= 2 && levels.every(level => t2.levels.includes(level)), `${c2}: chosen type lost its level restriction`);
      const highest = Math.max(...t2.levels);
      assert(lr.summary([c2])[0].milestone <= Math.min(5, highest + 1), "narrowed easy wins granted an unsupported rank");
      // always wrong: down the chosen types' levels only
      const w = newLearner();
      for (let i = 0; i < 12; i++) {
        const it = w.lr.next([c2], { types: sel });
        if (it.reason === "refresh") break;
        assert(it.kind === "generated" && it.type === t2.id && t2.levels.includes(it.level), `${c2}: a wrong answer led to ${it.type} level ${it.level}`);
        w.lr.record(it, answer(it, false));
        w.clock.t += 1000;
      }
      // fixed level, asked for levels the chosen type does not have
      const missing = ls2.filter((l) => !t2.levels.includes(l));
      const f = newLearner();
      for (let i = 0; i < 6; i++) {
        const it = f.lr.next([c2, other], { levels: [missing[0]], types: sel });
        if (it.unit === c2) assert(it.kind === "generated" && it.type === t2.id && it.level === t2.levels.reduce((best, l) => (Math.abs(l - missing[0]) < Math.abs(best - missing[0]) ? l : best), t2.levels[0]), `fixed level ${missing[0]} on ${c2}: got ${it.type} level ${it.level}`);
        assert(f.lr.record(it, answer(it, true)).change === null, "fixed practice moved a level");
      }
      // the worksheet
      const ws = E.worksheet({ course, scope: [c2], count: 4, levels: { [missing[0]]: 1 }, seed: 2, real, types: sel });
      assert(ws.items.length === 4 && ws.items.every((x) => x.kind === "generated" && x.question.type === t2.id && t2.levels.includes(x.question.level)), `worksheet on ${c2} narrowed to ${t2.id}: ${ws.items.map((x) => (x.question ? x.question.type + " L" + x.question.level : "real")).join(", ")}`);
    }
    const opts = { course, scope: [code, other], count: 12, levels: { 2: 1, 3: 1 }, seed: 3, real };
    const sheet = E.worksheet({ ...opts, types });
    assert(same(sheet, E.worksheet({ ...opts, types })), "a narrowed worksheet is not reproducible");
    assert(sheet.items.length === 12 && sheet.items.filter((x) => x.code === code).length === 6, "a narrowed worksheet lost questions");
    assert(sheet.items.every((x) => x.code !== code || (x.kind === "generated" && two.includes(x.question.type))), "the worksheet used a type that was not chosen");
    assert(same(E.worksheet({ ...opts, types: { [code]: ["no-such-type"], [other]: [] } }), E.worksheet(opts)) && same(E.worksheet({ ...opts, types: { [code]: all } }), E.worksheet(opts)), "a list of all or unknown types changed the worksheet");
    // a worksheet works through a subtopic's generators before using one again
    const big = withGens.map((c) => [c, E.generators({ course, syllabus: c, primary: true }).filter((g) => g.levels.includes(2)).length]).sort((x, y) => y[1] - x[1])[0];
    assert(big[1] >= 4, "no subtopic with four generators at level 2");
    const one = E.worksheet({ course, scope: [big[0]], count: big[1], levels: { 2: 1 }, seed: 1, real });
    assert(new Set(one.items.map((x) => x.question.generator)).size === big[1], `${big[1]} questions on ${big[0]} used ${new Set(one.items.map((x) => x.question.generator)).size} generators of ${big[1]}`);
  });

  // The page downloads one course at a time (practice-load.js and practice-bundle/). Run the scripts of
  // practice.html as a browser would, and compare with an engine that has every generator file.
  const same = "the Practice page's downloads: each course gets the same questions, worksheets and sessions as the full engine";
  try {
    const html = fs.readFileSync(path.join(ROOT, "practice.html"), "utf8");
    const read = (src) => fs.readFileSync(path.join(ROOT, src.replace(/\?.*/, "")), "utf8");
    const scripts = [...html.matchAll(/<script src="(?:\.\/)?(assets\/js\/(?:practice-load|practice-bundle\/|engine\/)[^"]*)"([^>]*)>/g)];
    assert(!/engine\/generators\//.test(html), "practice.html still loads the generator files one by one");
    const box = () => { const b = { setTimeout }; b.window = b.globalThis = b; return vm.createContext(b); };
    const full = box();
    vm.runInContext("window.QB_TYPES = " + JSON.stringify(QB) + ";", full);
    for (const f of [...ENGINE_FILES, ...generatorFiles().sort().map((g) => "generators/" + g)]) vm.runInContext(fs.readFileSync(path.join(ROOT, ENGINE_DIR, f), "utf8"), full, { filename: f });
    const probe = (box, course) => vm.runInContext(`(function (course) {
      var E = QBEngine, L = E.learner, codes = QB_TYPES.statements[course].map(function (s) { return s.code; }), out = [];
      out.push(E.generators({ course: course }).map(function (g) { return [g.id, g.title, g.levels, g.syllabus, g.skills]; }));
      [1, 2, 3].forEach(function (seed) {
        out.push(E.worksheet({ course: course, scope: codes.filter(function (c, i) { return i % 7 === seed; }), count: 15, levels: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, seed: seed, real: L.realIndex(QB_TYPES, course) }).items.map(function (x) { return x.question ? [x.question.generator, E.signature(x.question)] : x.questionId; }));
      });
      codes.forEach(function (code, i) {
        var t = 1800000000000, lr = L.createLearner({ course: course, catalogue: QB_TYPES, backend: L.memoryBackend(), seedNonce: "same", now: function () { return (t += 60000); } });
        out.push(lr.typesOf(code, true), lr.prerequisites(code));
        for (var k = 0; k < 12; k++) {
          var it = lr.next([code]);
          out.push(it.kind === "generated" ? [it.question.generator, it.reason, it.message || "", E.signature(it.question)] : [it.kind, it.questionId]);
          if (it.kind === "none") break;
          lr.record(it, { correct: i % 3 === 0 || (i % 3 === 1 && k % 2 === 0) });
        }
      });
      return JSON.stringify(out);
    })(${JSON.stringify(course)})`, box);
    const courses = Object.keys(QB.statements);
    // a fresh page for each course, then one page that opens all four, the last course first
    const visits = [...courses.map((c) => [c]), courses.slice().reverse()];
    for (const visit of visits) {
      const page = box(), asked = [];
      page.QB_COURSE = { get: () => visit[0] };
      page.document = {
        currentScript: { getAttribute: (name) => (scripts.find((x) => x[1].includes("practice-load"))[2].match(new RegExp(name + '="([^"]*)"')) || [])[1] || null },
        createElement: () => ({ remove() {} }),
        head: { append(s) { asked.push(s.src); setTimeout(() => { vm.runInContext(read(s.src), page, { filename: s.src }); s.onload(); }, asked.length % 3); } },
      };
      for (const [, src] of scripts) vm.runInContext(read(src), page, { filename: src });
      for (const course of visit) {
        await page.QB_PRACTICE_LOAD.load(course);
        assert(probe(page, course) === probe(full, course), `${course} differs from the full engine${visit.length > 1 ? " after switching course" : ""}`);
      }
      assert(new Set(asked).size === asked.length, "a file was downloaded twice");
      if (visit.length === 1) assert(page.QBEngine.registry.length < full.QBEngine.registry.length, `${visit[0]} downloads every generator`);
    }
    tests.push([same, null]);
  } catch (e) { tests.push([same, e.stack || String(e)]); }

  let failedTests = 0;
  for (const [name, err] of tests) { if (err) failedTests++; console.log(`${err ? "FAIL" : "ok  "} ${name}${err ? "\n       " + err : ""}`); }
  console.log(`Engine tests: ${tests.length - failedTests} passed, ${failedTests} failed`);
  if (failedTests) failedGens++;
}

if (failedGens) { console.error("check-engine: FAILED"); process.exit(1); }
console.log("check-engine: all checks passed");
