import assert from "node:assert/strict";
import { loadEngine } from "./lib/practice-build.mjs";

const E = loadEngine();
const generator = "t3-ahl-inverse-trig/composite/equation";
for (let seed = 1; seed <= 600; seed++) {
  const q = E.make({ course: "aa-hl", generator, level: 2, seed });
  const a = q.parts[1].answer;
  const { f2, al } = q.params;
  const radians = al * Math.PI / 180;
  const coefficient = Math.round(Math[{"cos":"acos","sin":"asin","tan":"atan"}[f2]](Math[f2](radians)) * 180 / Math.PI);
  assert.ok(E.acceptsPi(a));
  for (const correct of [coefficient + "pi/180", coefficient + " * π / 180", a.value.toPrecision(3)]) {
    assert.equal(E.mark(q, "b", correct).correct, true, correct);
  }
  assert.equal(E.mark(q, "b", (coefficient * 100000 + 1) + "pi/18000000").correct, false);
  assert.equal(E.mark(q, "b", al + "pi/180").correct, false);
  assert.ok(E.mark(q, "a", "pi/3").invalid);
}
function fake(display, value, exact = true) {
  return { parts: [{ label: "a", answer: { kind: "number", display, value, exact, sigfigs: 3 } }] };
}
const q = fake("$-\\dfrac{\\pi}{3}$", -Math.PI / 3);
for (const input of ["−π/3", "- 2 * Pi / 6", "-1*pi/3"]) assert.equal(E.mark(q,"a",input).correct,true);
for (const input of ["pi/0", "pi^2", "pi+1", "3e8*pi", "1 2pi", "2*pi/-6", "++pi", "alert(1)", "999999999999999999*pi", "pi".repeat(100)]) {
  assert.ok(E.mark(q, "a", input).invalid, input);
}
for (const [display,exact] of [["$\\dfrac{1}{4\\pi}$",true],["$1+\\pi$",true],["$\\pi^2$",true],["$1.23$",false],["$\\pi$",false]]) {
  assert.equal(E.acceptsPi(fake(display, 1, exact).parts[0].answer), false, display);
  // Sums and logarithms can be typed too: readable, but still wrong here. Anything else cannot be read.
  const r=E.mark(fake(display, 1, exact), "a", "pi");
  assert.equal(r.correct,false);
  assert.equal(Boolean(r.invalid),!E.acceptsExactForm(fake(display, 1, exact).parts[0].answer));
}
for (const input of ["1/2", "0,5", "0.5", "+.5"]) {
  assert.equal(E.mark(fake("$\\dfrac{1}{2}$", 0.5), "a", input).correct, true);
}
assert.ok(Number.isNaN(E.parseNumber("pi/3")));
console.log("600 inverse-trigonometry variants checked independently, exact/scaled pi forms, decimal fallback, unrelated inputs and expression rejection.");
