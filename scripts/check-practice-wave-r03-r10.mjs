import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E = loadEngine();
const data = readFileSync(new URL("../assets/js/question-types.js", import.meta.url), "utf8");
const catalogue = JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/, ""));
E.useCatalogue(catalogue);
const r03 = "t3-ahl-trig-symmetry/centres-of-a-two-harmonic-graph/equation";
const r10 = "t3-ai-voronoi/nearest-and-in-range-after-a-site-closes/words";
const ai = ["ai-sl","ai-hl"];
for (const course of ["aa-sl","aa-hl",...ai]) {
  const challenge = E.generators({course, level:5}).find(g => g.id === r03);
  const exam = E.generators({course, level:4, syllabus:"3.6"}).find(g => g.id === r10);
  assert.equal(Boolean(challenge), course === "aa-hl");
  assert.equal(Boolean(exam), ai.includes(course));
  assert.ok(!E.generators({course, level:3}).some(g => g.id === r03));
  if (challenge) assert.deepEqual(challenge.syllabus, ["3.11","2.14"]);
  if (exam) assert.deepEqual(exam.syllabus, ["3.6"]);
}

const state = new Map(), backend = { getItem: k => state.get(k) ?? null, setItem: (k,v) => state.set(k,v) };
const L = E.learner.createLearner({ course:"aa-hl", catalogue, backend, now:() => 1 });
L.state.salt = "r03-r10-geometry";
const scope = ["3.11","2.14"], mode = { levels:[5], mixUnits:true };
const exactChallenge = () => {
  for (let i=0; i<20; i++) {
    const ret = L.next(scope, mode);
    if (ret.question?.generator === r03) return ret.question;
  }
};
const trig = exactChallenge();
assert.ok(trig);
assert.equal(trig.calculator, false);
assert.deepEqual(trig.syllabus, scope);
assert.equal(L.next(["3.11"], mode).kind, "none");
assert.equal(state.size, 0);

// Explicit engine-only level-five worksheet; the visible worksheet UI remains at levels 1–4.
const trigSheet = E.worksheet({course:"aa-hl", scope, count:5, levels:{5:1}, seed:29});
const trigItems = trigSheet.items.filter(it => it.question?.generator === r03);
assert.ok(trigItems.length && trigItems.every(it => it.question.level === 5 && it.question.parts.length === 5));
for (const course of ai) {
  const sheet = E.worksheet({course, scope:["3.6"], types:{"3.6":["t3-ai-voronoi"]}, count:8, levels:{4:1}, seed:20});
  assert.ok(sheet.items.some(it => it.question?.generator === r10 && it.question.parts.length === 6));
}
// In addition to positions and labels, genuinely vary the geometry of the sites.
const shapes = new Set(), ties = new Set();
for (let seed=0; seed<100; seed++) {
  const q = E.make({course:"ai-sl",generator:r10,level:4,seed});
  const [A,...s] = q.params.sites;
  const rays = s.map(p => Math.hypot(p[0]-A[0],p[1]-A[1])).sort((a,b) => a-b);
  shapes.add((rays[2]/rays[0]).toFixed(6));
  const ans = q.parts[3].answer;
  ties.add(ans.values[ans.correct]);
}
assert.ok(shapes.size >= 4 && ties.size === 3);
console.log("Practice wave R03-B/R10-B: exact school scope, no-calculator proof, worksheet generation, varying Voronoi shapes and labels.");
