import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E = loadEngine();
const data = readFileSync(new URL("../assets/js/question-types.js", import.meta.url), "utf8");
const catalogue = JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/, ""));
E.useCatalogue(catalogue);
const r11a = "t5-kinematics-distance/relative-velocity-gap-and-first-meeting/equation";
const r11b = "t5-kinematics-distance/distance-only-while-speed-increases/graph";
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  const matching = E.generators({course, level:3, syllabus:"5.9"}).filter(g => [r11a,r11b].includes(g.id));
  assert.equal(matching.length, course.startsWith("aa") ? 2 : 0);
  assert.ok(!E.generators({course, level:5}).some(g => [r11a,r11b].includes(g.id)));
  for (const g of matching) {
    const profile = E.make({course,generator:g.id,level:3,seed:42});
    assert.equal(profile.calculator,false);
    assert.deepEqual(profile.syllabus,["5.9"]);
    const sheet = E.worksheet({course,scope:["5.9"],types:{"5.9":["t5-kinematics-distance"]},count:12,levels:{3:1},seed:53});
    assert.ok(sheet.items.some(it => it.question?.generator === g.id && it.question.level === 3));
  }
}
function fixture(generator, match) {
  for (let seed=0; seed<10000; seed++) {
    const q = E.make({course:"aa-sl",generator,level:3,seed});
    if (match(q.params)) return q;
  }
  assert.fail("The original worked fixture was not generated");
}
// Reproduce both exact worked checks from #319's R11 evidence comment.
const robots = fixture(r11a, ({a,u,b,gap}) => a===1 && u===1 && b===3 && gap===6);
assert.deepEqual(robots.parts.slice(0,3).map(p=>p.answer.value), [2,8,6]);
assert.ok(robots.parts[1].working.some(s=>s.includes("- 2t - 6")));
const graph = fixture(r11b, ({pts}) => JSON.stringify(pts) === "[[0,-1],[2,-3],[4,0],[6,2]]");
const rounds = graph.parts[0].answer;
assert.equal(rounds.values[rounds.correct],"outer");
assert.match(rounds.options[rounds.correct],/\(0,2\).*\(4,6\)/);
assert.equal(graph.parts[1].answer.value,6);
assert.equal(graph.parts[2].answer.value,-2);
const pathPieces = E.graph.pieces(graph.graph);
assert.equal(pathPieces.length,3);
for (let i=0; i<pathPieces.length; i++) {
  const path = pathPieces[i][0];
  assert.deepEqual([path[0].x,path[0].y], graph.params.pts[i]);
  assert.deepEqual([path.at(-1).x,path.at(-1).y], graph.params.pts[i+1]);
}
const variants = new Set();
for (let seed=0; seed<100; seed++) {
  const a = E.make({course:"aa-sl",generator:r11b,level:3,seed}).parts[0].answer;
  variants.add(a.values[a.correct]);
}
assert.deepEqual([...variants].sort(),["middle","outer"]);
console.log("Practice wave R11-A/B: exact researched fixtures, distinct velocity models, course scope, both graph interval choices, and native worksheets.");
