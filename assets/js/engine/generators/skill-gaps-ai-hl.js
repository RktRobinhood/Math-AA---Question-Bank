/* AI HL skills that had no generated practice below Challenge (skill coverage audit, December 2026).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/skill-gaps-ai-hl.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, sf, expr, coef, surd, list, unit } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const reg = (def) => E.registerAll({ home: "ai-hl", format: "value", calculator: (level) => level !== 3 }, [def])[0];
  const M = (s) => `$${s}$`;
  const EX = "\\mathrm{e}", D = (y, x) => `\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}}`, V = (s) => `\\boldsymbol{${s}}`;
  const tx = (x) => (typeof x === "string" ? x : num(x));
  const mat = (rows) => `\\begin{pmatrix} ${rows.map((r) => r.map(tx).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
  const col = (...v) => mat(v.map((x) => [x]));
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const LET = "ABCDEFGH", R = (i) => M(`\\mathrm{${LET[i]}}`);

  // ---- 1.14 powers of a matrix with unknown entries ----
  reg({ type: "t1-gap-matrix-powers", unknown: "entries-then-general-power", representation: "equation", levels: [3], syllabus: ["1.14"],
    skills: ["AI-AHL1.14.powers", "AI-AHL1.14.unknown-entries", "AI-AHL1.14.multiply"], title: "Find unknown entries, then generalise to a matrix power",
    build({ rng }) {
      const a = rng.int(2, 6), b = rng.nonzero(-7, 7), up = rng.bool(), T2 = (d, o) => (up ? [[d, o], [0, d]] : [[d, 0], [o, d]]);
      return { params: { a, b, up }, stem: `Let $${V("M")} = ${mat(T2("a", "b"))}$, where $a > 0$. It is given that $${V("M")}^{2} = ${mat(T2(a * a, 2 * a * b))}$.`,
        parts: [
          P("Find the value of $a$.", 1, ans.int(a), `The entries on the diagonal of $${V("M")}^{2}$ are $a^{2} = ${a * a}$, and $a > 0$.`),
          P("Find the value of $b$.", 2, ans.int(b), `The other non-zero entry of $${V("M")}^{2}$ is $2ab$.`, `$2(${a})b = ${num(2 * a * b)}$, so $b = ${num(b)}$.`),
          P(`Find the entry of $${V("M")}^{3}$ in the same position as $b$.`, 2, ans.int(3 * a * a * b), `Multiply $${V("M")}^{2}$ by $${V("M")}$: the entry is $${a * a}${br(b)} + ${paren(2 * a * b)}(${a}) = ${num(3 * a * a * b)}$.`),
          P(`Which matrix is $${V("M")}^{n}$ for a positive integer $n$?`, 2, ans.choice(rng, O("ok", M(mat(T2("a^{n}", "na^{n-1}b")))), [O("bn", M(mat(T2("a^{n}", "b^{n}"))), "A matrix power is not found by raising each entry to the power."), O("nb", M(mat(T2("a^{n}", "nb"))), "Check this against the entry you found for the cube."), O("nab", M(mat(T2("a^{n}", "na^{2}b"))), "This fits the cube but not the square.")]), "The entries for the first three powers are $b$, $2ab$ and $3a^{2}b$.", "Each power adds one more term $a^{n-1}b$, so the pattern is $na^{n-1}b$."),
        ] };
    } });

  // ---- 1.15 characteristic polynomial at exam level ----
  reg({ type: "t1-gap-characteristic-polynomial", unknown: "polynomial-to-eigenvalues", representation: "equation", levels: [3], syllabus: ["1.15"],
    skills: ["AI-AHL1.15.characteristic-polynomial", "AI-AHL1.15.eigenvalues"], title: "Use a characteristic polynomial with an unknown entry",
    build({ rng }) {
      let a, b, c, d, l1, l2; do { a = rng.int(-6, 8); d = rng.int(-6, 8); l1 = rng.int(-6, 8); l2 = a + d - l1; const bc = a * d - l1 * l2; b = rng.pick([1, 2, 3, 4, 5, -1, -2, -3]); c = bc / b; } while (l1 >= l2 || !Number.isInteger(c) || c === 0 || Math.abs(c) > 12 || a === 0 || d === 0 || l1 * l2 === 0 || a + d === 0);
      const tr = a + d, det = l1 * l2;
      return { params: { a, b, d, det, tr }, stem: `The matrix $${V("M")} = ${mat([[a, b], ["k", d]])}$ has characteristic polynomial $\\lambda^{2} + p\\lambda ${signed(det)}$, where $k$ and $p$ are constants.`,
        parts: [
          P("Find the value of $p$.", 2, ans.int(-tr), `$\\det(${V("M")} - \\lambda${V("I")}) = (${lin(-1, a, "\\lambda").replace(/^-\\lambda \+ (.*)$/, "$1 - \\lambda")})(${lin(-1, d, "\\lambda").replace(/^-\\lambda \+ (.*)$/, "$1 - \\lambda")}) ${coef(-b, "k").replace(/^-/, "- ").replace(/^(?!-)/, "+ ")}$`, `The coefficient of $\\lambda$ is $-(${num(a)} ${signed(d)}) = ${num(-tr)}$.`),
          P("Find the value of $k$.", 2, ans.int(c), `The constant term is the determinant: $${num(a)}${br(d)} ${coef(-b, "k").replace(/^-/, "- ").replace(/^(?!-)/, "+ ")} = ${num(det)}$.`, `$k = ${num(c)}$`),
          P(`Find the greater eigenvalue of $${V("M")}$.`, 2, ans.int(l2), `$${poly([1, -tr, det], "\\lambda")} = 0$ gives $${factor(l1, "\\lambda")}${factor(l2, "\\lambda")} = 0$.`, `The eigenvalues are $${num(l1)}$ and $${num(l2)}$, so the greater is $${num(l2)}$.`),
        ] };
    } });

  // ---- 2.8 stretches ----
  reg({ type: "fn-gap-stretch", unknown: "images-under-two-stretches", representation: "words", levels: [2], syllabus: ["2.8"],
    skills: ["SL2.11.stretch"], title: "Vertical and horizontal stretches of a graph",
    build({ rng }) {
      const b = rng.int(2, 5), a = rng.pick([2, 3, 4, 5, 0.5]), p = b * rng.nonzero(-4, 5), y = 2 * rng.nonzero(-7, 7);
      return { params: { a, b, p, y }, stem: `The graph of $y = f(x)$ has a turning point at $\\left(${num(p)},\\, ${num(y)}\\right)$. Let $g(x) = ${num(a)}f(${b}x)$.`,
        parts: [
          P("Find the $x$-coordinate of the corresponding turning point on the graph of $y = g(x)$.", 1, ans.int(p / b, { misconceptions: [{ value: p * b, text: "Multiplying $x$ inside the function moves points closer to the $y$-axis, not further away." }] }), `$${b}x = ${num(p)}$, so $x = ${num(p / b)}$.`),
          P("Find the $y$-coordinate of this point.", 1, ans.int(a * y), `$${num(a)} \\times ${paren(y)} = ${num(a * y)}$`),
          P(`Which transformation maps the graph of $y = f(x)$ onto the graph of $y = f(${b}x)$?`, 1, ans.choice(rng, O("ok", `A horizontal stretch with scale factor $${frac(1, b)}$.`), [O("inv", `A horizontal stretch with scale factor $${b}$.`, "Each $x$-coordinate is divided, not multiplied."), O("vert", `A vertical stretch with scale factor $${b}$.`, "The multiplier is inside the function, so it affects the $x$-coordinates."), O("shift", `A translation of $${b}$ units to the left.`, "A translation adds to $x$; here $x$ is multiplied.")]), `Points move so that $${b}x$ takes the place of $x$: each $x$-coordinate is divided by $${b}$.`),
        ] };
    } });

  // ---- 3.7 sector from two conditions ----
  reg({ type: "t3-gap-sector-conditions", unknown: "radius-and-angle", representation: "words", levels: [4], syllabus: ["3.7"],
    skills: ["AI-AHL3.7.sector-conditions", "AI-AHL3.7.arc-length", "AI-AHL3.7.sector-area"], title: "Find a sector from its perimeter and area",
    build({ rng }) {
      let p, A, r1, r2, th; do { p = rng.int(20, 90); A = rng.int(20, 400); const disc = (p * p) / 4 - 4 * A; r1 = (p / 2 + Math.sqrt(disc)) / 2; r2 = (p / 2 - Math.sqrt(disc)) / 2; th = (2 * A) / (r1 * r1); } while (!(r1 > 0) || !((2 * A) / (r2 * r2) > 2 * Math.PI + 0.1) || edge(r1) || edge(th) || th < 0.3 || edge((p * p) / 16));
      return { params: { p, A }, stem: `A lawn is a sector of a circle with radius $r$ metres and angle $\\theta$ radians, where $0 < \\theta < 2\\pi$. Its perimeter is $${unit(p, "m")}$ and its area is $${num(A)}\\text{ m}^{2}$.`,
        parts: [
          P("Which equation in $r$ follows from these two conditions?", 2, ans.choice(rng, O("ok", `$\\dfrac{1}{2}r(${p} - 2r) = ${num(A)}$`), [O("arc", `$\\dfrac{1}{2}r^{2}(${p} - 2r) = ${num(A)}$`, `$${p} - 2r$ is the arc length $r\\theta$, not the angle.`), O("one", `$\\dfrac{1}{2}r(${p} - r) = ${num(A)}$`, "The perimeter includes two radii."), O("half", `$r(${p} - 2r) = ${num(A)}$`, "The area of a sector has a factor of one half.")]), `The perimeter gives $2r + r\\theta = ${p}$, so $r\\theta = ${p} - 2r$.`, `The area is $\\dfrac{1}{2}r^{2}\\theta = \\dfrac{1}{2}r(r\\theta)$.`),
          P("Find the value of $r$.", 2, ans.sf(r1), `The equation has solutions $r = ${sf(r1)}$ and $r = ${sf(r2)}$.`, `The smaller radius needs an angle greater than $2\\pi$, so $r = ${sf(r1)}$.`),
          P("Find the value of $\\theta$.", 1, ans.sf(th), `$\\theta = \\dfrac{${p} - 2r}{r} = ${sf(th)}$, using the unrounded radius.`),
          P(`Find the greatest possible area of a sector with perimeter $${unit(p, "m")}$, in square metres.`, 2, ans.sf((p * p) / 16), `The greatest value of $\\dfrac{1}{2}r(${p} - 2r)$ is at $r = ${num(p / 4)}$, and is $${sf((p * p) / 16)}$.`),
        ] };
    } });

  // ---- 3.9 describe a matrix transformation ----
  const DESC = [[[[1, 0], [0, -1]], "refx", "A reflection in the $x$-axis"], [[[-1, 0], [0, 1]], "refy", "A reflection in the $y$-axis"], [[[0, 1], [1, 0]], "refl", "A reflection in the line $y = x$"], [[[0, -1], [1, 0]], "rot90", "A rotation of $90^\\circ$ anticlockwise about the origin"], [[[0, 1], [-1, 0]], "rot270", "A rotation of $90^\\circ$ clockwise about the origin"], [[[-1, 0], [0, -1]], "rot180", "A rotation of $180^\\circ$ about the origin"], [[[0, -1], [-1, 0]], "refn", "A reflection in the line $y = -x$"]];
  reg({ type: "t3-gap-describe-matrix", unknown: "name-the-transformation", representation: "equation", levels: [1], syllabus: ["3.9"],
    skills: ["AI-AHL3.9.describe-transformation"], title: "Describe the transformation given by a matrix",
    build({ rng }) {
      const k = rng.int(2, 6), t = rng.pick([...DESC, [[[k, 0], [0, k]], "enl", `An enlargement with scale factor $${k}$, centre the origin`], [[[k, 0], [0, 1]], "strx", `A stretch parallel to the $x$-axis with scale factor $${k}$`], [[[1, 0], [0, k]], "stry", `A stretch parallel to the $y$-axis with scale factor $${k}$`]]);
      const pool = t[1].startsWith("st") || t[1] === "enl" ? [["enl", `An enlargement with scale factor $${k}$, centre the origin`], ["strx", `A stretch parallel to the $x$-axis with scale factor $${k}$`], ["stry", `A stretch parallel to the $y$-axis with scale factor $${k}$`], ["rot90", DESC[3][2]]] : DESC.map((d) => [d[1], d[2]]);
      const [[a, b], [c, d]] = t[0];
      return { params: { m: t[0] }, stem: `A transformation is given by the matrix $${mat(t[0])}$.`,
        parts: [P("Which transformation is it?", 2, ans.choice(rng, O(t[1], t[2] + "."), rng.shuffle(pool.filter((x) => x[0] !== t[1])).map((x) => O(x[0], x[1] + ".", "Check where the points $(1, 0)$ and $(0, 1)$ go."))), `The columns are the images of $(1, 0)$ and $(0, 1)$: these are $(${a}, ${c})$ and $(${b}, ${d})$.`, `${t[2]} does this.`)] };
    } });
  reg({ type: "t3-gap-describe-matrix", unknown: "rotation-angle-and-scale", representation: "equation", levels: [2], syllabus: ["3.9"],
    skills: ["AI-AHL3.9.describe-transformation", "AI-AHL3.9.area-scale-factor"], title: "Read a rotation and an enlargement from a matrix",
    build({ rng }) {
      const [x, y, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [1, 2, 0], [2, 1, 0], [2, 3, 0], [3, 1, 0]]), k = Math.sqrt(x * x + y * y), th = (Math.atan2(y, x) * 180) / Math.PI, S = rng.int(2, 9);
      return { params: { x, y, S }, stem: `The matrix $${V("M")} = ${mat([[x, -y], [y, x]])}$ represents an anticlockwise rotation through an acute angle $\\theta$ about the origin, followed by an enlargement with scale factor $k$, where $k > 0$.`,
        parts: [
          P("Find the exact value of $k$.", 1, h ? ans.int(h) : ans.exact(k, surd(x * x + y * y)), `$\\det ${V("M")} = ${x * x} + ${y * y} = ${x * x + y * y}$, and this equals $k^{2}$.`, `$k = ${surd(x * x + y * y)}$`),
          P("Find the value of $\\theta$, in degrees.", 2, ans.sf(th), `The first column is $k\\cos\\theta = ${x}$ and $k\\sin\\theta = ${y}$, so $\\tan\\theta = ${frac(y, x)}$.`, `$\\theta = ${sf(th)}^\\circ$`),
          P(`A shape of area $${S}$ is transformed by $${V("M")}$. Find the area of its image.`, 1, ans.int(S * (x * x + y * y)), `$${S} \\times ${x * x + y * y} = ${S * (x * x + y * y)}$`),
        ] };
    } });

  // ---- 3.13 angle between two lines ----
  reg({ type: "t3-gap-angle-between-lines", unknown: "acute-angle-and-perpendicular", representation: "equation", levels: [4], syllabus: ["3.13", "3.11"],
    skills: ["AI-AHL3.13.angle-between-lines", "AI-AHL3.13.scalar-product", "AI-AHL3.13.perpendicular-test"], title: "Acute angle between two straight pipes",
    build({ rng }) {
      const v = () => [rng.nonzero(-6, 6), rng.nonzero(-6, 6), rng.nonzero(-6, 6)], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0); let a, b, p, q, c, th, e, f, k;
      do { a = v(); b = v(); c = dot(a, b); th = (Math.acos(Math.abs(c) / Math.sqrt(dot(a, a) * dot(b, b))) * 180) / Math.PI; e = rng.nonzero(-6, 6); f = rng.nonzero(-6, 6); k = -(a[0] * e + a[1] * f) / a[2]; } while (c === 0 || th < 8 || edge(th) || !Number.isInteger(k) || k === 0 || Math.abs(k) > 15);
      p = v(); q = v();
      const line = (P0, d, s) => `${V("r")} = ${col(...P0)} + ${s}${col(...d)}`, obt = c < 0;
      return { params: { a, b, e, f }, stem: `Two straight pipes lie along the lines $${line(p, a, "\\lambda")}$ and $${line(q, b, "\\mu")}$.`,
        parts: [
          P("Find the scalar product of the two direction vectors.", 2, ans.int(c), `$${a.map((x, i) => `${i ? paren(x) : num(x)}${br(b[i])}`).join(" + ")} = ${num(c)}$`),
          P("Find the acute angle between the directions of the pipes, in degrees.", 3, ans.sf(th, 3, obt ? { misconceptions: [{ value: 180 - th, text: "That is the obtuse angle between the direction vectors. The acute angle is asked for." }] } : {}), `$\\cos\\theta = \\dfrac{${num(c)}}{\\sqrt{${dot(a, a)}}\\sqrt{${dot(b, b)}}}$`, obt ? `This gives $\\theta = ${sf(180 - th, 4)}^\\circ$, so the acute angle is $180^\\circ - \\theta = ${sf(th)}^\\circ$.` : `$\\theta = ${sf(th)}^\\circ$`),
          P(`A third pipe has direction $${col(e, f, "k")}$ and is perpendicular to the first. Find the value of $k$.`, 2, ans.int(k), `The scalar product with the first direction is zero: $${num(a[0] * e)} ${signed(a[1] * f)} ${a[2] < 0 ? "-" : "+"} ${Math.abs(a[2]) === 1 ? "" : Math.abs(a[2])}k = 0$.`, `$k = ${num(k)}$`),
        ] };
    } });

  // ---- 3.15 reachability ----
  const mulM = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  reg({ type: "t3-gap-reachability", unknown: "vertices-within-steps", representation: "equation", levels: [2], syllabus: ["3.15"],
    skills: ["AI-AHL3.15.reachability", "AI-AHL3.15.count-walks", "AI-AHL3.15.walks-up-to-k"], title: "Which vertices can be reached in a number of steps",
    build({ rng }) {
      const n = 5; let A, dist, two, far, w;
      do {
        A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i !== j && rng.int(1, 100) <= 33 ? 1 : 0)));
        dist = [0, null, null, null, null]; for (let s = 1; s < n; s++) for (let i = 0; i < n; i++) if (dist[i] === s - 1) A[i].forEach((x, j) => { if (x && dist[j] === null) dist[j] = s; });
        two = mulM(A, A)[0]; far = Math.max(...dist.map((x) => (x === null ? 99 : x))); w = two.filter((x) => x > 0).length;
      } while (far > 4 || far < 2 || w < 2 || Math.max(...two.slice(1)) < 2);
      const to = two.indexOf(Math.max(...two.slice(1)), 1);
      return { params: { A, to }, stem: `A town's one-way system joins five squares, ${list([0, 1, 2, 3, 4].map(R))}. Its adjacency matrix is $${V("M")} = ${mat(A)}$. The rows and columns are in alphabetical order. The entry in row $i$, column $j$ is $1$ if a street leads from square $i$ to square $j$.`,
        parts: [
          P(`Find the number of routes from ${R(0)} to ${R(to)} that use exactly two streets.`, 1, ans.int(two[to]), `This is the entry in the first row of $${V("M")}^{2}$, in the column for ${R(to)}: $${two[to]}$.`),
          P(`How many of the five squares can be reached from ${R(0)} by using exactly two streets? Count ${R(0)} itself if it is possible to return to it.`, 1, ans.int(w), `The first row of $${V("M")}^{2}$ is $${mat([two])}$.`, `It has $${w}$ non-zero entries.`),
          P(`Find the smallest $k$ for which every other square can be reached from ${R(0)} by using at most $k$ streets.`, 2, ans.int(far), `Add powers of $${V("M")}$ until the first row of $${V("M")} + ${V("M")}^{2} + \\dots$ has no zero for the other squares.`, `The first power that reaches the last of them is $k = ${far}$.`),
        ] };
    } });

  // ---- 3.16 table of least distances ----
  reg({ type: "t3-gap-least-distances", unknown: "complete-table-then-tour", representation: "table", levels: [4], syllabus: ["3.16"], niceOk: true,
    skills: ["AI-AHL3.16.least-distance-table", "AI-AHL3.16.tsp-upper-bound"], title: "Complete a table of least distances and find an upper bound",
    build({ rng }) {
      const n = 5; let W, L, miss, tour, len, longer;
      const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
      for (;;) {
        W = Array.from({ length: n }, () => Array(n).fill(0)); miss = rng.sample(pairs, 3);
        pairs.forEach(([i, j]) => { if (!miss.some((m) => m[0] === i && m[1] === j)) W[i][j] = W[j][i] = rng.int(5, 40); });
        L = W.map((r, i) => r.map((x, j) => (i === j ? 0 : x || Infinity))); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L[i][j] = Math.min(L[i][j], L[i][k] + L[k][j]);
        longer = pairs.filter(([i, j]) => W[i][j] && L[i][j] < W[i][j]);
        if (L.flat().some((x) => !isFinite(x)) || longer.length !== 1) continue;
        // nearest neighbour from A, with no ties
        tour = [0]; len = 0; let tie = false; while (tour.length < n) { const at = tour[tour.length - 1], c = L[at].map((x, j) => [x, j]).filter(([, j]) => !tour.includes(j)).sort((p, q) => p[0] - q[0]); if (c.length > 1 && c[0][0] === c[1][0]) tie = true; tour.push(c[0][1]); len += c[0][0]; }
        if (tie) continue; len += L[tour[n - 1]][0]; break;
      }
      const via = ([i, j]) => { const seen = [i]; let at = i, left = L[i][j]; while (at !== j) { const nx = [0, 1, 2, 3, 4].find((k) => k !== at && W[at][k] && W[at][k] + L[k][j] === left); left -= W[at][nx]; at = nx; seen.push(at); } return seen; };
      const path = (a) => M(`\\mathrm{${a.map((i) => LET[i]).join("\\to ")}}`), ask = [miss[0], longer[0]];
      const show = (p) => { const v = via(p); return `The least route is ${path(v)}: $${v.slice(1).map((x, k) => W[v[k]][x]).join(" + ")} = ${L[p[0]][p[1]]}$.`; };
      const nameP = ([i, j]) => `${R(i)} and ${R(j)}`;
      return { params: { W, ask, miss }, table: { head: ["Village", ...[0, 1, 2, 3, 4].map(R)], rows: W.map((r, i) => [R(i), ...r.map((x) => (x ? M(x) : "–"))]) },
        stem: `The table shows the lengths, in kilometres, of the direct roads between five villages. A dash means there is no direct road.`,
        parts: [
          P(`Find the least distance between ${nameP(ask[0])}, which have no direct road, in kilometres.`, 2, ans.int(L[ask[0][0]][ask[0][1]]), "Compare the routes through one or more other villages.", show(ask[0])),
          P(`The direct road between ${nameP(ask[1])} is not the shortest route between them. Find the least distance between them, in kilometres.`, 2, ans.int(L[ask[1][0]][ask[1][1]]), show(ask[1]), `This is less than the direct road of $${W[ask[1][0]][ask[1][1]]}$ kilometres.`),
          P(`Complete the table of least distances. Use the nearest neighbour algorithm on it, starting at ${R(0)}, to find an upper bound for a tour that visits every village and returns to ${R(0)}, in kilometres.`, 3, ans.int(len), `The other missing least distances are ${list(miss.slice(1).map((m) => `$${L[m[0]][m[1]]}$ between ${nameP(m)}`))}.`, `The order is ${path([...tour, 0])}.`, `$${[...tour, 0].slice(1).map((x, k) => L[tour[k]][x]).join(" + ")} = ${len}$`),
        ] };
    } });

  // ---- 4.18 an unfamiliar test, fully defined ----
  const PAIR = [["the reaction times, in milliseconds, of some drivers before and after a rest", "the rest reduces reaction times"], ["the resting heart rates, in beats per minute, of some students before and after a fitness course", "the course reduces resting heart rates"], ["the times, in tenths of a second, that some swimmers take for a race before and after a coaching session", "the coaching reduces times"]];
  const CRIT = { 7: 3, 8: 5, 9: 8 };
  reg({ type: "t4-gap-signed-rank", unknown: "rank-sums-and-decision", representation: "table", levels: [4], syllabus: ["4.18"], niceOk: true,
    skills: ["AI-AHL4.18.unfamiliar-test"], title: "Carry out a new test that is defined in the question",
    build({ rng }) {
      const n = rng.int(7, 9), s = rng.pick(PAIR); let d, order, neg, W, target = rng.bool();
      do { const size = rng.sample(Array.from({ length: 24 }, (_, i) => i + 1), n); d = size.map((x) => (rng.int(1, 100) <= (target ? 80 : 60) ? x : -x)); order = d.slice().sort((a, b) => Math.abs(a) - Math.abs(b)); neg = d.filter((x) => x < 0); W = neg.reduce((t, x) => t + order.indexOf(x) + 1, 0); } while (neg.length < 2 || neg.length > 4 || (W <= CRIT[n]) !== target);
      const rank = (x) => order.indexOf(x) + 1, i = d.indexOf(rng.pick(d)), total = (n * (n + 1)) / 2;
      return { params: { d, i, crit: CRIT[n] }, table: { head: ["Person", ...d.map((_, k) => M(`\\mathrm{${"ABCDEFGHI"[k]}}`))], rows: [["Before $-$ after", ...d.map((x) => M(num(x)))]] },
        stem: `A study records ${s[0]}. The table shows the differences. To test at the $5\\%$ significance level whether ${s[1]}, rank the sizes of the differences, ignoring signs, with rank $1$ for the smallest. Let $W$ be the sum of the ranks of the negative differences. The hypothesis of no change, $\\mathrm{H}_{0}$, is rejected if $W \\le ${CRIT[n]}$.`,
        parts: [
          P(`Find the rank of the difference $${num(d[i])}$.`, 1, ans.int(rank(d[i])), `The sizes in increasing order are ${list(order.map((x) => M(Math.abs(x))))}.`),
          P("Find the value of $W$.", 3, ans.int(W), `The negative differences are ${list(neg.map((x) => M(num(x))))}, with ranks ${list(neg.map((x) => M(rank(x))))}.`, `$W = ${neg.map(rank).join(" + ")} = ${W}$`),
          P("Find the sum of the ranks of the positive differences.", 1, ans.int(total - W), `All the ranks add to $${total}$, so the sum is $${total} - ${W} = ${total - W}$.`),
          P("What is the conclusion of the test?", 2, ans.choice(rng, target ? O("reject", `Reject $\\mathrm{H}_{0}$: there is evidence that ${s[1]}.`) : O("keep", `Do not reject $\\mathrm{H}_{0}$: there is not enough evidence that ${s[1]}.`), [target ? O("keep", `Do not reject $\\mathrm{H}_{0}$: there is not enough evidence that ${s[1]}.`, "Compare $W$ with the critical value. Small values of $W$ are significant.") : O("reject", `Reject $\\mathrm{H}_{0}$: there is evidence that ${s[1]}.`, "Compare $W$ with the critical value. Only small values of $W$ are significant."), O("proof", "$\\mathrm{H}_{0}$ has been proved true.", "A test never proves $\\mathrm{H}_{0}$."), O("size", "The test cannot be used because some differences are negative.", "The test is built from the ranks of the negative differences.")]), `$${W} ${target ? "\\le" : ">"} ${CRIT[n]}$, so ${target ? "reject" : "do not reject"} $\\mathrm{H}_{0}$.`),
        ] };
    } });

  // ---- 4.19 transition diagram ----
  reg({ type: "t4-gap-transition-diagram", unknown: "complete-the-arrows", representation: "table", levels: [2], syllabus: ["4.19"], niceOk: true,
    skills: ["AI-AHL4.19.transition-diagram", "AI-AHL4.19.transition-matrix"], title: "Complete a transition diagram and its matrix",
    build({ rng }) {
      const c = rng.pick([["A delivery van is at one of three depots each night", "depot"], ["A phone user has one of three plans each year", "plan"], ["A fox sleeps in one of three dens each night", "den"]]);
      let m; do { m = [0, 1, 2].map(() => { const a = rng.int(1, 7), b = rng.int(1, 9 - a); return rng.shuffle([a, b, 10 - a - b]); }); } while (m.some((r) => r[2] < 1) || m[0][1] === m[1][0]);
      const f = (i, j) => m[i][j] / 10, arrow = (i, j) => M(`\\mathrm{${LET[i]}} \\to \\mathrm{${LET[j]}}`), hide = [[0, 0, "p"], [1, 2, "q"]], cell = (i, j) => { const h = hide.find((x) => x[0] === i && x[1] === j); return h ? h[2] : f(i, j); };
      const lab = (i, j) => { const h = hide.find((x) => x[0] === i && x[1] === j); return h ? M(h[2]) : M(num(f(i, j))); };
      const T3 = [0, 1, 2].map((to) => [0, 1, 2].map((from) => cell(from, to)));
      const rowsWrong = [0, 1, 2].map((a) => [0, 1, 2].map((b) => cell(a, b)));
      const swap = [1, 0, 2].map((k) => T3[k]);
      return { params: { m }, table: { head: ["Arrow", "Probability"], rows: [0, 1, 2].flatMap((i) => [0, 1, 2].map((k) => [arrow(i, k), lab(i, k)])) },
        stem: `${c[0]}, called ${R(0)}, ${R(1)} and ${R(2)}. The table lists every arrow of the transition diagram, with its probability. For example, ${arrow(0, 1)} shows the probability of moving from ${c[1]} ${R(0)} to ${c[1]} ${R(1)}.`,
        parts: [
          P("Find the value of $p$.", 1, ans.dec(f(0, 0)), `The arrows that leave ${R(0)} have total probability $1$.`, `$p = 1 - ${num(f(0, 1))} - ${num(f(0, 2))} = ${num(f(0, 0))}$`),
          P("Find the value of $q$.", 1, ans.dec(f(1, 2)), `$q = 1 - ${num(f(1, 0))} - ${num(f(1, 1))} = ${num(f(1, 2))}$`),
          P(`In the transition matrix, columns give the present ${c[1]} and rows give the next ${c[1]}, in alphabetical order. Which is the matrix, in terms of $p$ and $q$?`, 2, ans.choice(rng, O("ok", M(mat(T3))), [O("rows", M(mat(rowsWrong)), "Here the rows give the present state. Each column should add to one."), O("swap", M(mat(swap)), "The first two rows are in the wrong order.")]), `The first column holds the arrows that leave ${R(0)}: $p$, $${num(f(0, 1))}$ and $${num(f(0, 2))}$.`),
        ] };
    } });

  // ---- 5.9 show a derivative in a given form ----
  reg({ type: "t5-gap-show-derivative", unknown: "show-then-use", representation: "equation", levels: [3], syllabus: ["5.9"],
    skills: ["AI-AHL5.9.show-derivative-result", "AI-AHL5.9.product-rule", "AI-AHL5.9.chain-rule"], title: "Show the form of a derivative, then use it",
    build({ rng }) {
      const n = rng.int(2, 4), a = rng.int(2, 6), e = `${EX}^{-${a}x}`, t = rng.pick([1, 2, 3].filter((x) => n !== a * x)), g = t ** (n - 1) * (n - a * t);
      const pw = (k) => (k === 1 ? "x" : `x^{${k}}`);
      return { params: { n, a, t }, stem: `Let $f(x) = ${pw(n)}${e}$, for $x \\ge 0$.`,
        parts: [
          P(`Show that $f'(x) = ${pw(n - 1)}(${n} - ${a}x)${e}$.`, 3, ans.self(`The product rule gives $f'(x) = ${n}${pw(n - 1)}${e} - ${a}${pw(n)}${e}$. Take out the common factor $${pw(n - 1)}${e}$.`), `The derivative of $${pw(n)}$ is $${n}${pw(n - 1)}$, and by the chain rule the derivative of $${e}$ is $-${a}${e}$.`, `$f'(x) = ${n}${pw(n - 1)}${e} - ${a}${pw(n)}${e} = ${pw(n - 1)}(${n} - ${a}x)${e}$`),
          P("Find the $x$-coordinate of the maximum point of the graph of $f$.", 2, ans.frac(n, a), `$f'(x) = 0$ with $x > 0$ gives $${n} - ${a}x = 0$.`, `$f'(x)$ changes from positive to negative at $x = ${frac(n, a)}$, so this is a maximum.`),
          P(`$f'(${t}) = k${EX}^{-${a * t}}$. Find the value of $k$.`, 1, ans.int(g), `$k = ${t === 1 ? "" : `${t}${n === 2 ? "" : `^{${n - 1}}`}`}(${n} - ${a * t}) = ${num(g)}$`),
        ] };
    } });

  // ---- 5.11 rewrite an integrand ----
  reg({ type: "t5-gap-rewrite-integrand-ai", unknown: "expand-and-divide", representation: "equation", levels: [3], syllabus: ["5.11"],
    skills: ["AI-AHL5.11.rewrite-integrand", "AI-AHL5.11.exact-definite-integral"], title: "Expand and divide before integrating",
    build({ rng }) {
      const a = rng.nonzero(-6, 6), k = rng.pick([2, 3, 4, 5]), N = k * k - 1 + 4 * a * (k - 1);
      return { params: { a, k }, stem: `Let $f(x) = \\dfrac{${factor(-a)}^{2}}{x}$, for $x > 0$.`,
        parts: [
          P("Which expression is equal to $f(x)$?", 1, ans.choice(rng, O("ok", M(`${lin(1, 2 * a)} + \\dfrac{${a * a}}{x}`)), [O("mid", M(`x + \\dfrac{${a * a}}{x}`), "The expansion of the square has a middle term."), O("last", M(`${lin(1, 2 * a)} + ${a * a}`), "The last term must be divided by $x$ as well."), O("one", M(`${lin(1, a)} + \\dfrac{${a * a}}{x}`), "The middle term of the square is doubled.")]), `$${factor(-a)}^{2} = ${poly([1, 2 * a, a * a])}$`, "Divide each term by $x$."),
          P(`$\\displaystyle\\int_{1}^{${k}} f(x)\\,\\mathrm{d}x = p + q\\ln ${k}$, where $p$ and $q$ are rational numbers. Find the value of $q$.`, 2, ans.int(a * a), `$\\displaystyle\\int f(x)\\,\\mathrm{d}x = \\dfrac{x^{2}}{2} ${signed(2 * a)}x + ${coef(a * a, "\\ln x")} + C$`, `The logarithm contributes $${coef(a * a, `\\ln ${k}`)}$, because $\\ln 1 = 0$.`),
          P("Find the value of $p$.", 2, ans.frac(N, 2), `$\\left(\\dfrac{${k}^{2}}{2} ${signed(2 * a * k)}\\right) - \\left(\\dfrac{1}{2} ${signed(2 * a)}\\right) = ${frac(N, 2)}$`),
        ] };
    } });

  // ---- 5.12 a depth from a volume ----
  reg({ type: "t5-gap-variable-limit", unknown: "depth-from-volume", representation: "words", levels: [4], syllabus: ["5.12"],
    skills: ["AI-AHL5.12.variable-limit", "AI-AHL5.12.volume-y-axis", "AI-AHL5.12.rearrange-for-x"], title: "Find the depth of water in a bowl",
    build({ rng }) {
      let a, H, c, full, vol, h, part; do { a = rng.int(2, 9); H = rng.int(8, 24); c = rng.int(1, 6); const F = (y) => Math.PI * (a * y * y / 2 + c * y); full = F(H); vol = Math.round((full * rng.int(2, 8)) / 100) * 10; let l = 0, u = H; for (let i = 0; i < 100; i++) { const x = (l + u) / 2; if (F(x) < vol) l = x; else u = x; } h = (l + u) / 2; part = (F(H / 2) / full) * 100; } while (edge(full) || edge(h) || edge(part) || h > 0.95 * H || h < 1);
      const area = c === 0 ? `${a}y` : `${a}y + ${c}`, V1 = `${a % 2 ? `\\dfrac{${a}h^{2}}{2}` : coef(a / 2, "h^{2}")} + ${coef(c, "h")}`;
      return { params: { a, c, H, vol }, stem: `The inside of a bowl is formed by rotating the curve $x^{2} = ${area}$, for $0 \\le y \\le ${H}$, through $2\\pi$ radians about the $y$-axis. All lengths are in centimetres. The bowl contains water to a depth of $h\\text{ cm}$.`,
        parts: [
          P("Which expression gives the volume of the water, in cubic centimetres?", 2, ans.choice(rng, O("ok", `$\\pi\\left(${V1}\\right)$`), [O("rate", `$\\pi\\left(${c === 0 ? `${a}h` : `${a}h + ${c}`}\\right)$`, "This is the area of the water surface. It must be integrated."), O("sq", `$\\pi\\displaystyle\\int_{0}^{h} \\left(${area}\\right)^{2}\\,\\mathrm{d}y$`, "The curve already gives $x^{2}$, so it is not squared again."), O("full", `$\\pi\\displaystyle\\int_{h}^{${H}} \\left(${area}\\right)\\,\\mathrm{d}y$`, "This is the empty part of the bowl above the water.")]), `$V = \\pi\\displaystyle\\int_{0}^{h} x^{2}\\,\\mathrm{d}y = \\pi\\displaystyle\\int_{0}^{h} \\left(${area}\\right)\\mathrm{d}y$`),
          P("Find the volume of water when the bowl is full, in cubic centimetres.", 1, ans.sf(full), `Put $h = ${H}$: the volume is $${sf(full)}$.`),
          P(`Find the depth when the bowl contains $${num(vol)}\\text{ cm}^{3}$ of water, in centimetres.`, 2, ans.sf(h), `Solve $\\pi\\left(${V1}\\right) = ${num(vol)}$ with $0 < h \\le ${H}$.`, `$h = ${sf(h)}$`),
          P("The bowl is filled to half its full depth. Find the volume of water as a percentage of the volume when it is full.", 2, ans.sf(part, 3), `The volume at $h = ${num(H / 2)}$ is $${sf((part * full) / 100)}$.`, `$\\dfrac{${sf((part * full) / 100, 5)}}{${sf(full, 5)}} \\times 100\\% = ${sf(part)}\\%$`),
        ] };
    } });

  // ---- 5.14 make y the subject ----
  reg({ type: "t5-gap-rearrange-solution", unknown: "explicit-solution", representation: "equation", levels: [3], syllabus: ["5.14"],
    skills: ["AI-AHL5.14.rearrange-solution", "AI-AHL5.14.particular-solution", "AI-AHL5.14.separate-variables"], title: "Solve a separable equation and make y the subject",
    build({ rng }) {
      if (rng.bool()) {
        // dy/dx = kx/y, y(0) = a: y = sqrt(kx^2 + a^2)
        const k = rng.int(2, 9), a = rng.int(1, 6), t = rng.int(1, 4), v = k * t * t + a * a;
        return { params: { mode: "root", k, a, t }, stem: `The function $y$ satisfies $${D("y", "x")} = \\dfrac{${k}x}{y}$, where $y > 0$, and $y = ${a}$ when $x = 0$.`,
          parts: [
            P("Which equation is the result of separating the variables and integrating?", 2, ans.choice(rng, O("ok", `$\\dfrac{y^{2}}{2} = \\dfrac{${k}x^{2}}{2} + C$`), [O("log", `$\\ln y = \\dfrac{${k}x^{2}}{2} + C$`, "Multiply both sides by $y$, so that the left side is the integral of $y$."), O("noint", `$y = \\dfrac{${k}x^{2}}{2y} + C$`, "The variable $y$ must be on the left side before integrating."), O("half", `$y^{2} = ${k}x + C$`, "Integrate both sides, including the $x$ on the right.")]), `$\\displaystyle\\int y\\,\\mathrm{d}y = \\displaystyle\\int ${k}x\\,\\mathrm{d}x$`),
            P(`The solution can be written as $y = \\sqrt{${k}x^{2} + q}$. Find the value of $q$.`, 2, ans.int(a * a), `$x = 0$ and $y = ${a}$ give $C = ${frac(a * a, 2)}$.`, `Multiply by $2$ and take the positive root: $y = \\sqrt{${k}x^{2} + ${a * a}}$.`),
            P(`Find the exact value of $y$ when $x = ${t}$.`, 1, ans.exact(Math.sqrt(v), surd(v)), `$y = \\sqrt{${k}(${t})^{2} + ${a * a}} = ${surd(v)}$`),
          ] };
      }
      // dy/dx = 2kxy, y(0) = a: y = a e^{kx^2}
      const k = rng.pick([1, 2, 3, 4, -1, -2, -3]), a = rng.int(2, 9), ask = rng.int(2, 6);
      return { params: { mode: "exp", k, a, ask }, stem: `The function $y$ satisfies $${D("y", "x")} = ${2 * k}xy$, where $y > 0$, and $y = ${a}$ when $x = 0$.`,
        parts: [
          P("Which equation is the result of separating the variables and integrating?", 2, ans.choice(rng, O("ok", `$\\ln y = ${coef(k, "x^{2}")} + C$`), [O("sq", `$\\dfrac{y^{2}}{2} = ${coef(k, "x^{2}")} + C$`, "Divide both sides by $y$, so that the left side is the integral of its reciprocal."), O("noint", `$\\ln y = ${2 * k}x + C$`, "Integrate the right side as well."), O("prod", `$y = ${coef(k, "x^{2}")}y + C$`, "The variable $y$ must be on the left side before integrating.")]), `$\\displaystyle\\int \\dfrac{1}{y}\\,\\mathrm{d}y = \\displaystyle\\int ${2 * k}x\\,\\mathrm{d}x$`),
          P(`The solution can be written as $y = A${EX}^{${coef(k, "x^{2}")}}$. Find the value of $A$.`, 2, ans.int(a), `Take exponentials: $y = ${EX}^{C}${EX}^{${coef(k, "x^{2}")}}$, so $A = ${EX}^{C}$.`, `At $x = 0$ this gives $A = ${a}$.`),
          P(`When $x = \\sqrt{\\ln ${ask}}$, find the exact value of $y$.`, 2, k > 0 ? ans.int(a * ask ** k) : ans.frac(a, ask ** -k), `$x^{2} = \\ln ${ask}$, so $${EX}^{${coef(k, "x^{2}")}} = ${ask}^{${k}}$.`.replace(/\^\{1\}\$/, "$"), `$y = ${k > 0 ? num(a * ask ** k) : frac(a, ask ** -k)}$`),
        ] };
    } });
  const WARM = [["A cup of tea", "a room", 78, 95, 17, 24], ["A loaf of bread", "a kitchen", 90, 99, 18, 26], ["A metal part", "a workshop", 140, 260, 15, 28]];
  reg({ type: "t5-gap-rearrange-solution", unknown: "cooling-model", representation: "words", levels: [4], syllabus: ["5.14"],
    skills: ["AI-AHL5.14.rearrange-solution", "AI-AHL5.14.particular-solution", "AI-AHL5.14.interpret-model"], title: "Solve and use a cooling model",
    build({ rng }) {
      let s, T0, S, t1, T1, k, t2, T2, goal, tg; do { s = rng.pick(WARM); T0 = rng.int(s[2], s[3]); S = rng.int(s[4], s[5]); t1 = rng.int(4, 12); T1 = S + Math.round((T0 - S) * rng.int(55, 85) / 100); k = Math.log((T0 - S) / (T1 - S)) / t1; t2 = t1 + rng.int(5, 20); T2 = S + (T0 - S) * Math.exp(-k * t2); goal = S + rng.int(4, 20); tg = Math.log((T0 - S) / (goal - S)) / k; } while (edge(k) || edge(T2) || edge(tg) || goal >= T1);
      return { params: { T0, S, t1, T1, t2, goal }, stem: `${s[0]} at $${T0}^\\circ\\mathrm{C}$ is placed in ${s[1]} at a constant $${S}^\\circ\\mathrm{C}$. After $t$ minutes its temperature, $T$ degrees Celsius, satisfies $${D("T", "t")} = -k(T - ${S})$, where $k > 0$. After $${t1}$ minutes its temperature is $${T1}^\\circ\\mathrm{C}$.`,
        parts: [
          P(`The solution can be written as $T = ${S} + A${EX}^{-kt}$. Find the value of $A$.`, 2, ans.int(T0 - S), `Separate the variables: $\\ln(T - ${S}) = -kt + C$, so $T - ${S} = A${EX}^{-kt}$.`, `At $t = 0$, $A = ${T0} - ${S} = ${T0 - S}$.`),
          P("Find the value of $k$.", 2, ans.sf(k), `$${T1} = ${S} + ${T0 - S}${EX}^{-${t1}k}$`, `$k = \\dfrac{1}{${t1}}\\ln\\left(\\dfrac{${T0 - S}}{${T1 - S}}\\right) = ${sf(k)}$`),
          P(`Find the temperature after $${t2}$ minutes, in degrees Celsius.`, 1, ans.sf(T2), `$T = ${S} + ${T0 - S}${EX}^{-${t2}k} = ${sf(T2)}$, using the unrounded value of $k$.`),
          P(`Find the time taken to cool to $${goal}^\\circ\\mathrm{C}$, in minutes.`, 2, ans.sf(tg), `Solve $${goal} = ${S} + ${T0 - S}${EX}^{-kt}$.`, `$t = ${sf(tg)}$`),
        ] };
    } });

  // ---- 5.17 equation of a trajectory ----
  reg({ type: "t5-gap-trajectory", unknown: "eliminate-time", representation: "equation", levels: [3], syllabus: ["5.17", "5.14"],
    skills: ["AI-AHL5.17.trajectory-equation", "AI-AHL5.17.gradient-direction"], title: "Find the equation of a phase-plane trajectory",
    build({ rng }) {
      const p = rng.int(1, 5); let q; do { q = rng.int(1, 6); } while (q === p); const x0 = rng.int(1, 4), y0 = rng.int(1, 4), C = p * y0 * y0 + q * x0 * x0;
      const g = fmt.gcd(p, q), gr = `\\dfrac{${coef(q / g, "x")}}{${coef(p / g, "y")}}`, sq = C / p, root = Number.isInteger(sq);
      // the greatest y on the closed curve p y^2 + q x^2 = C
      return { params: { p, q, x0, y0 }, stem: `Two quantities satisfy $${D("x", "t")} = ${coef(p, "y")}$ and $${D("y", "t")} = ${coef(-q, "x")}$. At $t = 0$, $x = ${x0}$ and $y = ${y0}$.`,
        parts: [
          P(`Which expression is equal to $${D("y", "x")}$?`, 2, ans.choice(rng, O("ok", `$-${gr}$`), [O("sign", `$${gr}$`, "Keep the negative sign."), O("inv", `$-\\dfrac{${coef(p / g, "y")}}{${coef(q / g, "x")}}$`, "Divide the rate for $y$ by the rate for $x$."), O("prod", `$-${p * q === 1 ? "" : p * q}xy$`, "Divide the two rates; do not multiply them.")]), `$${D("y", "x")} = ${D("y", "t")} \\div ${D("x", "t")}$`),
          P(`On the trajectory, $${coef(p, "y^{2}")} + ${coef(q, "x^{2}")}$ is constant. Use your answer to the previous part to show this and to find the constant.`, 3, ans.int(C), `Separate the variables: $\\displaystyle\\int ${coef(p, "y")}\\,\\mathrm{d}y = -\\displaystyle\\int ${coef(q, "x")}\\,\\mathrm{d}x$. Integrate and double both sides: $${coef(p, "y^{2}")} + ${coef(q, "x^{2}")} = C$.`, `At the start, $C = ${p}(${y0})^{2} + ${q}(${x0})^{2} = ${C}$.`),
          P("Find the exact greatest value of $y$ on the trajectory.", 2, root ? (Number.isInteger(Math.sqrt(sq)) ? ans.int(Math.sqrt(sq)) : ans.exact(Math.sqrt(sq), surd(sq))) : ans.exact(Math.sqrt(sq), `\\sqrt{${frac(C, p)}}`), `$y$ is greatest when $x = 0$: $${coef(p, "y^{2}")} = ${C}$.`, `$y = \\sqrt{${frac(C, p)}}$`),
        ] };
    } });

  // ---- 5.18 describe the motion ----
  reg({ type: "t5-gap-motion-graph", unknown: "system-then-behaviour", representation: "equation", levels: [2], syllabus: ["5.18", "5.17"], niceOk: true,
    skills: ["AI-AHL5.18.motion-graph", "AI-AHL5.18.convert-to-system"], title: "Describe how a displacement changes with time",
    build({ rng }) {
      const mode = rng.pick(["damped", "settle", "steady"]); let a, b;
      do { a = mode === "steady" ? 0 : rng.int(1, 9); b = rng.int(1, 20); } while (mode === "damped" ? a * a >= 4 * b : mode === "settle" ? a * a <= 4 * b : false);
      const x0 = rng.int(1, 9), opts = { damped: O("damped", "It oscillates about zero with decreasing amplitude."), settle: O("settle", "It returns towards zero without oscillating."), steady: O("steady", "It oscillates about zero with constant amplitude."), grow: O("grow", "It oscillates about zero with increasing amplitude.") };
      const why = { damped: "That needs complex eigenvalues with a negative real part.", settle: "That needs real negative eigenvalues.", steady: "That needs eigenvalues with real part zero.", grow: "That needs complex eigenvalues with a positive real part." };
      const disc = a * a - 4 * b;
      return { params: { a, b, x0 }, stem: `The displacement $x$ of a spring satisfies $\\dfrac{\\mathrm{d}^{2}x}{\\mathrm{d}t^{2}} ${a === 0 ? "" : `+ ${a === 1 ? "" : a}${D("x", "t")} `}+ ${b === 1 ? "" : b}x = 0$. At $t = 0$ the spring is released from rest at $x = ${x0}$. Let $y = ${D("x", "t")}$, so that $${D("y", "t")} = px + qy$.`,
        parts: [
          P("Find the value of $p$.", 1, ans.int(-b), `Make the second derivative the subject: $${D("y", "t")} = ${expr([[-b, "x"], [-a, "y"]])}$.`),
          P(`Find the initial value of $${D("y", "t")}$.`, 1, ans.int(-b * x0), `At $t = 0$, $x = ${x0}$ and $y = 0$, so $${D("y", "t")} = ${num(-b)}${br(x0)} = ${num(-b * x0)}$.`),
          P("Use the eigenvalues of the system to decide how $x$ changes with $t$.", 2, ans.choice(rng, opts[mode], Object.keys(opts).filter((k) => k !== mode).map((k) => ({ ...opts[k], why: why[k] }))), `The eigenvalues satisfy $\\lambda^{2} ${a === 0 ? "" : `+ ${a === 1 ? "" : a}\\lambda `}+ ${b} = 0$, with discriminant $${num(disc)}$.`, mode === "damped" ? "They are complex with a negative real part, so the displacement oscillates and dies away." : mode === "settle" ? "They are real and negative, so the displacement decays without oscillating." : "They are imaginary, so the displacement oscillates for ever with the same amplitude."),
        ] };
    } });
})(typeof window !== "undefined" ? window : globalThis);
