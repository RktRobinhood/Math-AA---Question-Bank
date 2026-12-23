/* More kinds of question for the AA SL subtopics 3.1 to 3.4, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-5.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, poly, lin, expr, coef, surd, piFrac, factor, sf, dp, deg, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (text, value, why) => ({ text, value, why });
  const M = (s) => `$${s}$`;
  // wrong answers worth a comment; any that equal the right answer are dropped
  const mis = (v, ...list) => ({ misconceptions: list.filter(([w]) => Math.abs(w - v) > 1e-9).map(([value, text]) => ({ value, text })) });
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // these go beyond the AI treatment of a statement the courses share
  const AA_ONLY = new Set("t1-vary-log-between t1-vary-log-argument t1-vary-log-unknown-base t1-vary-log-counting".split(" "));
  const add = (type, level, code, skills, unknown, representation, title, build, calculator = level === 4) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, ...(AA_ONLY.has(type) ? { notFor: ["ai-sl", "ai-hl"] } : {}) }, [{ type, unknown, representation, levels: [level], syllabus: code.split(" "), skills: skills.split(" ").map((s) => (/^SL/.test(s) ? s : `SL${code.split(" ")[0]}.${s}`)), title, build }]);
  const tidy = (x) => Number(x.toPrecision(12));
  // too close to a rounding boundary at three significant figures
  const edge = (v) => { const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const NAMES = ["Aisha", "Ben", "Chloe", "Diego", "Emma", "Farid", "Grace", "Hugo", "Ines", "Jonas"];
  const RAD = Math.PI / 180;
  const pol = (r, a) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD)];
  const pt3 = (n, p) => `\\mathrm{${n}}\\left(${p.map(num).join(",\\, ")}\\right)`;
  const seg = (s) => `[\\mathrm{${s}}]`;
  const ang = (a, b, c) => `\\mathrm{${a}\\hat{${b}}${c}}`;
  const val = (v) => (Number.isInteger(tidy(v)) ? ans.int(tidy(v)) : ans.sf(v));
  const say = (v) => (Number.isInteger(tidy(v)) ? num(tidy(v)) : `${sf(v)}`);
  const SF3 = "(to three significant figures)";

  // ======== 3.1 Space, volume, surface area ========
  add("t3-vary-space-midpoint", 1, "3.1", "midpoint-3d", "midpoint-coordinates", "equation", "Midpoint of a segment in space", ({ rng }) => {
    const { A, B } = until(() => { const A = [0, 1, 2].map(() => rng.int(-8, 9)), B = [0, 1, 2].map(() => rng.int(-8, 9)); return A.every((v, i) => v !== B[i] && (v + B[i]) % 2 === 0 && v + B[i]) && { A, B }; }), m = A.map((v, i) => (v + B[i]) / 2), [i, j] = rng.sample([0, 1, 2], 2).sort(), L = "xyz";
    const part = (k) => P(`Find the $${L[k]}$-coordinate of $\\mathrm{M}$.`, 1, ans.int(m[k], mis(m[k], [(B[k] - A[k]) / 2, "Add the two coordinates before you halve. Do not subtract."])), `$\\dfrac{${num(A[k])} + ${paren(B[k])}}{2} = ${num(m[k])}$`);
    return { params: { A, B, i, j }, stem: `The point $\\mathrm{M}$ is the midpoint of the line segment joining $${pt3("A", A)}$ and $${pt3("B", B)}$.`, parts: [part(i), part(j)] };
  });
  const CUBE = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
  add("t3-vary-angle-in-a-cuboid", 1, "3.1", "angle-line-plane", "choose-the-angle", "diagram", "Choose the angle between a line and a face", ({ rng }) => {
    const w = rng.int(6, 9), d = rng.int(3, 4), h = rng.int(3, 6), at2 = ([x, y, z]) => [x * w + y * d * 0.8, y * d * 0.6 + z * h], pos = Object.fromEntries(Object.entries(CUBE).map(([k, v]) => [k, at2(v)]));
    const s = rng.pick(Object.keys(CUBE)), ax = rng.int(0, 2), name = (p) => Object.keys(CUBE).find((k) => CUBE[k].every((v, i) => v === p[i])), S = CUBE[s], t = name(S.map((v) => 1 - v)), f = name(S.map((v, i) => (i === ax ? v : 1 - v)));
    const face = { "00": "ABFE", "01": "DCGH", "10": "ADHE", "11": "BCGF", "20": "ABCD", "21": "EFGH" }, F = face[`${ax === 0 ? 1 : ax === 1 ? 0 : 2}${S[ax]}`], [e1, e2] = [0, 1, 2].filter((i) => i !== ax).map((i) => name(S.map((v, k) => (k === i ? 1 - v : v))));
    const o = (a, b, c, why) => O(M(ang(a, b, c)), [a, b, c], why), edge2 = `This is the angle between ${M(seg(s + t))} and one edge of the face. Use the point of the face directly opposite $\\mathrm{${t}}$.`;
    const dash = ["DA", "DC", "DH"], lines = ["AB", "BC", "EF", "FG", "GH", "HE", "AE", "BF", "CG", ...dash].map((e) => ({ type: "line", from: pos[e[0]], to: pos[e[1]], ...(dash.includes(e) ? { dashed: true } : {}) }));
    return { params: { s, t, F }, graph: { alt: "A cuboid with its eight vertices labelled and one diagonal drawn", shapes: [...lines, { type: "line", from: pos[s], to: pos[t] }, ...Object.keys(CUBE).map((k) => ({ type: "point", at: pos[k], label: k }))] }, stem: `The diagram shows a cuboid. Its base is $\\mathrm{ABCD}$, and $\\mathrm{E}$, $\\mathrm{F}$, $\\mathrm{G}$ and $\\mathrm{H}$ are directly above $\\mathrm{A}$, $\\mathrm{B}$, $\\mathrm{C}$ and $\\mathrm{D}$.`, parts: [
      P(`Which angle is the angle between the line $${seg(s + t)}$ and the face $\\mathrm{${F}}$?`, 1, ans.choice(rng, o(t, s, f), [o(s, t, f, "This is the angle between the line and an edge that is perpendicular to the face."), o(t, s, e1, edge2), o(t, s, e2, edge2)]), `The line meets the face at $\\mathrm{${s}}$.`, `The point of the face nearest to $\\mathrm{${t}}$ is $\\mathrm{${f}}$, because $${seg(t + f)}$ is perpendicular to the face.`, `The angle is between $${seg(s + t)}$ and $${seg(s + f)}$, so it is $${ang(t, s, f)}$.`)] };
  });
  add("t3-vary-cone-in-cylinder", 1, "3.1", "volume-solids", "compare-cone-and-cylinder", "words", "A cone inside a cylinder", ({ rng }) => {
    const v = rng.int(12, 160), c = rng.pick([["A cone made of ice", "a cylindrical glass"], ["A wooden cone", "a cylindrical box"], ["A solid plastic cone", "a cylindrical container"]]), rev = rng.bool();
    return { params: { v, rev }, stem: `${c[0]} fits exactly inside ${c[1]}. The cone and the cylinder have the same radius and the same height. The volume of the ${rev ? `cone is $${v}` : `cylinder is $${3 * v}`}\\text{ cm}^{3}$.`, parts: [
      P(`Find the volume of the ${rev ? "cylinder" : "cone"}, in cubic centimetres.`, 1, ans.int(rev ? 3 * v : v), "The volume of a cone is one third of the volume of a cylinder with the same radius and height.", rev ? `$3 \\times ${v} = ${3 * v}$` : `$${frac(1, 3)} \\times ${3 * v} = ${v}$`),
      P("Find the volume of the empty space in the cylinder, in cubic centimetres.", 1, ans.int(2 * v), `$${3 * v} - ${v} = ${2 * v}$`)] };
  });
  add("t3-vary-solid-from-volume", 2, "3.1", "volume-solids surface-area", "radius-from-volume", "words", "Find a radius from a volume", ({ rng }) => {
    const kind = rng.pick(["sphere", "cylinder", "cone"]), pi = (n) => (n === 1 ? "\\pi" : `${num(n)}\\pi`);
    if (kind === "sphere") {
      const r = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), V = [4 * r ** 3, 3], u = rng.pick(["cm", "m", "mm"]), U = { cm: "centimetres", m: "metres", mm: "millimetres" }[u];
      return { params: { kind, V: V[0] / V[1] }, stem: `A solid sphere has volume $${piFrac(...V)}\\text{ ${u}}^{3}$.`, parts: [
        P(`Find the radius of the sphere, in ${U}.`, 2, ans.int(r), `$\\dfrac{4}{3}\\pi r^{3} = ${piFrac(...V)}$, so $r^{3} = ${num(r ** 3)}$.`, `$r = ${r}$`),
        P(`Find the exact surface area of the sphere, in square ${U}.`, 2, ans.exact(4 * Math.PI * r * r, pi(4 * r * r)), `$4\\pi r^{2} = 4\\pi \\times ${r}^{2} = ${pi(4 * r * r)}$`)] };
    }
    if (kind === "cylinder") {
      const r = rng.int(2, 9), h = until(() => { const v = rng.int(3, 20); return v !== r && v; });
      return { params: { kind, V: r * r * h, h }, stem: `A closed cylinder has height $${h}\\text{ cm}$ and volume $${pi(r * r * h)}\\text{ cm}^{3}$.`, parts: [
        P("Find the radius of the cylinder, in centimetres.", 2, ans.int(r), `$\\pi r^{2} \\times ${h} = ${pi(r * r * h)}$, so $r^{2} = ${r * r}$.`, `$r = ${r}$`),
        P("Find the exact total surface area of the cylinder, in square centimetres.", 2, ans.exact(2 * Math.PI * r * (r + h), pi(2 * r * (r + h)), mis(2 * Math.PI * r * (r + h), [2 * Math.PI * r * h, "Add the areas of the two circular ends."])), `$2\\pi r h + 2\\pi r^{2} = 2\\pi \\times ${r} \\times ${h} + 2\\pi \\times ${r}^{2}$`, `$= ${pi(2 * r * h)} + ${pi(2 * r * r)} = ${pi(2 * r * (r + h))}$`)] };
    }
    const [r, h, l] = rng.pick([[3, 4, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [12, 5, 13], [8, 15, 17]]), V = (r * r * h) / 3;
    return { params: { kind, V, h }, stem: `A solid cone has height $${h}\\text{ cm}$ and volume $${pi(V)}\\text{ cm}^{3}$.`, parts: [
      P("Find the radius of the base, in centimetres.", 2, ans.int(r), `$\\dfrac{1}{3}\\pi r^{2} \\times ${h} = ${pi(V)}$, so $r^{2} = ${r * r}$.`, `$r = ${r}$`),
      P("Find the exact area of the curved surface, in square centimetres.", 2, ans.exact(Math.PI * r * l, pi(r * l), mis(Math.PI * r * l, [Math.PI * r * h, "Use the slant height, not the vertical height."])), `The slant height is $\\sqrt{${r}^{2} + ${h}^{2}} = ${l}$.`, `$\\pi r l = \\pi \\times ${r} \\times ${l} = ${pi(r * l)}$`)] };
  });
  add("t3-vary-pyramid-exact", 3, "3.1 3.2", "volume-solids surface-area angle-line-plane", "pyramid-from-its-volume", "words", "A square pyramid from its volume", ({ rng }) => {
    const [a, h, l] = until(() => { const t = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]]), k = rng.int(1, 3); return t[0] * k <= 20 && t[1] * k <= 40 && t.map((x) => x * k); }), s = 2 * a, V = (s * s * h) / 3, u = rng.pick([["cm", "centimetres"], ["m", "metres"]]);
    return { params: { s, V }, stem: `A solid pyramid has a square base $\\mathrm{ABCD}$ with sides of length $${s}\\text{ ${u[0]}}$. Its vertex $\\mathrm{V}$ is directly above the centre of the base. The volume of the pyramid is $${num(V)}\\text{ ${u[0]}}^{3}$. The point $\\mathrm{M}$ is the midpoint of $${seg("AB")}$.`, parts: [
      P(`Find the height of the pyramid, in ${u[1]}.`, 2, ans.int(h), `$\\dfrac{1}{3} \\times ${s}^{2} \\times h = ${num(V)}$`, `$h = ${num(3 * V)} \\div ${s * s} = ${h}$`),
      P(`Find the length of $${seg("VM")}$, in ${u[1]}.`, 2, ans.int(l, mis(l, [Math.sqrt(h * h + s * s), "The distance from the centre of the base to $\\mathrm{M}$ is half of the side."])), `The distance from the centre of the base to $\\mathrm{M}$ is $${a}$.`, `$\\mathrm{VM} = \\sqrt{${h}^{2} + ${a}^{2}} = ${l}$`),
      P(`Find the total surface area of the pyramid, in square ${u[1]}.`, 2, ans.int(s * s + 2 * s * l), `Each sloping face has area $\\dfrac{1}{2} \\times ${s} \\times ${l} = ${num(a * l)}$.`, `$${s}^{2} + 4 \\times ${num(a * l)} = ${num(s * s + 4 * a * l)}$`),
      P("The angle between the line $" + seg("VM") + "$ and the base is $\\theta$. Find the exact value of $\\tan\\theta$.", 1, ans.frac(h, a), `$\\tan\\theta = \\dfrac{\\text{height}}{\\text{half of the side}} = ${frac(h, a)}$`)] };
  });
  add("t3-vary-spheres-in-water", 3, "3.1", "volume-solids surface-area", "rise-in-water-level", "words", "Solid spheres placed in a tank of water", ({ rng }) => {
    const { R, r, n, rise, m } = until(() => { const R = rng.int(4, 12), r = rng.int(1, 6), n = rng.int(2, 9), q = 4 * r ** 3, rise = (q * n) / (3 * R * R), m = rng.int(n + 1, 30), other = (q * m) / (3 * R * R); return r < R && Number.isInteger(rise) && Number.isInteger(other) && rise <= 12 && other <= 30 && { R, r, n, rise, m }; }), H = (4 * r ** 3 * m) / (3 * R * R), what = rng.pick(["glass", "steel", "stone"]);
    const base = R * R, one = [4 * r ** 3, 3];
    return { params: { R, r, n, H }, stem: `A cylindrical tank of radius $${R}\\text{ cm}$ stands on a horizontal table and contains some water. Solid ${what} spheres of radius $${r}\\text{ cm}$ are placed in the tank. Every sphere is completely under the water, and no water flows out.`, parts: [
      P(`Find the exact volume of $${n}$ spheres, in cubic centimetres.`, 2, ans.exact((n * 4 * Math.PI * r ** 3) / 3, piFrac(n * 4 * r ** 3, 3)), `One sphere has volume $\\dfrac{4}{3}\\pi \\times ${r}^{3} = ${piFrac(...one)}$.`, `$${n}$ spheres have volume $${piFrac(n * 4 * r ** 3, 3)}$.`),
      P(`Find the distance that the water level rises when $${n}$ spheres are placed in the tank, in centimetres.`, 2, ans.int(rise), `The extra volume is a cylinder of radius $${R}$: $\\pi \\times ${R}^{2} \\times x = ${piFrac(n * 4 * r ** 3, 3)}$.`, `$x = ${num((n * 4 * r ** 3) / 3)} \\div ${base} = ${rise}$`),
      P(`Find the number of spheres needed to raise the water level by a total of $${H}\\text{ cm}$.`, 2, ans.int(m), `$k$ spheres need $k \\times ${piFrac(...one)} = \\pi \\times ${R}^{2} \\times ${H} = ${num(base * H)}\\pi$.`, `$k = ${m}$`)] };
  });

  // ======== 3.2 Triangles ========
  add("t3-vary-which-rule", 1, "3.2", "sine-rule cosine-rule-side cosine-rule-angle", "choose-the-rule", "words", "Which rule do you need first?", ({ rng }) => {
    const [A, B, C] = rng.pick([["A", "B", "C"], ["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"]]), a = rng.int(6, 15), b = rng.int(6, 15), c = until(() => { const v = rng.int(6, 15); return v < a + b && v > Math.abs(a - b) && a * a + b * b !== v * v && a * a + v * v !== b * b && b * b + v * v !== a * a && v; }), t = until(() => { const v = rng.int(35, 110); return v !== 90 && v !== 60 && v; }), u = until(() => { const v = rng.int(30, 65); return t + v !== 90 && v; }), L = (x, y, n) => `$\\mathrm{${x}${y}} = ${n}\\text{ cm}$`, AN = (x, y, z, n) => `$${ang(x, y, z)} = ${n}^\\circ$`;
    const k = rng.pick([["cos", `${L(A, B, c)}, ${L(A, C, b)} and ${AN(B, A, C, t)}`, `the length of $${seg(B + C)}$`, "You know two sides and the angle between them. No side is paired with its opposite angle.", "SAS"], ["cos", `${L(A, B, c)}, ${L(A, C, b)} and ${L(B, C, a)}`, `the size of $${ang(B, A, C)}$`, "You know three sides and no angles.", "SSS"], ["sin", `${L(B, C, a)}, ${AN(B, A, C, t)} and ${AN(A, B, C, u)}`, `the length of $${seg(A + C)}$`, `You know the side $${seg(B + C)}$ and its opposite angle, and you want the side opposite another known angle.`, "AAS"]]);
    const o = { sin: O("the sine rule", "sin", "The sine rule needs a side and its opposite angle."), cos: O("the cosine rule", "cos", "You know a side and its opposite angle, so there is a more direct method."), pyth: O("Pythagoras' theorem", "pyth", "This needs a right angle, and the triangle does not have one."), area: O("the formula for the area of a triangle", "area", "The area is not given.") };
    return { params: { known: k[4] }, stem: `In a triangle $\\mathrm{${A}${B}${C}}$ that is not right-angled, ${k[1]}.`, parts: [
      P(`Which of these lets you find ${k[2]} in one step?`, 1, ans.choice(rng, o[k[0]], Object.values(o).filter((x) => x.value !== k[0])), k[3], `Use ${o[k[0]].text}.`)] };
  });
  add("t3-vary-area-direct", 1, "3.2", "area-sine", "area-in-one-step", "words", "Area of a triangle from two sides and an angle", ({ rng }) => {
    const { a, b, t, S } = until(() => { const a = rng.int(5, 40), b = rng.int(5, 40), t = rng.int(25, 150), S = 0.5 * a * b * Math.sin(t * RAD); return a !== b && t !== 90 && !edge(S) && { a, b, t, S }; }), c = rng.pick([["A triangular garden", "m", "metres"], ["A triangular flag", "cm", "centimetres"], ["A triangular tile", "cm", "centimetres"], ["A triangular field", "m", "metres"]].filter((k) => !k[0].includes("field") || Math.min(a, b) >= 25));
    return { params: { a, b, t }, stem: `${c[0]} has two sides of lengths $${a}\\text{ ${c[1]}}$ and $${b}\\text{ ${c[1]}}$. The angle between these two sides is $${t}^\\circ$.`, parts: [
      P(`Find the area, in square ${c[2]}.`, 2, ans.sf(S, 3, mis(S, [2 * S, "Do not forget the factor of one half."], [0.5 * a * b * Math.cos(t * RAD), "The area formula uses the sine of the angle."])), `$\\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin ${t}^\\circ$`, `$= ${sf(S)}$ ${SF3}`)] };
  }, true);
  add("t3-vary-right-angle-from-sides", 1, "3.2", "right-angle", "angle-from-two-sides", "words", "An angle in a right-angled triangle", ({ rng }) => {
    const c = rng.pick([["A ladder of length $H\\text{ m}$ leans against a vertical wall. Its foot is $S\\text{ m}$ from the wall on horizontal ground.", "Find the angle between the ladder and the ground, in degrees.", "cos", () => [rng.int(12, 30) / 10, rng.int(40, 80) / 10]], ["A straight ramp of length $H\\text{ m}$ rises $S\\text{ m}$ above horizontal ground.", "Find the angle between the ramp and the ground, in degrees.", "sin", () => [rng.int(4, 15) / 10, rng.int(30, 90) / 10]], ["A wire of length $H\\text{ m}$ goes from the top of a vertical post to a point on horizontal ground. The post is $S\\text{ m}$ high.", "Find the angle between the wire and the ground, in degrees.", "sin", () => [rng.int(30, 60) / 10, rng.int(65, 120) / 10]], ["A vertical pole of height $S\\text{ m}$ has a shadow of length $H\\text{ m}$ on horizontal ground.", "Find the angle of elevation of the sun, in degrees.", "tan", () => [rng.int(20, 90) / 10, rng.int(20, 120) / 10]]]);
    const { s, h, v } = until(() => { const [s, h] = c[3](), v = Math[`a${c[2]}`](s / h) / RAD; return !edge(v) && v > 3 && s !== h && { s, h, v }; });
    return { params: { s, h, f: c[2] }, stem: c[0].replace("$H", `$${num(h)}`).replace("$S", `$${num(s)}`), parts: [
      P(c[1], 2, ans.sf(v), `$\\${c[2]}\\theta = \\dfrac{${num(s)}}{${num(h)}}$, where $\\theta$ is the angle.`, `$\\theta = ${sf(v)}^\\circ$ ${SF3}`)] };
  }, true);
  add("t3-vary-angle-from-area", 2, "3.2", "area-sine", "both-angles-from-area", "words", "Two possible angles from an area", ({ rng }) => {
    const { a, b, S, t } = until(() => { const a = rng.int(6, 20), b = rng.int(6, 20), S = rng.int(10, 160), s = (2 * S) / (a * b), t = Math.asin(s) / RAD; return a !== b && s > 0.3 && s < 0.95 && !edge(t) && !edge(180 - t) && { a, b, S, t }; });
    return { params: { a, b, S }, stem: `A triangle has two sides of lengths $${a}\\text{ cm}$ and $${b}\\text{ cm}$. Its area is $${S}\\text{ cm}^{2}$. The angle between these two sides is $\\theta$.`, parts: [
      P("Find the value of $\\theta$, in degrees, if $\\theta$ is acute.", 3, ans.sf(t), `$\\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin\\theta = ${S}$`, `$\\sin\\theta = ${S} \\div ${num((a * b) / 2)}$`, `$\\theta = ${sf(t)}^\\circ$ ${SF3}`),
      P("Find the value of $\\theta$, in degrees, if $\\theta$ is obtuse.", 1, ans.sf(180 - t), `$\\sin(180^\\circ - \\theta) = \\sin\\theta$, so the other angle is $180^\\circ - ${sf(t)}^\\circ = ${sf(180 - t)}^\\circ$ ${SF3}.`)] };
  }, true);
  add("t3-vary-isosceles", 2, "3.2", "right-side right-angle", "isosceles-angle-and-area", "words", "Split an isosceles triangle", ({ rng }) => {
    const { a, b, t, S } = until(() => { const a = rng.int(5, 20), b = rng.int(4, 30), t = Math.acos(b / 2 / a) / RAD, S = (b / 2) * Math.sqrt(a * a - (b * b) / 4); return b < 1.8 * a && a !== b && !edge(t) && !edge(S) && !Number.isInteger(tidy(S)) && { a, b, t, S }; });
    return { params: { a, b }, stem: `In triangle $\\mathrm{ABC}$, $\\mathrm{AB} = \\mathrm{AC} = ${a}\\text{ cm}$ and $\\mathrm{BC} = ${b}\\text{ cm}$. The point $\\mathrm{M}$ is the midpoint of $${seg("BC")}$.`, parts: [
      P(`Find the size of $${ang("A", "B", "C")}$, in degrees.`, 2, ans.sf(t, 3, mis(t, [Math.acos(Math.min(1, b / a)) / RAD, "In the right-angled triangle, the side next to the angle is half of $" + seg("BC") + "$."])), `Triangle $\\mathrm{ABM}$ has a right angle at $\\mathrm{M}$, so $\\cos ${ang("A", "B", "C")} = \\dfrac{${num(b / 2)}}{${a}}$.`, `$${ang("A", "B", "C")} = ${sf(t)}^\\circ$ ${SF3}`),
      P("Find the area of triangle $\\mathrm{ABC}$, in square centimetres.", 2, ans.sf(S), `$\\mathrm{AM} = \\sqrt{${a}^{2} - ${paren(b / 2)}^{2}} = ${sf(Math.sqrt(a * a - (b * b) / 4), 5)}$`, `Area $= \\dfrac{1}{2} \\times ${b} \\times ${sf(Math.sqrt(a * a - (b * b) / 4), 5)} = ${sf(S)}$ ${SF3}`)] };
  }, true);
  add("t3-vary-cosine-rule-error", 2, "3.2", "cosine-rule-side", "find-the-mistake", "table", "Find the mistake in a cosine rule calculation", ({ rng }) => {
    const { b, c, t, e } = until(() => { const b = rng.int(4, 12), c = rng.int(4, 12); return b !== c && { b, c, t: rng.pick([60, 120]), e: rng.int(1, 3) }; }), C = Math.cos(t * RAD) > 0 ? [1, 2] : [-1, 2], cs = C[0] / 2, true2 = b * b + c * c - 2 * b * c * cs, who = rng.pick(NAMES), K = 2 * b * c;
    // the four printed lines, each with the value that it gives to BC squared
    const l1 = e === 1 ? [`\\mathrm{BC}^{2} = ${b}^{2} + ${c}^{2} + 2 \\times ${b} \\times ${c} \\times \\cos ${t}^\\circ`, b * b + c * c + K * cs] : [`\\mathrm{BC}^{2} = ${b}^{2} + ${c}^{2} - 2 \\times ${b} \\times ${c} \\times \\cos ${t}^\\circ`, true2];
    const s2 = e === 2 ? [`\\mathrm{BC}^{2} = ${b * b + c * c - K} \\times ${paren(cs)}`, (b * b + c * c - K) * cs] : e === 1 ? [`\\mathrm{BC}^{2} = ${b * b + c * c} ${signed(K * cs)}`, l1[1]] : [`\\mathrm{BC}^{2} = ${b * b + c * c} ${signed(-K * cs)}`, true2];
    const s3 = e === 3 ? [`\\mathrm{BC} = ${num(true2)}`, true2 * true2] : [`\\mathrm{BC}^{2} = ${num(s2[1])}`, s2[1]];
    const L = [l1, s2, s3], why = [`The rule has a minus sign: $\\mathrm{BC}^{2} = \\mathrm{AB}^{2} + \\mathrm{AC}^{2} - 2 \\times \\mathrm{AB} \\times \\mathrm{AC} \\times \\cos ${ang("B", "A", "C")}$.`, "Only the last product is multiplied by the cosine, so the subtraction cannot be done first.", `The left side is $\\mathrm{BC}^{2}$, so a square root is needed.`][e - 1];
    return { params: { b, c, t, lines: L.map((l) => l[1]) }, stem: `In triangle $\\mathrm{ABC}$, $\\mathrm{AB} = ${c}\\text{ cm}$, $\\mathrm{AC} = ${b}\\text{ cm}$ and $${ang("B", "A", "C")} = ${t}^\\circ$. ${who} tries to find $\\mathrm{BC}$. The working has one mistake.`, table: { head: ["Line", "Working"], rows: L.map((l, i) => [M(i + 1), M(l[0])]) }, parts: [
      P("In which line does the mistake happen?", 1, ans.choice(rng, O(`Line $${e}$`, e), [1, 2, 3].filter((i) => i !== e).map((i) => O(`Line $${i}$`, i, i < e ? "This line is correct." : "The mistake is in an earlier line."))), why),
      P("Find the correct value of $\\mathrm{BC}$, in centimetres.", 2, val(Math.sqrt(true2)), `$\\mathrm{BC}^{2} = ${b * b + c * c} - ${K} \\times ${cs < 0 ? `(${num(cs)})` : num(cs)} = ${true2}$`, `$\\mathrm{BC} = ${Number.isInteger(Math.sqrt(true2)) ? Math.sqrt(true2) : `\\sqrt{${true2}} = ${sf(Math.sqrt(true2))}`}$${Number.isInteger(Math.sqrt(true2)) ? "" : ` ${SF3}`}`)] };
  }, true);
  add("t3-vary-side-from-quadratic", 3, "3.2 2.7", "cosine-rule-side cosine-rule-angle SL2.7.solve-equation", "two-unknown-sides", "words", "Two unknown sides linked by one letter", ({ rng }) => {
    const { x, y, m, t } = until(() => { const t = rng.pick([60, 120]), x = rng.int(3, 24), y = rng.int(x + 1, 40), q = x * x + y * y - (t === 60 ? 1 : -1) * x * y, m = Math.sqrt(q); return Number.isInteger(m) && { x, y, m, t }; }), d = y - x, s = t === 60 ? 1 : -1;
    // x^2 + (x+d)^2 - s x (x+d) = m^2
    const A = 2 - s, B = 2 * d - s * d, C0 = d * d - m * m, g = gcd(gcd(A, B), Math.abs(C0)), Q = [A / g, B / g, C0 / g], other = Q[0] === 1 ? -(x + Q[1]) : null;
    const cosN = x * x + m * m - y * y, cosD = 2 * x * m;
    return { params: { d, m, t }, stem: `In triangle $\\mathrm{ABC}$, $\\mathrm{AB} = x\\text{ cm}$, $\\mathrm{AC} = (x + ${d})\\text{ cm}$, $\\mathrm{BC} = ${m}\\text{ cm}$ and $${ang("B", "A", "C")} = ${t}^\\circ$.`, parts: [
      P("Find the value of $x$.", 4, ans.int(x), `$${m}^{2} = x^{2} + (x + ${d})^{2} - 2x(x + ${d})\\cos ${t}^\\circ$`, `$\\cos ${t}^\\circ = ${frac(s, 2)}$, so $${m * m} = x^{2} + (x + ${d})^{2} ${s > 0 ? "-" : "+"} x(x + ${d})$.`, `$${poly(Q)} = 0$`, other === null ? `The positive solution is $x = ${x}$.` : `$${factor(x)}${factor(other)} = 0$ and $x > 0$, so $x = ${x}$.`),
      P(`Hence find the exact value of $\\cos ${ang("A", "B", "C")}$.`, 2, ans.frac(cosN, cosD), `$\\cos ${ang("A", "B", "C")} = \\left(${x}^{2} + ${m}^{2} - ${y}^{2}\\right) \\div (2 \\times ${x} \\times ${m})$`, `$= ${frac(cosN, cosD)}$`)] };
  });
  add("t3-vary-quadrilateral", 4, "3.2", "cosine-rule-side cosine-rule-angle area-sine", "split-by-a-diagonal", "diagram", "A quadrilateral split by a diagonal", ({ rng }) => {
    const r = until(() => {
      const a = rng.int(20, 60), b = rng.int(20, 60), t = rng.int(65, 115), c = rng.int(20, 60), d = rng.int(20, 60), e = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(t * RAD)); if (e > 0.95 * (c + d) || e < Math.abs(c - d) + 5) return null;
      const u = Math.acos((c * c + d * d - e * e) / (2 * c * d)) / RAD, S = 0.5 * a * b * Math.sin(t * RAD) + 0.5 * c * d * Math.sin(u * RAD), Aa = Math.acos((a * a + e * e - b * b) / (2 * a * e)) / RAD, Ad = Math.acos((d * d + e * e - c * c) / (2 * d * e)) / RAD;
      return t !== 90 && u > 50 && u < 130 && Aa + Ad < 150 && 360 - t - u - Aa - Ad < 150 && new Set([a, b, c, d]).size === 4 && ![e, u, S].some(edge) && { a, b, t, c, d, e, u, S, Aa, Ad };
    });
    const { a, b, t, c, d, e, u, S, Aa, Ad } = r, A = [0, 0], C1 = [e, 0], B = pol(a, -Aa), D1 = pol(d, Ad), k = rng.pick([["A park", "park"], ["A field", "field"], ["A building site", "site"]]);
    return { params: { a, b, t, c, d }, graph: { alt: "A quadrilateral ABCD with the lengths of its sides, the angle at B and the diagonal AC", shapes: [{ type: "polygon", points: [A, B, C1, D1], labels: ["A", "B", "C", "D"], sides: [`${a} m`, `${b} m`, `${c} m`, `${d} m`] }, { type: "line", from: A, to: C1, dashed: true }, { type: "angle", at: B, from: A, to: C1, label: `${t}°` }] }, stem: `${k[0]} has the shape of a quadrilateral $\\mathrm{ABCD}$. It is given that $\\mathrm{AB} = ${a}\\text{ m}$, $\\mathrm{BC} = ${b}\\text{ m}$, $\\mathrm{CD} = ${c}\\text{ m}$, $\\mathrm{DA} = ${d}\\text{ m}$ and $${ang("A", "B", "C")} = ${t}^\\circ$.`, parts: [
      P(`Find the length of the diagonal $${seg("AC")}$, in metres.`, 2, ans.sf(e), `$\\mathrm{AC}^{2} = ${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times \\cos ${t}^\\circ$`, `$\\mathrm{AC} = ${sf(e)}\\text{ m}$ ${SF3}`),
      P(`Find the size of $${ang("C", "D", "A")}$, in degrees.`, 2, ans.sf(u), `$\\cos ${ang("C", "D", "A")} = \\left(${c}^{2} + ${d}^{2} - \\mathrm{AC}^{2}\\right) \\div (2 \\times ${c} \\times ${d})$`, `$${ang("C", "D", "A")} = ${sf(u)}^\\circ$ ${SF3}`),
      P(`Find the area of the ${k[1]}, in square metres.`, 3, ans.sf(S), `Triangle $\\mathrm{ABC}$: $\\dfrac{1}{2} \\times ${a} \\times ${b} \\times \\sin ${t}^\\circ = ${sf(0.5 * a * b * Math.sin(t * RAD), 5)}$`, `Triangle $\\mathrm{ACD}$: $\\dfrac{1}{2} \\times ${c} \\times ${d} \\times \\sin ${ang("C", "D", "A")} = ${sf(0.5 * c * d * Math.sin(u * RAD), 5)}$`, `The total is $${sf(S)}\\text{ m}^{2}$ ${SF3}.`)] };
  });

  // ======== 3.3 Applications of trigonometry ========
  add("t3-vary-elevation-equation", 1, "3.3", "elevation-depression", "choose-the-equation", "words", "Choose the equation for a height problem", ({ rng }) => {
    const t = until(() => { const v = rng.int(18, 72); return v !== 45 && v; }), d = rng.int(12, 90), k = rng.pick([
      [`From a point on horizontal ground, $${d}\\text{ m}$ from the foot of a tower, the angle of elevation of the top of the tower is $${t}^\\circ$. The height of the tower is $h\\text{ m}$.`, "td"],
      [`From the top of a vertical cliff of height $h\\text{ m}$, the angle of depression of a boat is $${t}^\\circ$. The boat is $${d}\\text{ m}$ from the foot of the cliff.`, "td"],
      [`A kite is on a straight string of length $${d}\\text{ m}$. The string makes an angle of $${t}^\\circ$ with the horizontal ground. The height of the kite above the ground is $h\\text{ m}$.`, "sd"],
      [`From the top of a vertical mast of height $${d}\\text{ m}$, the angle of depression of a car on horizontal ground is $${t}^\\circ$. The car is $h\\text{ m}$ from the foot of the mast.`, "dt"]]);
    const T2 = { td: [`\\tan ${t}^\\circ = \\dfrac{h}{${d}}`, "tan"], sd: [`\\sin ${t}^\\circ = \\dfrac{h}{${d}}`, "sin"], dt: [`\\tan ${t}^\\circ = \\dfrac{${d}}{h}`, "cot"], cd: [`\\cos ${t}^\\circ = \\dfrac{h}{${d}}`, "cos"] }, o = (key) => O(M(T2[key][0]), T2[key][1], "Draw the right-angled triangle. Mark the given angle, then name the two sides from that angle.");
    return { params: { d, t, kind: k[1] }, stem: k[0], parts: [
      P("Which equation is correct?", 1, ans.choice(rng, o(k[1]), Object.keys(T2).filter((x) => x !== k[1]).map(o)), k[1] === "sd" ? "The string is the hypotenuse, and the height is opposite the angle, so use the sine." : `The ${k[1] === "td" ? "height is" : `mast, of height $${d}\\text{ m}$, is`} opposite the angle and the horizontal distance is next to it, so use the tangent.`, `$${T2[k[1]][0]}$`)] };
  });
  add("t3-vary-compass-to-bearing", 1, "3.3", "bearings", "bearing-from-directions", "words", "Turn a compass direction into a bearing", ({ rng }) => {
    const N = [["north", 0], ["east", 90], ["south", 180], ["west", 270]], turn = rng.int(1, 8) * 10 + rng.int(0, 5), i = rng.pick([1, 2, 3]), cw = rng.bool(), [n1, b1] = N[i], n2 = N[(i + (cw ? 1 : 3)) % 4][0], v = b1 + (cw ? 1 : -1) * turn, D = rng.pick([["north-east", 45], ["south-east", 135], ["south-west", 225], ["north-west", 315]]);
    return { params: { from: n1, to: n2, turn, D: D[0] }, stem: "A bearing is measured clockwise from north and is written with three figures.", parts: [
      P(`A boat sails ${D[0]}. Write down its bearing, in degrees.`, 1, Object.assign(ans.int(D[1]), { display: `$${String(D[1]).padStart(3, "0")}$` }), `The direction ${D[0]} is halfway between two of the main directions, so the bearing is $${String(D[1]).padStart(3, "0")}^\\circ$.`),
      P(`A second boat sails in the direction $${turn}^\\circ$ from ${n1} towards ${n2}. Find its bearing, in degrees.`, 1, ans.int(v, mis(v, [b1 - (cw ? 1 : -1) * turn, `Check which way the turn goes from ${n1}.`], [turn, "Measure the angle clockwise from north."])), `The bearing of ${n1} is $${String(b1).padStart(3, "0")}^\\circ$.`, `Towards ${n2} is ${cw ? "clockwise, so add" : "anticlockwise, so subtract"}: $${b1} ${cw ? "+" : "-"} ${turn} = ${v}$.`)] };
  });
  add("t3-vary-distance-from-depression", 1, "3.3 3.2", "elevation-depression SL3.2.right-side", "horizontal-distance", "words", "A horizontal distance from an angle of depression", ({ rng }) => {
    const { h, t, d } = until(() => { const h = rng.int(12, 180), t = rng.int(12, 70), d = h / Math.tan(t * RAD); return t !== 45 && !edge(d) && { h, t, d }; }), c = rng.pick([["the top of a vertical cliff", "a boat on the sea", "the foot of the cliff"], ["the top of a vertical tower", "a car on horizontal ground", "the foot of the tower"], ["a drone that hovers at rest", "a marker on horizontal ground", "the point on the ground directly below the drone"]]);
    return { params: { h, t }, stem: `From ${c[0]}, $${h}\\text{ m}$ above ${c[1].includes("sea") ? "sea level" : "the ground"}, the angle of depression of ${c[1]} is $${t}^\\circ$.`, parts: [
      P(`Find the distance from ${c[1].split(" ").slice(0, 2).join(" ").replace(/^an? /, "the ")} to ${c[2]}, in metres.`, 2, ans.sf(d, 3, mis(d, [h * Math.tan(t * RAD), "The angle of depression is measured from the horizontal, not from the vertical."], [h / Math.sin(t * RAD), "That is the straight-line distance through the air."])), `$\\tan ${t}^\\circ = \\dfrac{${h}}{d}$`, `$d = \\dfrac{${h}}{\\tan ${t}^\\circ} = ${sf(d)}$ ${SF3}`)] };
  }, true);
  add("t3-vary-leg-components", 2, "3.3 3.2", "bearings SL3.2.right-side", "east-and-north-parts", "words", "How far east and how far north?", ({ rng }) => {
    const who = rng.pick(["A ship", "A plane", "A walker", "A cyclist"]), { d, b, x, y } = until(() => { const d = who === "A walker" ? rng.int(12, 95) / 5 : rng.int(12, 95), b = rng.int(12, 348), x = d * Math.sin(b * RAD), y = d * Math.cos(b * RAD); return b % 90 > 9 && b % 90 < 81 && b % 45 && ![x, y].some(edge) && { d, b, x, y }; }), EW = x > 0 ? "east" : "west", NS = y > 0 ? "north" : "south", q = Math.floor(b / 90), acute = [b, 180 - b, b - 180, 360 - b][q], b3 = String(b).padStart(3, "0");
    return { params: { d, b }, stem: `${who} travels $${num(d)}\\text{ km}$ in a straight line from a point $\\mathrm{P}$ to a point $\\mathrm{Q}$, on a bearing of $${b3}^\\circ$.`, parts: [
      P(`Find how far $\\mathrm{Q}$ is to the ${EW} of $\\mathrm{P}$, in kilometres.`, 2, ans.sf(Math.abs(x)), q === 0 ? `The path makes an angle of $${b}^\\circ$ with north.` : `The path makes an angle of $${acute}^\\circ$ with ${NS}.`, `$${num(d)}\\sin ${acute}^\\circ = ${sf(Math.abs(x))}$ ${SF3}`),
      P(`Find how far $\\mathrm{Q}$ is to the ${NS} of $\\mathrm{P}$, in kilometres.`, 2, ans.sf(Math.abs(y)), `$${num(d)}\\cos ${acute}^\\circ = ${sf(Math.abs(y))}$ ${SF3}`)] };
  }, true);
  add("t3-vary-right-angled-legs", 2, "3.3 3.2", "bearings SL3.2.right-angle", "distance-and-bearing-of-the-end", "words", "Distance and bearing after two legs at right angles", ({ rng }) => {
    const { a, b, ns, ew, D, B } = until(() => { const a = rng.int(5, 40), b = rng.int(5, 40), ns = rng.pick(["north", "south"]), ew = rng.pick(["east", "west"]), D = Math.hypot(a, b), t = Math.atan(b / a) / RAD, B = ns === "north" ? (ew === "east" ? t : 360 - t) : ew === "east" ? 180 - t : 180 + t; return a !== b && !edge(D) && !Number.isInteger(D) && !edge(B) && B > 5 && { a, b, ns, ew, D, B }; }), t = Math.atan(b / a) / RAD, first = rng.bool(), who = rng.pick(["boat", "plane", "cyclist"]), u = ["\\text{ km}", "kilometres"];
    const l1 = `$${a}${u[0]}$ due ${ns}`, l2 = `$${b}${u[0]}$ due ${ew}`, how = B < 90 ? "The angle is already measured clockwise from north." : B < 180 ? `The bearing is $180^\\circ - ${sf(t, 4)}^\\circ$.` : B < 270 ? `The bearing is $180^\\circ + ${sf(t, 4)}^\\circ$.` : `The bearing is $360^\\circ - ${sf(t, 4)}^\\circ$.`;
    return { params: { a, b, ns, ew }, stem: `A ${who} travels ${first ? l1 : l2} and then ${first ? l2 : l1}. The ${who} starts at $\\mathrm{S}$ and finishes at $\\mathrm{F}$.`, parts: [
      P(`Find the distance from $\\mathrm{S}$ to $\\mathrm{F}$, in ${u[1]}.`, 1, ans.sf(D), `$\\sqrt{${a}^{2} + ${b}^{2}} = ${sf(D)}$ ${SF3}`),
      P("Find the bearing of $\\mathrm{F}$ from $\\mathrm{S}$, in degrees.", 3, ans.sf(B), `The angle between ${ns} and the line $${seg("SF")}$ has tangent $\\dfrac{${b}}{${a}}$.`, `This angle is $${sf(t, 4)}^\\circ$.`, how, `The bearing is $${sf(B)}^\\circ$ ${SF3}.`)] };
  }, true);
  add("t3-vary-shadow-change", 2, "3.3 3.2", "elevation-depression two-observations SL3.2.right-angle", "angle-after-shadow-grows", "words", "A shadow that becomes longer", ({ rng }) => {
    const { s, t, h, d, v } = until(() => { const s = rng.int(5, 40), t = rng.int(35, 65), h = s * Math.tan(t * RAD), d = rng.int(3, 30), v = Math.atan(h / (s + d)) / RAD; return t !== 45 && !edge(h) && !edge(v) && v < t - 5 && { s, t, h, d, v }; }), c = rng.pick([["tree", 4, 25], ["statue", 3, 12], ["lamp post", 4, 12], ["tower", 15, 999]].filter(([, lo, hi]) => h >= lo && h <= hi))[0];
    return { params: { s, t, d }, stem: `A vertical ${c} stands on horizontal ground. When the angle of elevation of the sun is $${t}^\\circ$, the shadow of the ${c} is $${s}\\text{ m}$ long.`, parts: [
      P(`Find the height of the ${c}, in metres.`, 2, ans.sf(h), `$\\tan ${t}^\\circ = \\dfrac{h}{${s}}$`, `$h = ${s}\\tan ${t}^\\circ = ${sf(h)}$ ${SF3}`),
      P(`Later the shadow is $${d}\\text{ m}$ longer. Find the new angle of elevation of the sun, in degrees.`, 2, ans.sf(v), `The shadow is now $${s} + ${d} = ${s + d}\\text{ m}$, so $\\tan\\theta = \\dfrac{${sf(h, 5)}}{${s + d}}$.`, `$\\theta = ${sf(v)}^\\circ$ ${SF3}`)] };
  }, true);
  add("t3-vary-two-ships-exact", 3, "3.3 3.2", "bearings multi-triangle SL3.2.cosine-rule-side", "distance-between-ships", "words", "Two ships leave a port", ({ rng }) => {
    const { p, q, t, k, B1, D, f } = until(() => { const t = rng.pick([60, 120, 60, 120, 90]), f = rng.int(2, 4), v1 = rng.int(3, 24), v2 = rng.int(3, 24), D2 = v1 * v1 + v2 * v2 - 2 * v1 * v2 * [0.5, 0, -0.5][t / 30 - 2], m = Math.sqrt(D2); return v1 !== v2 && Number.isInteger(m) && v1 >= 8 && v2 >= 8 && { p: v1, q: v2, t, k: 0, B1: rng.int(12, 200), D: m, f }; }), B2 = B1 + t, z = (b) => String(b).padStart(3, "0"), a = p * f, b = q * f, E1 = D * f, cs = { 60: frac(1, 2), 90: "0", 120: `\\left(${frac(-1, 2)}\\right)` }[t], back = B2 >= 180 ? B2 - 180 : B2 + 180;
    return { params: { p, q, B1, B2, f }, stem: `Two ships leave a port $\\mathrm{P}$ at the same time and travel in straight lines. The first travels at $${p}\\text{ km h}^{-1}$ on a bearing of $${z(B1)}^\\circ$. The second travels at $${q}\\text{ km h}^{-1}$ on a bearing of $${z(B2)}^\\circ$. After $${f}$ hours they are at $\\mathrm{A}$ and $\\mathrm{B}$.`, parts: [
      P(`Find the size of $${ang("A", "P", "B")}$, in degrees.`, 1, ans.int(t), `$${B2} - ${B1} = ${t}$`),
      P("Find the distance between the ships after this time, in kilometres.", 4, ans.int(E1, mis(E1, [D, `That is the distance after one hour.`])), `$\\mathrm{PA} = ${p} \\times ${f} = ${a}$ and $\\mathrm{PB} = ${q} \\times ${f} = ${b}$`, `$\\mathrm{AB}^{2} = ${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times ${cs}$`, `$\\mathrm{AB}^{2} = ${num(E1 * E1)}$`, `$\\mathrm{AB} = ${E1}$`),
      P("The second ship then returns to $\\mathrm{P}$ in a straight line. Find the bearing of this journey, in degrees.", 1, ans.int(back, mis(back, [360 - B2, "The return bearing differs by a half turn, $180^\\circ$."])), `$${B2} ${B2 >= 180 ? "-" : "+"} 180 = ${back}$, so the bearing is $${z(back)}^\\circ$.`)] };
  });

  // ======== 3.4 Radians, arcs and sectors ========
  add("t3-vary-sector-direct", 1, "3.4", "arc-length sector-area", "arc-and-area-direct", "equation", "Arc length and area in one step each", ({ rng }) => {
    const r = rng.int(2, 20), th = rng.int(3, 28) / 10, l = tidy(r * th), S = tidy((r * r * th) / 2);
    return { params: { r, th }, stem: `A sector of a circle has radius $${r}\\text{ cm}$ and angle $${num(th)}$ radians.`, parts: [
      P("Find the length of the arc, in centimetres.", 1, ans.dec(l, mis(l, [tidy((r * th * Math.PI) / 180), "The angle is in radians, so do not convert it."])), `$r\\theta = ${r} \\times ${num(th)} = ${num(l)}$`),
      P("Find the area of the sector, in square centimetres.", 1, ans.dec(S, mis(S, [2 * S, "Do not forget the factor of one half."], [tidy(l / 2), "The radius is squared in the area formula."])), `$\\dfrac{1}{2}r^{2}\\theta = \\dfrac{1}{2} \\times ${r}^{2} \\times ${num(th)} = ${num(S)}$`)] };
  });
  add("t3-vary-size-of-radians", 1, "3.4", "convert", "type-of-angle", "equation", "How big is an angle in radians?", ({ rng }) => {
    const { v, tex, w } = until(() => { if (rng.bool()) { const v = rng.int(2, 62) / 10; return Math.min(...[1, 2, 3, 4].map((k) => Math.abs(v - (k * Math.PI) / 2))) > 0.12 && { v, tex: num(v), w: 1 }; } const d = rng.pick([3, 4, 5, 6, 7, 8, 9, 10]), n = rng.int(1, 2 * d - 1); return gcd(n, d) === 1 && (2 * n) % d && { v: (n * Math.PI) / d, tex: piFrac(n, d), w: 0 }; }), k = v < Math.PI / 2 ? "acute" : v < Math.PI ? "obtuse" : "reflex";
    const o = { acute: O("acute (between $0^\\circ$ and $90^\\circ$)", "acute", "Compare the angle with $\\dfrac{\\pi}{2}$, which is a right angle."), obtuse: O("obtuse (between $90^\\circ$ and $180^\\circ$)", "obtuse", "Compare the angle with $\\dfrac{\\pi}{2}$ and with $\\pi$."), reflex: O("reflex (between $180^\\circ$ and $360^\\circ$)", "reflex", "Compare the angle with $\\pi$, which is a half turn.") };
    return { params: { v }, stem: `An angle measures $${tex}$ radians.`, parts: [
      P("What type of angle is it?", 1, ans.choice(rng, o[k], Object.values(o).filter((x) => x.value !== k)), w ? "$\\dfrac{\\pi}{2}$ is about $1.57$ and $\\pi$ is about $3.14$." : "A right angle is $\\dfrac{\\pi}{2}$ radians and a half turn is $\\pi$ radians.", k === "acute" ? `$${tex} < \\dfrac{\\pi}{2}$, so the angle is acute.` : k === "obtuse" ? `$${tex}$ is between $\\dfrac{\\pi}{2}$ and $\\pi$, so the angle is obtuse.` : `$${tex} > \\pi$, so the angle is reflex.`)] };
  });
  add("t3-vary-arc-from-degrees", 1, "3.4", "convert arc-length", "choose-the-expression", "equation", "Choose the correct arc length when the angle is in degrees", ({ rng }) => {
    const r = rng.int(3, 18), dg = rng.pick([20, 24, 30, 36, 40, 45, 48, 50, 54, 60, 70, 72, 75, 80, 100, 108, 110, 120, 135, 140, 144, 150]), g = gcd(dg, 180), n = dg / g, d = 180 / g, o = (tex, code, why) => O(M(tex), code, why), T2 = piFrac(n, d);
    return { params: { r, dg }, stem: `A sector of a circle has radius $${r}\\text{ cm}$ and angle $${dg}^\\circ$.`, parts: [
      P("Which expression gives the length of the arc, in centimetres?", 1, ans.choice(rng, o(`${r} \\times ${T2}`, `${r}*${dg}*p/180`), [o(`${r} \\times ${dg}`, `${r}*${dg}`, "The formula $l = r\\theta$ needs the angle in radians."), o(`\\dfrac{1}{2} \\times ${r}^{2} \\times ${T2}`, `0.5*${r}*${r}*${dg}*p/180`, "This gives the area of the sector."), o(`${r} \\times ${piFrac(n, d * 2)}`, `${r}*${dg}*p/360`, "A half turn is $\\pi$ radians, so multiply the degrees by $\\dfrac{\\pi}{180}$.")]), `$${dg}^\\circ = ${dg} \\times \\dfrac{\\pi}{180} = ${T2}$ radians`, `$l = r\\theta = ${r} \\times ${T2}$`)] };
  });
  add("t3-vary-sector-perimeter", 1, "3.4", "arc-length", "perimeter-of-a-sector", "words", "The distance round a sector", ({ rng }) => {
    const r = rng.int(3, 25), th = rng.int(4, 26) / 10, l = tidy(r * th), p = tidy(l + 2 * r), c = rng.pick([["A slice of pizza", "cm", "centimetres"], ["A flower bed", "m", "metres"], ["A piece of cloth", "cm", "centimetres"], ["A stage", "m", "metres"]]);
    return { params: { r, th }, stem: `${c[0]} is a sector of a circle with radius $${r}\\text{ ${c[1]}}$ and angle $${num(th)}$ radians.`, parts: [
      P(`Find the perimeter, in ${c[2]}.`, 2, ans.dec(p, mis(p, [l, "The perimeter also includes the two straight edges."], [tidy(l + r), "There are two straight edges."])), `The arc has length $${r} \\times ${num(th)} = ${num(l)}$.`, `Add the two radii: $${num(l)} + 2 \\times ${r} = ${num(p)}$.`)] };
  });
  add("t3-vary-angle-from-perimeter", 2, "3.4", "arc-length sector-area", "angle-from-perimeter", "words", "From the perimeter to the angle and the area", ({ rng }) => {
    const c = rng.pick([["A garden", "m", "metres", "fence", 4, 20], ["A sign", "cm", "centimetres", "metal strip", 20, 60], ["A stained glass window", "cm", "centimetres", "lead strip", 20, 60]]), r = rng.int(c[4], c[5]), th = rng.int(4, 28) / 10, p = tidy(r * th + 2 * r), S = tidy((r * r * th) / 2);
    return { params: { r, p }, stem: `${c[0]} has the shape of a sector of a circle with radius $${r}\\text{ ${c[1]}}$. A ${c[3]} of length $${num(p)}\\text{ ${c[1]}}$ goes exactly once round its whole edge.`, parts: [
      P("Find the angle of the sector, in radians.", 2, ans.dec(th, mis(th, [tidy(p / r), "Subtract the two straight edges first."])), `$2 \\times ${r} + ${r}\\theta = ${num(p)}$`, `$${r}\\theta = ${num(tidy(p - 2 * r))}$, so $\\theta = ${num(th)}$.`),
      P(`Hence find the area of the ${c[0].split(" ").slice(1).join(" ")}, in square ${c[2]}.`, 2, ans.dec(S), `$\\dfrac{1}{2} \\times ${r}^{2} \\times ${num(th)} = ${num(S)}$`)] };
  });
  add("t3-vary-turning-wheel", 2, "3.4", "angular-rate arc-length", "rate-of-turning", "words", "A wheel that turns at a steady rate", ({ rng }) => {
    const { n, r, s } = until(() => { const n = rng.pick([6, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50, 54]), r = rng.int(5, 40), s = rng.int(2, 25); return { n, r, s }; }), c = rng.pick([["A wooden disc", "a point on the edge"], ["A wheel in a machine", "a point on the edge"], ["A turntable", "a point on the edge"]]);
    return { params: { n, r, s }, stem: `${c[0]} has radius $${r}\\text{ cm}$. It makes $${n}$ complete turns each minute, at a steady rate.`, parts: [
      P("Find the exact angle that it turns through in one second, in radians.", 2, ans.exact((n * 2 * Math.PI) / 60, piFrac(n, 30), mis((n * 2 * Math.PI) / 60, [(n * Math.PI) / 60, "One complete turn is $2\\pi$ radians."])), `In one minute the angle is $${n} \\times 2\\pi = ${2 * n}\\pi$.`, `In one second it is $${2 * n}\\pi \\div 60 = ${piFrac(n, 30)}$.`),
      P(`Find the exact distance that ${c[1]} travels in $${s}$ seconds, in centimetres.`, 2, ans.exact((r * s * n * Math.PI) / 30, piFrac(r * s * n, 30)), `In $${s}$ seconds the angle is $${s} \\times ${piFrac(n, 30)} = ${piFrac(s * n, 30)}$.`, `$r\\theta = ${r} \\times ${piFrac(s * n, 30)} = ${piFrac(r * s * n, 30)}$`)] };
  });
  add("t3-vary-ring-sector", 2, "3.4", "sector-area arc-length segment-shaded", "ring-area-and-perimeter", "diagram", "Part of a ring", ({ rng }) => {
    const { r, R, th } = until(() => { const r = rng.int(3, 14), R = r + rng.int(3, 10), th = rng.int(8, 25) / 10; return r / R < 0.75 && r / R > 0.35 && { r, R, th }; }), dg = th / RAD, f = 90 - dg / 2, t = 90 + dg / 2, S = tidy(((R * R - r * r) * th) / 2), p = tidy((R + r) * th + 2 * (R - r));
    return { params: { r, R, th }, graph: { alt: "Two arcs with the same centre O between two straight lines from O", shapes: [{ type: "sector", centre: [0, 0], radius: R, from: f, to: t }, { type: "arc", centre: [0, 0], radius: r, from: f, to: t }, { type: "point", at: [0, 0], label: "O" }, { type: "angle", at: [0, 0], from: pol(R, f), to: pol(R, t), sweep: "ccw", label: `${th} rad` }] }, stem: `Two arcs have the same centre $\\mathrm{O}$ and radii $${r}\\text{ cm}$ and $${R}\\text{ cm}$. Each arc makes an angle of $${num(th)}$ radians at $\\mathrm{O}$. The region $\\mathcal{R}$ is between the two arcs and between the two straight lines from $\\mathrm{O}$.`, parts: [
      P("Find the area of $\\mathcal{R}$, in square centimetres.", 2, ans.dec(S), `$\\dfrac{1}{2} \\times ${R}^{2} \\times ${num(th)} - \\dfrac{1}{2} \\times ${r}^{2} \\times ${num(th)}$`, `$= ${num(tidy((R * R * th) / 2))} - ${num(tidy((r * r * th) / 2))} = ${num(S)}$`),
      P("Find the perimeter of $\\mathcal{R}$, in centimetres.", 2, ans.dec(p, mis(p, [tidy((R + r) * th), "Add the two straight edges."], [tidy((R + r) * th + 2 * R), "Each straight edge goes from one arc to the other, not from the centre."])), `The two arcs have lengths $${num(tidy(R * th))}$ and $${num(tidy(r * th))}$.`, `Each straight edge has length $${R} - ${r} = ${R - r}$.`, `$${num(tidy(R * th))} + ${num(tidy(r * th))} + 2 \\times ${R - r} = ${num(p)}$`)] };
  });
  add("t3-vary-sector-to-cone", 2, "3.4 3.1", "arc-length SL3.1.volume-solids", "cone-made-from-a-sector", "words", "Roll a sector into a cone", ({ rng }) => {
    const { r, h, l } = until(() => { const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]), k = rng.int(1, 4), s = rng.bool(); return c * k <= 60 && { r: (s ? a : b) * k, h: (s ? b : a) * k, l: c * k }; });
    return { params: { l, n: 2 * r }, stem: `A sector of a circle has radius $${l}\\text{ cm}$ and angle $${piFrac(2 * r, l)}$ radians. The two straight edges are joined together to make the curved surface of a cone with no base.`, parts: [
      P("Find the radius of the circular opening of the cone, in centimetres.", 2, ans.int(r), `The arc has length $${l} \\times ${piFrac(2 * r, l)} = ${2 * r}\\pi$.`, `This is the circumference of the opening: $2\\pi r = ${2 * r}\\pi$, so $r = ${r}$.`),
      P("Find the height of the cone, in centimetres.", 2, ans.int(h, mis(h, [l, "The radius of the sector is the slant height of the cone."])), `The slant height of the cone is the radius of the sector, $${l}$.`, `$h = \\sqrt{${l}^{2} - ${r}^{2}} = ${h}$`)] };
  });
  add("t3-vary-two-tangents", 4, "3.4 3.2", "segment-shaded sector-area arc-length SL3.2.right-angle", "region-outside-the-circle", "diagram", "The region between a circle and two tangents", ({ rng }) => {
    const { r, d, th, S, Q, W, L } = until(() => { const r = rng.int(4, 20), d = rng.int(5, 40), half = Math.atan(d / r), th = 2 * half, S = 0.5 * r * r * th, Q = r * d, W = Q - S, L = 2 * d + r * th; return d / r > 0.7 && d / r < 2.2 && d !== r && ![th, S, W, L].some(edge) && { r, d, th, S, Q, W, L }; }), dg = th / RAD, A = pol(r, 90 + dg / 2), B = pol(r, 90 - dg / 2), T0 = [0, Math.hypot(r, d)];
    return { params: { r, d }, graph: { alt: "A circle with centre O and two tangents that meet at T outside the circle, touching it at A and B", shapes: [{ type: "circle", centre: [0, 0], radius: r }, { type: "line", from: [0, 0], to: A }, { type: "line", from: [0, 0], to: B }, { type: "line", from: A, to: T0 }, { type: "line", from: B, to: T0 }, { type: "angle", at: A, from: [0, 0], to: T0, right: true }, { type: "angle", at: B, from: [0, 0], to: T0, right: true }, { type: "point", at: [0, 0], label: "O" }, { type: "point", at: A, label: "A" }, { type: "point", at: B, label: "B" }, { type: "point", at: T0, label: "T" }] }, stem: `A circle has centre $\\mathrm{O}$ and radius $${r}\\text{ cm}$. The tangents to the circle at $\\mathrm{A}$ and $\\mathrm{B}$ meet at $\\mathrm{T}$, and $\\mathrm{AT} = \\mathrm{BT} = ${d}\\text{ cm}$. The region $\\mathcal{R}$ is outside the circle and is enclosed by $${seg("AT")}$, $${seg("BT")}$ and the shorter arc $\\mathrm{AB}$.`, parts: [
      P(`Find the size of $${ang("A", "O", "B")}$, in radians.`, 2, ans.sf(th), `$\\tan ${ang("A", "O", "T")} = \\dfrac{${d}}{${r}}$, because the tangent is perpendicular to the radius.`, `$${ang("A", "O", "B")} = 2 \\times ${sf(th / 2, 5)} = ${sf(th)}$ ${SF3}`),
      P("Find the area of the sector $\\mathrm{OAB}$ with the shorter arc, in square centimetres.", 1, ans.sf(S), `$\\dfrac{1}{2} \\times ${r}^{2} \\times ${sf(th, 5)} = ${sf(S)}$ ${SF3}`),
      P("Find the area of $\\mathcal{R}$, in square centimetres.", 2, ans.sf(W), `The two right-angled triangles have total area $2 \\times \\dfrac{1}{2} \\times ${r} \\times ${d} = ${Q}$.`, `$${Q} - ${sf(S, 5)} = ${sf(W)}$ ${SF3}`),
      P("Find the perimeter of $\\mathcal{R}$, in centimetres.", 2, ans.sf(L), `The arc has length $${r} \\times ${sf(th, 5)} = ${sf(r * th, 5)}$.`, `$2 \\times ${d} + ${sf(r * th, 5)} = ${sf(L)}$ ${SF3}`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
