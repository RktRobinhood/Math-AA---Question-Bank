/* More kinds of question for AI HL graph theory: types of graph, adjacency matrices and route algorithms (3.14 to 3.16).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-8.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, point, sf, dp, coef, expr, surd, piFrac, list } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const M = (s) => `$${s}$`;
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // keeps an answer away from a rounding boundary at three significant figures
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const r9 = (x) => Number(x.toFixed(9)), C = true, N = false; // C: calculator; N: set to be done by hand
  // a choice from a set of options {key: O(...)}: the one called k is right, the others keep their reasons
  const pickOne = (rng, set, k) => ans.choice(rng, set[k], Object.keys(set).filter((x) => x !== k).map((x) => set[x]));
  const add = (type, unknown, representation, level, calc, code, skills, title, build, extra) =>
    E.registerAll({ home: "ai-hl", format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: [code], skills: skills.split(" ").map((s) => `AI-AHL${code}.${s}`), title, build }, extra)]);
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, tx = (x) => (typeof x === "string" ? x : num(x));
  const mat = (rows) => `\\begin{pmatrix} ${rows.map((r) => r.map(tx).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`, col = (...v) => mat(v.map((x) => [x]));
  // a + bi, and a + bi with an exact coefficient of i given as text
  const cx = (a, b) => expr([[a, ""], [b, I]]);
  // ---- small networks ----
  const VN = "ABCDEFG", vx = (i) => `$\\mathrm{${VN[i]}}$`, en = (a, b) => VN[Math.min(a, b)] + VN[Math.max(a, b)], ed = ([a, b]) => `$\\mathrm{${en(a, b)}}$`, seq = (n) => [...Array(n).keys()], names = (n) => list(seq(n).map(vx)), route = (r) => `$\\mathrm{${r.map((i) => VN[i]).join("")}}$`;
  const G6 = [[0, 2.6], [3.4, 2.6], [6.8, 2.6], [0, 0], [3.4, 0], [6.8, 0]];
  const LAY = [{ pos: G6, cand: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 5]] }, { pos: G6, cand: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [1, 3], [2, 4]] },
    { pos: [[1.2, 3.6], [5, 3.9], [6.4, 1.4], [3.4, 0], [0, 1.2]], cand: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4], [0, 3], [1, 3]] }, { pos: [[1.5, 3.6], [4.8, 3.6], [6.4, 1.8], [4.8, 0], [1.5, 0], [0, 1.8]], cand: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 5], [0, 4], [1, 4], [1, 3]] }];
  const comps = (n, E0) => { const p = seq(n), f = (x) => (p[x] === x ? x : f(p[x])); E0.forEach(([a, b]) => { p[f(a)] = f(b); }); return new Set(p.map((_, i) => f(i))).size; };
  const degs = (n, E0) => { const d = Array(n).fill(0); E0.forEach(([a, b]) => { d[a]++; d[b]++; }); return d; };
  const net = (rng, keep, ok) => until(() => { const L = rng.pick(LAY), n = L.pos.length, e = L.cand.filter(() => rng.int(1, 10) <= keep), s = { L, n, e, d: degs(n, e) }; return comps(n, e) === 1 && e.length >= n && (!ok || ok(s)) && s; });
  const fig = (L, e, w, arrow) => ({ alt: `A ${arrow ? "directed " : ""}${w ? "weighted " : ""}graph with vertices ${VN.slice(0, L.pos.length).split("").join(", ")} and edges ${e.map((x, i) => (arrow ? `${VN[x[0]]} to ${VN[x[1]]}` : en(...x)) + (w ? ` (${w[i]})` : "")).join(", ")}`,
    shapes: [...e.map(([a, b], i) => ({ type: "line", from: L.pos[a], to: L.pos[b], label: w ? String(w[i]) : undefined, arrow: arrow ? "mid" : undefined })), ...L.pos.map((p, i) => ({ type: "point", at: p, label: VN[i] }))] });
  const adj = (n, e, one) => { const m = seq(n).map(() => Array(n).fill(0)); e.forEach(([a, b]) => { m[a][b]++; if (!one) m[b][a]++; }); return m; };
  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))), pw = (A, n) => { let R = A; for (let i = 1; i < n; i++) R = mm(R, A); return R; };
  const pairs = (n) => seq(n).flatMap((i) => seq(n).filter((j) => j > i).map((j) => [i, j]));
  // a table of distances, all different, every one at most twice the least (so a direct link is always the shortest way)
  const table = (rng, n) => until(() => { const pool = seq(12).map((x) => x + 12), w = rng.sample(pool, Math.min(12, (n * (n - 1)) / 2)); if (w.length < (n * (n - 1)) / 2) return 0; const m = seq(n).map(() => Array(n).fill(0)); pairs(n).forEach(([i, j], k) => { m[i][j] = m[j][i] = w[k]; }); return m; });
  const tab = (W) => ({ head: ["Place", ...W.map((_, i) => vx(i))], rows: W.map((r, i) => [vx(i), ...r.map((x, j) => (i === j ? "–" : M(x)))]) });
  // Kruskal's algorithm on [a, b, weight] triples
  const kruskal = (n, E0) => { const got = [], p = seq(n), f = (x) => (p[x] === x ? x : f(p[x])); [...E0].sort((x, y) => x[2] - y[2]).forEach((e) => { if (f(e[0]) !== f(e[1])) { p[f(e[0])] = f(e[1]); got.push(e); } }); return got; };
  const triples = (W, skip = -1) => pairs(W.length).filter((e) => !e.includes(skip)).map(([i, j]) => [i, j, W[i][j]]), sum = (a) => a.reduce((s, x) => s + x, 0);
  const lower = (W, x) => { const V0 = seq(W.length).filter((i) => i !== x), re = (e) => [V0.indexOf(e[0]), V0.indexOf(e[1]), e[2]], tree = kruskal(V0.length, triples(W, x).map(re)).map((e) => [V0[e[0]], V0[e[1]], e[2]]), two = V0.map((i) => W[x][i]).sort((a, b) => a - b).slice(0, 2); return { tree, two, t: sum(tree.map((e) => e[2])), total: sum(tree.map((e) => e[2])) + two[0] + two[1] }; };
  const nearest = (W, s) => { const r = [s]; while (r.length < W.length) { const u = r[r.length - 1]; r.push(seq(W.length).filter((i) => !r.includes(i)).reduce((a, b) => (W[u][b] < W[u][a] ? b : a))); } r.push(s); return r; };
  const legs = (W, r) => r.slice(1).map((x, i) => W[r[i]][x]);

  // ======== 3.14 graphs and their types ========
  add("t3-vary-ai-who-follows-whom", "in-and-out-degree-from-a-list", "words", 1, N, "3.14", "vertex-degree model-as-graph", "Find in-degrees and out-degrees from a list of links", ({ rng }) => {
    const { n, e, x, y } = until(() => { const n = rng.int(4, 5), all = seq(n).flatMap((i) => seq(n).filter((j) => j !== i).map((j) => [i, j])), e = rng.sample(all, rng.int(6, 9)), x = rng.int(0, n - 1), y = rng.int(0, n - 1), cnt = (k, v) => e.filter((z) => z[k] === v).length; return x !== y && cnt(1, x) && cnt(0, y) && cnt(1, x) !== cnt(0, x) && { n, e, x, y }; }), s = rng.pick([["people on a social network", "follows", "The in-degree of"], ["web pages", "has a link to", ""], ["tanks in a factory", "has a one-way pipe to", ""], ["teams, where an arrow goes from the winner to the loser of each game", "beat", ""]]);
    const o = seq(n).map((i) => [i, e.filter((z) => z[0] === i).map((z) => z[1]).sort()]).filter((z) => z[1].length), inn = e.filter((z) => z[1] === x).map((z) => z[0]).sort(), out = e.filter((z) => z[0] === y).map((z) => z[1]).sort();
    return { params: { e, x, y }, stem: `A directed graph represents $${n}$ ${s[0]}. ${o.map(([i, t]) => `${vx(i)} ${s[1]} ${list(t.map(vx))}.`).join(" ")} There are no other links.`, parts: [
      P(`Find the in-degree of ${vx(x)}.`, 1, ans.int(inn.length), `Count the arrows that arrive at ${vx(x)}. They come from ${list(inn.map(vx))}: $${inn.length}$`),
      P(`Find the out-degree of ${vx(y)}.`, 1, ans.int(out.length), `Count the arrows that leave ${vx(y)}. They go to ${list(out.map(vx))}: $${out.length}$`),
    ] };
  });
  add("t3-vary-ai-which-is-a-tree", "choose-the-tree", "words", 1, N, "3.14", "classify-graph", "Which set of edges makes a tree?", ({ rng }) => {
    const n = 5, all = pairs(n), pickE = (k, ok) => until(() => { const e = rng.sample(all, k).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return ok(e) && e; }), good = pickE(4, (e) => comps(n, e) === 1), cyc = pickE(4, (e) => comps(n, e) === 2), more = pickE(5, (e) => comps(n, e) === 1), few = pickE(3, (e) => comps(n, e) === 2), t = (e) => `$\\mathrm{${e.map((x) => en(...x)).join("}$, $\\mathrm{")}}$`;
    return { params: { n }, stem: `A graph has the vertices ${names(n)}. Each option below is a list of all its edges.`, parts: [P("Which list of edges makes the graph a tree?", 1, ans.choice(rng, O(good, t(good)), [O(cyc, t(cyc), "This graph has a cycle, and one or more vertices are not connected to the others."), O(more, t(more), "This graph is connected but it has a cycle."), O(few, t(few), "This graph is not connected.")]), "A tree is connected and has no cycle.", `A tree with $${n}$ vertices has $${n - 1}$ edges.`)] };
  });
  add("t3-vary-ai-impossible-degrees", "which-list-of-degrees-is-impossible", "equation", 2, N, "3.14", "vertex-degree classify-graph", "Which list of degrees is impossible?", ({ rng }) => {
    const n = rng.int(5, 6), simple = () => until(() => { const e = pairs(n).filter(() => rng.bool()), d = degs(n, e).sort((a, b) => b - a); return comps(n, e) === 1 && d; }), [own, ...ok] = until(() => { const a = [simple(), simple(), simple(), simple()]; return new Set(a.map(String)).size === 4 && a; }), bad = until(() => { const d = simple(), i = rng.int(0, n - 1); d[i] += rng.pick([1, -1]); d.sort((a, b) => b - a); return d[n - 1] > 0 && d[0] < n && d; }), t = (d) => M(d.join(",\\, "));
    const m = sum(own) / 2;
    return { params: { n, good: own }, stem: `A graph shows which of $${n}$ villages are joined directly by a road. No two villages have more than one direct road.`, parts: [
      P("Which list cannot be the degrees of the vertices?", 2, ans.choice(rng, O(bad, t(bad)), ok.map((d) => O(d, t(d), "The sum of these degrees is even, and a graph with these degrees exists."))), "Each edge adds $2$ to the sum of the degrees, so the sum must be even.", `$${bad.join(" + ")} = ${sum(bad)}$, which is odd.`),
      P(`In another region with $${n}$ villages, the degrees are ${t(own)}. Find the number of roads.`, 2, ans.int(m), `$${own.join(" + ")} = ${2 * m}$`, `$${2 * m} \\div 2 = ${m}$`),
    ] };
  });
  add("t3-vary-ai-two-kinds-of-vertex", "number-of-vertices-of-each-degree", "words", 2, N, "3.14", "vertex-degree model-as-graph", "Find how many vertices have each degree", ({ rng }) => {
    const { n, a, b, x, m } = until(() => { const n = rng.int(8, 24), a = rng.int(2, 4), b = a + rng.int(1, 4), x = rng.int(2, n - 2), m = (x * a + (n - x) * b) / 2; return b < n && Number.isInteger(m) && { n, a, b, x, m }; }), s = rng.pick([["computers", "cables", "computer"], ["railway stations", "direct lines", "station"], ["members of a club", "friendships", "member"], ["islands", "ferry routes", "island"]]);
    return { params: { n, a, b, m }, stem: `A graph represents a network of $${n}$ ${s[0]} and the ${s[1]} between them. There are $${m}$ ${s[1]}. Every vertex has degree $${a}$ or degree $${b}$.`, parts: [
      P("Write down the sum of the degrees.", 1, ans.int(2 * m), `$2 \\times ${m} = ${2 * m}$`),
      P(`Find the number of vertices with degree $${a}$.`, 3, ans.int(x), `Let $x$ vertices have degree $${a}$: $${a}x + ${b}(${n} - x) = ${2 * m}$`, `$${b * n} - ${b - a === 1 ? "" : b - a}x = ${2 * m}$`, `$x = ${x}$`),
    ] };
  });
  add("t3-vary-ai-size-of-complete-graph", "vertices-from-the-number-of-edges", "words", 3, N, "3.14", "classify-graph vertex-degree model-as-graph", "Find the size of a complete graph from its number of edges", ({ rng }) => {
    const n = rng.int(6, 20), full = (n * (n - 1)) / 2, k = rng.int(2, n - 2), split = (k * (k - 1)) / 2 + ((n - k) * (n - k - 1)) / 2, s = rng.pick([["At a chess club, every player plays every other player once.", "games", "players"], ["At a meeting, every person shakes hands with every other person once.", "handshakes", "people"], ["Every computer in an office is joined to every other computer by one cable.", "cables", "computers"]]);
    return { params: { full, k }, stem: `${s[0]} There are $${full}$ ${s[1]} in total.`, parts: [
      P(`Find the number of ${s[2]}.`, 3, ans.int(n), `A complete graph with $n$ vertices has $\\dfrac{n(n - 1)}{2}$ edges.`, `$n(n - 1) = ${2 * full}$`, `$${n} \\times ${n - 1} = ${2 * full}$, so $n = ${n}$.`),
      P(`The ${s[2]} are divided into a group of $${k}$ and a group with all the others. Find the number of ${s[1]} that are between ${s[2]} in the same group.`, 3, ans.int(split), `The groups have $${k}$ and $${n - k}$ vertices.`, `$\\dfrac{${k} \\times ${k - 1}}{2} + \\dfrac{${n - k} \\times ${n - k - 1}}{2} = ${split}$`),
    ] };
  });
  add("t3-vary-ai-ends-of-a-tree", "vertices-of-degree-one-in-a-tree", "words", 3, N, "3.14", "classify-graph vertex-degree", "Use degrees to find the number of ends of a tree", ({ rng }) => {
    const { a, b, c, n } = until(() => { const a = rng.int(1, 9), b = rng.int(1, 6), k = rng.int(4, 5), c = 2 + b + (k - 2), n = a + b + 1 + c; return { a, b, c, n, k }; }), k = c - b, x = rng.int(1, 6), s = rng.pick(["A water pipe network", "A cable network", "A network of paths in a cave"]);
    return { params: { a, b, k, x }, stem: `${s} is a tree. It has $${a}$ ${a === 1 ? "vertex" : "vertices"} of degree $2$, $${b}$ ${b === 1 ? "vertex" : "vertices"} of degree $3$ and one vertex of degree $${k}$. All the other vertices are ends, with degree $1$.`, parts: [
      P("Let $x$ be the number of ends. The number of edges is $x + m$. Find the value of $m$.", 2, ans.int(a + b), `The number of vertices is $x + ${a} + ${b} + 1 = x + ${a + b + 1}$.`, `A tree has one edge fewer than its number of vertices, so $m = ${a + b}$.`),
      P("Find the number of ends.", 3, ans.int(c), `The sum of the degrees is $x + 2 \\times ${a} + 3 \\times ${b} + ${k} = x + ${2 * a + 3 * b + k}$.`, `This is twice the number of edges: $x + ${2 * a + 3 * b + k} = 2(x + ${a + b})$`, `$x = ${c}$`),
      P(`${x === 1 ? "One new edge is" : `$${x}$ new edges are`} added between vertices of the network. Find the smallest number of edges that must be removed to make a tree again.`, 1, ans.int(x), "The number of vertices has not changed, so a tree needs the same number of edges as before."),
    ] };
  });
  add("t3-vary-ai-full-network-or-tree", "cost-of-a-complete-network", "words", 4, C, "3.14", "classify-graph model-as-graph", "Compare the cost of a complete network with the cost of a tree", ({ rng }) => {
    const { n, c, f, save, B, big, tot } = until(() => { const n = rng.int(7, 18), c = rng.int(12, 95) * 10, f = rng.int(20, 90) * 10, cost = (n) => (n * (n - 1) * c) / 2 + n * f, tot = cost(n), tr = (n - 1) * c + n * f, save = (100 * (tot - tr)) / tot, B = 5000 * Math.ceil((cost(n + rng.int(2, 6)) * 1.04) / 5000); let big = n; while (cost(big + 1) <= B) big++; return !edge(save) && cost(big + 1) - B > c / 5 && B - cost(big) > c / 5 && { n, c, f, save, B, big, tot, tr }; });
    return { params: { n, c, f, B }, stem: `A company joins its offices with private data lines. Each line costs $${num(c)}$ euros and each office needs equipment that costs $${num(f)}$ euros. In plan $\\mathrm{P}$ there is a line between every pair of offices. In plan $\\mathrm{Q}$ the lines make a tree.`, parts: [
      P(`Find the total cost in euros of plan $\\mathrm{P}$ for $${n}$ offices.`, 2, ans.int(tot), `Number of lines: $\\dfrac{${n} \\times ${n - 1}}{2} = ${(n * (n - 1)) / 2}$`, `$${(n * (n - 1)) / 2} \\times ${num(c)} + ${n} \\times ${num(f)} = ${num(tot)}$`),
      P(`For $${n}$ offices, find the percentage of the cost of plan $\\mathrm{P}$ that plan $\\mathrm{Q}$ saves.`, 3, ans.sf(save), `Plan $\\mathrm{Q}$ has $${n - 1}$ lines, so it saves $${(n * (n - 1)) / 2 - n + 1}$ lines.`, `$\\dfrac{${(n * (n - 1)) / 2 - n + 1} \\times ${num(c)}}{${num(tot)}} \\times 100\\% = ${sf(save)}\\%$`),
      P(`The company can spend $${num(B)}$ euros. Find the greatest number of offices that it can join with plan $\\mathrm{P}$.`, 2, ans.int(big), `$\\dfrac{n(n - 1)}{2} \\times ${num(c)} + ${num(f)}n \\le ${num(B)}$`, `With technology, the greatest whole number is $n = ${big}$.`),
    ] };
  });

  // ======== 3.15 adjacency matrices ========
  add("t3-vary-ai-which-is-simple", "choose-the-matrix-of-a-simple-graph", "equation", 1, N, "3.15", "read-adjacency-matrix", "Which matrix belongs to a simple undirected graph?", ({ rng }) => {
    const n = 4, g = until(() => { const e = pairs(n).filter(() => rng.int(1, 10) < 7); return comps(n, e) === 1 && e.length < 6 && adj(n, e); }), cp = (m) => m.map((r) => r.slice()), [i, j] = until(() => { const p = rng.pick(pairs(n)); return g[p[0]][p[1]] && p; }), loop = cp(g), one = cp(g), two = cp(g); loop[i][i] = 1; one[j][i] = 0; two[i][j] = two[j][i] = 2;
    return { params: {}, stem: "In a simple undirected graph, no vertex is joined to itself, and two vertices are joined by at most one edge.", parts: [P("Which matrix is the adjacency matrix of a simple undirected graph?", 1, ans.choice(rng, O(g, M(mat(g))), [O(loop, M(mat(loop)), "An entry on the leading diagonal that is not zero shows an edge from a vertex to itself."), O(one, M(mat(one)), "This matrix is not symmetric, so the graph is directed."), O(two, M(mat(two)), "This matrix shows two edges between the same pair of vertices.")]), "The matrix must be symmetric, with zeros on the leading diagonal and only the entries $0$ and $1$.")] };
  });
  add("t3-vary-ai-meaning-of-power", "meaning-of-an-entry", "words", 1, N, "3.15", "count-walks", "What does an entry of a matrix power mean?", ({ rng }) => {
    const n = rng.int(4, 6), k = rng.int(3, 7), v = rng.int(3, 28), i = rng.int(0, n - 1), j = until(() => { const j = rng.int(0, n - 1); return j !== i && [j]; })[0], s = rng.pick([["a network of paths", "path"], ["a network of one-way streets", "street"], ["a network of flights", "flight"]]), ord = ["first", "second", "third", "fourth", "fifth", "sixth"];
    return { params: { k, v, i, j }, stem: `The matrix $${V("M")}$ is the adjacency matrix of ${s[0]} with vertices ${names(n)}, in this order. Rows show the start and columns show the end of each ${s[1]}. The entry of $${V("M")}^{${k}}$ in the ${ord[i]} row and the ${ord[j]} column is $${v}$.`, parts: [P("What does this entry mean?", 1, ans.choice(rng, O("walks", `There are $${v}$ walks of length $${k}$ from ${vx(i)} to ${vx(j)}.`), [O("back", `There are $${v}$ walks of length $${k}$ from ${vx(j)} to ${vx(i)}.`, "The row shows the start and the column shows the end."), O("upto", `There are $${v}$ walks of length $${k}$ or less from ${vx(i)} to ${vx(j)}.`, "One power counts walks of exactly one length."), O("dist", `The shortest route from ${vx(i)} to ${vx(j)} has length $${v}$.`, "The entry is a number of walks, not a distance.")]), `The entries of $${V("M")}^{${k}}$ count the walks with exactly $${k}$ steps.`)] };
  });
  add("t3-vary-ai-chance-of-next-vertex", "one-step-probabilities", "diagram", 1, N, "3.15", "graph-transition-matrix", "Find the chance of a move in a random walk", ({ rng }) => {
    const s = net(rng, 7), [x, y] = until(() => { const [a, b] = rng.pick(s.e), p = rng.bool() ? [a, b] : [b, a]; return s.d[p[0]] > 1 && p; }), z = until(() => { const z = rng.int(0, s.n - 1); return z !== x && s.d[z] > 1 && [z]; })[0], who = rng.pick(["A robot cleaner", "A visitor in a museum", "A mouse in a maze", "A security guard"]);
    return { params: { e: s.e, x, y, z }, graph: fig(s.L, s.e), stem: `${who} moves between the rooms ${names(s.n)}. The edges of the graph show the doors. At each step a door of the present room is chosen at random, and each door is equally likely.`, parts: [
      P(`The room now is ${vx(x)}. Find the probability that the next room is ${vx(y)}.`, 1, ans.frac(1, s.d[x]), `The degree of ${vx(x)} is $${s.d[x]}$, so each door has probability $${frac(1, s.d[x])}$.`),
      P(`The room now is ${vx(z)}. Find the probability that the next room is not ${vx(s.e.find((e) => e.includes(z)).find((v) => v !== z))}.`, 1, ans.frac(s.d[z] - 1, s.d[z]), `The degree of ${vx(z)} is $${s.d[z]}$: $1 - ${frac(1, s.d[z])} = ${frac(s.d[z] - 1, s.d[z])}$`),
    ] };
  });
  add("t3-vary-ai-graph-from-matrix", "edges-and-degree-from-a-matrix", "equation", 1, N, "3.15", "read-adjacency-matrix", "Read facts about a graph from its adjacency matrix", ({ rng }) => {
    const n = 5, e = until(() => { const e = pairs(n).filter(() => rng.int(1, 10) < 6); return comps(n, e) === 1 && e.length > 4 && e; }), m = adj(n, e), x = rng.int(0, n - 1);
    return { params: { m, x }, stem: `An undirected graph has the vertices ${names(n)}. Its adjacency matrix, with the vertices in this order, is $${mat(m)}$.`, parts: [
      P("Find the number of edges.", 1, ans.int(e.length, { misconceptions: [{ value: 2 * e.length, text: "Each edge gives two entries in the matrix, so divide the sum of the entries by two." }] }), `The sum of the entries is $${2 * e.length}$. Each edge is counted twice, so there are $${e.length}$ edges.`),
      P(`Find the number of vertices that are not joined directly to ${vx(x)}. Do not count ${vx(x)}.`, 1, ans.int(n - 1 - sum(m[x])), `The row for ${vx(x)} has the sum $${sum(m[x])}$, so $${n - 1} - ${sum(m[x])} = ${n - 1 - sum(m[x])}$.`),
    ] };
  });
  add("t3-vary-ai-back-in-two-moves", "return-and-arrival-in-two-moves", "diagram", 2, N, "3.15", "random-walk-probability graph-transition-matrix", "Find probabilities after two moves of a random walk", ({ rng }) => {
    const f = (s, x, y) => { let p = 0; const nb = (v) => s.e.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])); const mids = nb(x).filter((m) => nb(m).includes(y)); return { mids, den: mids.map((m) => s.d[x] * s.d[m]), p }; };
    const { s, x, y, r } = until(() => { const s = net(rng, 7), x = rng.int(0, s.n - 1), y = rng.int(0, s.n - 1), r = f(s, x, y); return x !== y && s.d[x] === 2 && r.mids.length && { s, x, y, r }; }), q = f(s, x, x), add0 = (dn) => { const l = dn.reduce((a, b) => (a * b) / fmt.gcd(a, b), 1), t = sum(dn.map((d) => l / d)); return [t, l]; }, A = add0(r.den), B = add0(q.den), who = rng.pick(["A game piece", "A delivery robot", "A bee", "A tourist"]);
    return { params: { e: s.e, n: s.n, x, y }, graph: fig(s.L, s.e), stem: `${who} starts at vertex ${vx(x)} of the graph. At each move it goes along one of the edges at its vertex, chosen at random with equal probabilities.`, parts: [
      P(`Find the probability that it is at ${vx(y)} after two moves.`, 2, ans.frac(...A), `The first move must go to ${list(r.mids.map(vx)).replace(" and ", " or ")}.`, `$${r.mids.map((m) => `${frac(1, s.d[x])} \\times ${frac(1, s.d[m])}`).join(" + ").replace(/\\dfrac\{1\}\{1\}/g, "1")} = ${frac(...A)}$`),
      P(`Find the probability that it is back at ${vx(x)} after two moves.`, 2, ans.frac(...B), `From each neighbour ${list(q.mids.map(vx)).replace(" and ", " or ")}, it must choose the edge back to ${vx(x)}.`, `$${q.mids.map((m) => `${frac(1, s.d[x])} \\times ${frac(1, s.d[m])}`).join(" + ")} = ${frac(...B)}$`),
    ] };
  });
  add("t3-vary-ai-graph-from-square", "facts-from-the-square-of-a-matrix", "equation", 3, N, "3.15", "count-walks read-adjacency-matrix", "Use the square of an adjacency matrix to describe a graph", ({ rng }) => {
    const { n, e, x, y, S } = until(() => { const n = 5, e = pairs(n).filter(() => rng.int(1, 10) < 6), S = pw(adj(n, e), 2), x = rng.int(0, n - 1), y = rng.int(0, n - 1); return comps(n, e) === 1 && e.length < 10 && x < y && S[x][y] > 0 && { n, e, x, y, S }; }), d = degs(n, e), tr = sum(d), T0 = sum(S.flat());
    return { params: { S, x, y }, stem: `A simple undirected graph has the vertices ${names(n)}. Its adjacency matrix is $${V("M")}$, with the vertices in this order. It is given that $${V("M")}^{2} = ${mat(S)}$.`, parts: [
      P(`Write down the degree of ${vx(x)}.`, 1, ans.int(d[x]), `A walk of length $2$ from a vertex back to itself uses one edge twice. So the entry on the diagonal is the degree: $${d[x]}$`),
      P("Find the number of edges of the graph.", 2, ans.int(tr / 2), `The sum of the degrees is $${S.map((r, i) => r[i]).join(" + ")} = ${tr}$.`, `$${tr} \\div 2 = ${tr / 2}$`),
      P(`Find the number of vertices that are joined directly to both ${vx(x)} and ${vx(y)}.`, 1, ans.int(S[x][y]), `Each such vertex gives one walk of length $2$ from ${vx(x)} to ${vx(y)}: $${S[x][y]}$`),
      P("Find the number of walks of length $2$ that start and end at different vertices. Count each direction as a separate walk.", 2, ans.int(T0 - tr), `The sum of all the entries is $${T0}$. The diagonal entries count walks that return.`, `$${T0} - ${tr} = ${T0 - tr}$`),
    ] };
  });
  add("t3-vary-ai-within-two-steps", "one-way-routes-of-at-most-two-steps", "equation", 3, N, "3.15", "walks-up-to-k reachability count-walks", "Find routes with at most two steps in a one-way network", ({ rng }) => {
    const { m, S, x, y, z } = until(() => { const n = 4, m = seq(n).map((i) => seq(n).map((j) => (i !== j && rng.int(1, 10) < 6 ? 1 : 0))), S = mm(m, m), [x, y] = rng.sample(seq(n), 2), z = seq(n).filter((j) => j !== x && !m[x][j] && !S[x][j]).length, k = sum(m.flat()); return k > 4 && k < 9 && S[x][y] && (m[x][y] || S[x][y] > 1) && m.every((r) => sum(r)) && { m, S, x, y, z }; }), c = until(() => { const c = rng.int(0, 3); return [c]; })[0], ends = sum(seq(4).map((i) => m[i][c] + S[i][c]));
    return { params: { m, x, y, c }, stem: `A network of one-way streets joins the places ${names(4)}. The adjacency matrix, with rows for the start and columns for the end, is $${V("M")} = ${mat(m)}$.`, parts: [
      P(`Find the number of walks of length $2$ from ${vx(x)} to ${vx(y)}.`, 2, ans.int(S[x][y]), `Multiply the row for ${vx(x)} by the column for ${vx(y)}:`, `$${m[x].map((v, k) => `${v} \\times ${m[k][y]}`).join(" + ")} = ${S[x][y]}$`),
      P(`Find the number of walks of length at most $2$ from ${vx(x)} to ${vx(y)}, with at least one step.`, 1, ans.int(S[x][y] + m[x][y]), `Add the entries of $${V("M")}$ and $${V("M")}^{2}$: $${m[x][y]} + ${S[x][y]} = ${m[x][y] + S[x][y]}$`),
      P(`Find the number of walks with one or two steps that end at ${vx(c)}, from any start.`, 3, ans.int(ends), `The column for ${vx(c)} in $${V("M")}$ is $${m.map((r) => r[c]).join(",\\, ")}$. The same column in $${V("M")}^{2}$ is $${S.map((r) => r[c]).join(",\\, ")}$.`, `The sum of all these entries is $${ends}$.`),
    ] };
  });
  add("t3-vary-ai-popular-page", "long-term-share-on-a-directed-graph", "diagram", 4, C, "3.15", "graph-transition-matrix random-walk-probability", "Rank web pages with a random walk on a directed graph", ({ rng }) => {
    const { m, x, y, k, p, st, best } = until(() => {
      const m = seq(4).map((i) => seq(4).map((j) => (i !== j && rng.int(1, 10) < 7 ? 1 : 0))); if (m.some((r) => !sum(r)) || sum(m.flat()) > 9 || seq(4).some((j) => !sum(m.map((r) => r[j])))) return 0;
      const R = m.map((r) => r.map((v) => v / sum(r))), F = pw(R, 60), k = rng.int(3, 5), P0 = pw(R, k), [x, y] = rng.sample(seq(4), 2), st = F[0], so = [...st].sort((a, b) => b - a), best = st.indexOf(so[0]);
      return F.every((r) => r.every((v, j) => Math.abs(v - st[j]) < 1e-6)) && st.every((v) => v > 0.02) && so[0] - so[1] > 0.02 && P0[x][y] > 0.02 && !edge(P0[x][y]) && st.every((v) => !edge(100 * v)) && { m, x, y, k, p: P0[x][y], st, best };
    });
    const e = seq(4).flatMap((i) => seq(4).filter((j) => m[i][j]).map((j) => [i, j])), T0 = seq(4).map((i) => seq(4).map((j) => (m[j][i] ? frac(1, sum(m[j])).replace("\\dfrac", "\\frac") : "0")));
    return { params: { m, x, y, k }, stem: `Four web pages are ${names(4)}. The links are ${list(e.map(([a, b]) => `$\\mathrm{${VN[a]}}$ to $\\mathrm{${VN[b]}}$`))}. A person at a page chooses one of its links at random, with equal probabilities, and goes to that page.`, parts: [
      P(`The person starts at ${vx(x)}. Find the probability that the person is at ${vx(y)} after $${k}$ links.`, 3, ans.sf(p), `With columns for the start, the transition matrix is $${V("T")} = ${mat(T0)}$.`, `With technology, find $${V("T")}^{${k}}$. The entry in the column for ${vx(x)} and the row for ${vx(y)} is $${sf(p)}$.`),
      P("Which page does the person visit most often in the long term?", 2, ans.choice(rng, O(best, vx(best)), seq(4).filter((i) => i !== best).map((i) => O(i, vx(i), "Use a high power of the transition matrix. The number of links to a page is not enough."))), `Every column of a high power of $${V("T")}$ is close to $${col(...st.map((v) => sf(v)))}$.`, `The greatest entry is for ${vx(best)}.`),
      P("Find the percentage of the time that the person is at this page in the long term.", 1, ans.sf(100 * st[best]), `$${sf(100 * st[best])}\\%$`),
    ] };
  });
  add("t3-vary-ai-first-length-with-many-walks", "length-that-gives-enough-walks", "diagram", 4, C, "3.15", "count-walks walks-up-to-k write-adjacency-matrix", "Find the first walk length that gives enough walks", ({ rng }) => {
    const { s, x, y, k, a, q, g, up } = until(() => { const s = net(rng, 8), A = adj(s.n, s.e), P0 = [null, A]; for (let i = 2; i <= 12; i++) P0[i] = mm(P0[i - 1], A); const [x, y] = rng.sample(seq(s.n), 2), k = rng.int(4, 6), w = (i) => P0[i][x][y], a = w(k), g = 50 * rng.int(4, 30); let q = 1; while (q < 12 && w(q) <= g) q++; const up = sum([1, 2, 3, 4].map(w)); return a > 4 && q > k && q < 11 && up > 2 && w(q + 1) > g && { s, x, y, k, a, q, g, up }; });
    return { params: { e: s.e, n: s.n, x, y, k, g }, graph: fig(s.L, s.e), stem: `The graph shows the bridges between the islands ${names(s.n)}. A walk can use the same bridge more than once. The length of a walk is the number of bridges crossed.`, parts: [
      P(`Find the number of walks of length $${k}$ from ${vx(x)} to ${vx(y)}.`, 2, ans.int(a), `The adjacency matrix is $${V("M")} = ${mat(adj(s.n, s.e))}$.`, `With technology, the entry of $${V("M")}^{${k}}$ is $${num(a)}$.`),
      P(`Find the number of walks of length at most $4$ from ${vx(x)} to ${vx(y)}.`, 2, ans.int(up), `Add the entries of $${V("M")}$, $${V("M")}^{2}$, $${V("M")}^{3}$ and $${V("M")}^{4}$: $${num(up)}$`),
      P(`Find the smallest length for which there are more than $${num(g)}$ walks from ${vx(x)} to ${vx(y)}.`, 2, ans.int(q), "Find the same entry for higher powers until it is large enough.", `The smallest power is $${q}$.`),
    ] };
  }, { niceOk: true });

  // ======== 3.16 algorithms and routes ========
  add("t3-vary-ai-next-kruskal-edge", "next-edge-of-the-algorithm", "table", 1, N, "3.16", "kruskal", "Choose the next edge in Kruskal's algorithm", ({ rng }) => {
    const { W, T3, k, nx, skip } = until(() => { const W = table(rng, 5), all = triples(W).sort((a, b) => a[2] - b[2]), T3 = kruskal(5, all), k = rng.int(2, 3), nx = T3[k], skip = all.filter((e) => e[2] < nx[2] && !T3.some((f) => en(...f) === en(...e))); return skip.length && { W, T3, k, nx, skip }; }), all = triples(W).sort((a, b) => a[2] - b[2]), later = all.filter((e) => e[2] > nx[2]).slice(0, 2);
    return { params: { W, k }, stem: `The table shows the distances in kilometres between five villages. Kruskal's algorithm is used to find a minimum spanning tree. The first $${k}$ edges are ${list(T3.slice(0, k).map(ed))}.`, table: tab(W), parts: [P("Which edge is chosen next?", 1, ans.choice(rng, O(nx.slice(0, 2), ed(nx)), [...skip.slice(-1).map((e) => O(e.slice(0, 2), ed(e), "This edge is shorter, but it makes a cycle with the edges that are already chosen.")), ...later.map((e) => O(e.slice(0, 2), ed(e), "There is a shorter edge that does not make a cycle."))]), "Choose the shortest edge that does not make a cycle.", `${skip.length === 1 ? "The edge" : "The edges"} ${list(skip.map(ed))} would make a cycle, so choose ${ed(nx)}, with length $${nx[2]}$.`)] };
  });
  add("t3-vary-ai-nearest-next-stop", "next-vertex-from-a-table", "table", 1, N, "3.16", "tsp-upper-bound", "Choose the next place with the nearest-neighbour algorithm", ({ rng }) => {
    const { W, r, k, w } = until(() => { const W = table(rng, 5), r = nearest(W, rng.int(0, 4)), k = rng.int(2, 3), u = r[k - 1], w = seq(5).filter((i) => i !== u).sort((a, b) => W[u][a] - W[u][b]); return w[0] !== r[k] && { W, r, k, w }; }), u = r[k - 1], nx = r[k], prev = r.slice(0, k - 1);
    return { params: { W, r: r.slice(0, k) }, stem: `The table shows the times in minutes between five shops. A driver uses the nearest-neighbour algorithm and starts at ${vx(r[0])}. The driver has now visited ${list(r.slice(0, k).map(vx))}, in this order.`, table: tab(W), parts: [
      P("Which shop does the driver visit next?", 1, ans.choice(rng, O(nx, vx(nx)), w.filter((i) => i !== nx).map((i) => O(i, vx(i), prev.includes(i) ? "The driver has already visited this shop." : "There is a nearer shop that the driver has not visited."))), `Look at the row for ${vx(u)}. Leave out ${list(prev.map(vx))}. The least remaining time is $${W[u][nx]}$, to ${vx(nx)}.`),
      P("Find the total time in minutes from the start to this next shop.", 1, ans.int(sum(legs(W, r.slice(0, k + 1)))), `$${legs(W, r.slice(0, k + 1)).join(" + ")} = ${sum(legs(W, r.slice(0, k + 1)))}$`),
    ] };
  });
  // all Hamiltonian cycles from vertex 0
  const cycles = (n, e) => { const A = adj(n, e), out = [], go = (r) => { const u = r[r.length - 1]; if (r.length === n) { if (A[u][r[0]]) out.push([...r, r[0]]); return; } seq(n).forEach((v) => { if (A[u][v] && !r.includes(v)) go([...r, v]); }); }; go([0]); return out; };
  add("t3-vary-ai-name-the-route", "type-of-a-given-route", "diagram", 1, N, "3.16", "hamiltonian eulerian", "What type of route is this?", ({ rng }) => {
    const { s, r, k } = until(() => { const s = net(rng, 8), H = cycles(s.n, s.e); if (!H.length || s.e.length === s.n) return 0; const h = rng.pick(H), k = rng.pick(["hc", "hp", "part"]), rot = rng.int(0, s.n - 1), c = seq(s.n).map((i) => h[(i + rot) % s.n]); return { s, k, r: k === "hc" ? [...c, c[0]] : k === "hp" ? c : null, c }; });
    const g = r ? { s, r, k } : until(() => { const s2 = net(rng, 8), A = adj(s2.n, s2.e), a = rng.sample(seq(s2.n), 3), q = rng.int(0, 1) ? [a[0], a[1], a[2], a[0]] : [...rng.sample(seq(s2.n), 4)]; q[q.length] = q[0]; const t = q.filter((v, i) => i === 0 || v !== q[i - 1]); return new Set(t.slice(0, -1)).size === t.length - 1 && t.length > 3 && t.length - 1 < s2.n && t.slice(1).every((v, i) => A[t[i]][v]) && { s: s2, r: t, k: "cy" }; });
    const o = { hc: O("hc", "A Hamiltonian cycle", "This route must visit every vertex once and return to the start."), hp: O("hp", "A Hamiltonian path that is not a cycle", "This route must visit every vertex once, but it must not return to the start."), cy: O("cy", "A cycle that is not Hamiltonian", "This route must return to the start, but it must miss one or more vertices."), eu: O("eu", "An Eulerian circuit", "This route must use every edge of the graph exactly once.") };
    return { params: { e: g.s.e, n: g.s.n, r: g.r }, graph: fig(g.s.L, g.s.e), stem: `The graph shows the paths between places in a park. A person walks along the route ${route(g.r)}.`, parts: [P("Which description of this route is correct?", 1, pickOne(rng, o, g.k), { hc: "The route visits every vertex once and returns to the start.", hp: "The route visits every vertex once. It does not return to the start.", cy: "The route returns to the start and repeats no other vertex, but it does not visit every vertex." }[g.k], "It does not use every edge, so it is not an Eulerian circuit.")] };
  });
  add("t3-vary-ai-what-bounds-say", "conclusion-from-two-bounds", "words", 1, N, "3.16", "tsp-upper-bound tsp-lower-bound", "What do two bounds tell you about the shortest tour?", ({ rng }) => {
    const L = rng.int(40, 180), g = rng.int(3, 20), U = L + g, s = rng.pick([["A postal worker", "kilometres"], ["A delivery driver", "kilometres"], ["A technician who visits machines", "minutes"], ["A guide who visits all the monuments", "minutes"]]);
    return { params: { L, U }, stem: `${s[0]} wants the shortest tour that visits every place and returns to the start. A lower bound for the length of this tour is $${L}$ ${s[1]}. The nearest-neighbour algorithm gives a tour of $${U}$ ${s[1]}.`, parts: [
      P("Which statement must be true?", 1, ans.choice(rng, O("between", `The shortest tour has a length from $${L}$ to $${U}$ ${s[1]}.`), [O("low", `There is a tour with a length of $${L}$ ${s[1]}.`, "A lower bound does not have to be the length of a real tour."), O("up", `The shortest tour has a length of $${U}$ ${s[1]}.`, "The nearest-neighbour tour is possible, but a shorter tour can exist."), O("mid", `The shortest tour has a length of $${num((L + U) / 2)}$ ${s[1]}.`, "The bounds give an interval. They do not give the middle value.")]), "The shortest tour cannot be shorter than the lower bound. It cannot be longer than a tour that is known."),
      P(`Find the greatest possible saving in ${s[1]} if a better tour is found.`, 1, ans.int(g), `$${U} - ${L} = ${g}$`),
    ] };
  });
  add("t3-vary-ai-lower-bound-by-hand", "lower-bound-from-a-deleted-vertex", "table", 2, N, "3.16", "tsp-lower-bound kruskal", "Find a lower bound by deleting a vertex", ({ rng }) => {
    const W = table(rng, 5), x = rng.int(0, 4), b = lower(W, x), s = rng.pick([["museums", "minutes"], ["farms", "kilometres"], ["schools", "kilometres"], ["power stations", "kilometres"]]);
    return { params: { W, x }, stem: `The table shows the ${s[1] === "minutes" ? "travel times" : "distances"} between five ${s[0]}, in ${s[1]}. An inspector visits all of them and returns to the start.`, table: tab(W), parts: [
      P(`Vertex ${vx(x)} is deleted. Find the total weight of the minimum spanning tree of the other four vertices.`, 2, ans.int(b.t), `The edges are ${list(b.tree.map(ed))}.`, `$${b.tree.map((e) => e[2]).join(" + ")} = ${b.t}$`),
      P("Hence find a lower bound for the length of the tour.", 2, ans.int(b.total), `The two shortest edges at ${vx(x)} have lengths $${b.two[0]}$ and $${b.two[1]}$.`, `$${b.t} + ${b.two[0]} + ${b.two[1]} = ${b.total}$`),
    ] };
  });
  // shortest distances on a weighted graph
  const floyd = (n, e, w) => { const D = seq(n).map((i) => seq(n).map((j) => (i === j ? 0 : Infinity))), via = seq(n).map((i) => seq(n).map((j) => [i, j])); e.forEach(([a, b], k) => { D[a][b] = D[b][a] = w[k]; }); seq(n).forEach((k) => seq(n).forEach((i) => seq(n).forEach((j) => { if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; via[i][j] = [...via[i][k], ...via[k][j].slice(1)]; } }))); return { D, via }; };
  add("t3-vary-ai-one-repeated-path", "route-with-two-odd-vertices", "diagram", 2, N, "3.16", "chinese-postman eulerian", "Find the shortest inspection route with two odd vertices", ({ rng }) => {
    const { s, w, x, y, d, p } = until(() => { const s = net(rng, 8, (z) => z.d.filter((v) => v % 2).length === 2), w = s.e.map(() => rng.int(3, 15)), [x, y] = seq(s.n).filter((i) => s.d[i] % 2), F = floyd(s.n, s.e, w), d = F.D[x][y], p = F.via[x][y]; return { s, w, x, y, d, p }; }), tot = sum(w), it = rng.pick([["roads", "A machine cleans"], ["pipes", "An engineer checks"], ["paths", "A gardener inspects"], ["corridors", "A guard walks along"]]);
    return { params: { e: s.e, n: s.n, w }, graph: fig(s.L, s.e, w), stem: `The graph shows ${it[0]} and their lengths in hundreds of metres. ${it[1]} every one of the ${it[0]} at least once and returns to the start.`, parts: [
      P(`Find the total length of all the ${it[0]}, in hundreds of metres.`, 1, ans.int(tot), `$${w.join(" + ")} = ${tot}$`),
      P("Find the least length that must be repeated, in hundreds of metres.", 2, ans.int(d), `Only ${vx(x)} and ${vx(y)} have odd degree. Repeat the shortest route between them, which is ${route(p)}.`, `Its length is $${d}$.`),
      P("Find the length of the shortest route, in hundreds of metres.", 1, ans.int(tot + d), `$${tot} + ${d} = ${tot + d}$`),
    ] };
  });
  add("t3-vary-ai-nearest-tour-length", "tour-from-nearest-neighbours", "table", 2, N, "3.16", "tsp-upper-bound", "Find an upper bound with the nearest-neighbour algorithm", ({ rng }) => {
    const { W, r } = until(() => { const W = table(rng, 5); return { W, r: nearest(W, rng.int(0, 4)) }; }), l = legs(W, r), s = rng.pick([["cafes", "minutes"], ["houses", "minutes"], ["towns", "kilometres"], ["beaches", "kilometres"]]);
    return { params: { W, s: r[0] }, stem: `The table shows the ${s[1] === "minutes" ? "travel times" : "distances"} between five ${s[0]}, in ${s[1]}. The nearest-neighbour algorithm starts at ${vx(r[0])}.`, table: tab(W), parts: [
      P("Which tour does the algorithm give?", 2, ans.choice(rng, O(r, route(r)), until(() => { const c = [0, 1, 2, 3, 4, 5].map(() => [r[0], ...rng.shuffle(r.slice(1, 5)), r[0]]).filter((q) => String(q) !== String(r)), u = [...new Map(c.map((q) => [String(q), q])).values()]; return u.length > 2 && u.slice(0, 3); }).map((q) => O(q, route(q), "At one step this tour does not go to the nearest place that is left."))), `From each place, go to the nearest place that is not yet visited: ${route(r)}.`),
      P("Find the length of this tour.", 2, ans.int(sum(l)), "Remember the last part, back to the start.", `$${l.join(" + ")} = ${sum(l)}$`),
    ] };
  });
  add("t3-vary-ai-edge-for-a-circuit", "new-edge-for-an-eulerian-circuit", "diagram", 2, N, "3.16", "eulerian", "Add one edge to make an Eulerian circuit possible", ({ rng }) => {
    const { s, x, y } = until(() => { const s = net(rng, 7, (z) => z.d.filter((v) => v % 2).length === 2), [x, y] = seq(s.n).filter((i) => s.d[i] % 2); return !s.e.some((e) => en(...e) === en(x, y)) && { s, x, y }; }), free = pairs(s.n).filter((e) => en(...e) !== en(x, y) && !s.e.some((f) => en(...f) === en(...e))), more = pairs(s.n).filter((e) => en(...e) !== en(x, y) && !free.includes(e)), wr = [...rng.shuffle(free), ...rng.shuffle(more)].slice(0, 3), it = rng.pick(["A robot must draw", "A plough must clear", "A pen must follow", "A cleaner must sweep along"]);
    return { params: { e: s.e, n: s.n }, graph: fig(s.L, s.e), stem: `${it} every edge of the graph exactly once.`, parts: [
      P("Without a new edge, this is possible only when the start and the end are two particular vertices. Find the sum of the degrees of these two vertices.", 1, ans.int(s.d[x] + s.d[y]), `The start and the end must be the vertices of odd degree, ${vx(x)} and ${vx(y)}.`, `$${s.d[x]} + ${s.d[y]} = ${s.d[x] + s.d[y]}$`),
      P("Which new edge makes it possible to start and end at the same vertex?", 2, ans.choice(rng, O([x, y], ed([x, y])), wr.map((e) => O(e, ed(e), "This edge leaves one or more vertices with odd degree."))), "Every vertex must have even degree, so join the two vertices of odd degree."),
      P("Find the number of edges in the route after the new edge is added.", 1, ans.int(s.e.length + 1), `$${s.e.length} + 1 = ${s.e.length + 1}$`),
    ] };
  });
  add("t3-vary-ai-better-lower-bound", "compare-two-lower-bounds", "table", 3, N, "3.16", "tsp-lower-bound tsp-upper-bound", "Compare lower bounds from two deleted vertices", ({ rng }) => {
    const { W, x, y, a, b, U } = until(() => { const W = table(rng, 5), [x, y] = rng.sample(seq(5), 2), a = lower(W, x), b = lower(W, y), U = Math.min(...seq(5).map((i) => sum(legs(W, nearest(W, i))))); return a.total !== b.total && U > Math.max(a.total, b.total) && { W, x, y, a, b, U }; }), best = Math.max(a.total, b.total);
    const work = (v, z) => [`Without ${vx(v)}, the minimum spanning tree is ${list(z.tree.map(ed))}, with weight $${z.t}$.`, `Add the two shortest edges at ${vx(v)}: $${z.t} + ${z.two[0]} + ${z.two[1]} = ${z.total}$`];
    return { params: { W, x, y, U }, stem: `The table shows the distances in kilometres between five ports. A ship visits all the ports and returns to the start. A tour with a length of $${U}$ kilometres is known.`, table: tab(W), parts: [
      P(`Delete vertex ${vx(x)} to find a lower bound for the length of the shortest tour.`, 3, ans.int(a.total), ...work(x, a)),
      P(`Delete vertex ${vx(y)} to find another lower bound.`, 2, ans.int(b.total), ...work(y, b)),
      P("The shortest tour has a length from $m$ to $n$ kilometres. Use all the information to find the smallest possible value of $n - m$.", 1, ans.int(U - best), `The better lower bound is the greater one, $${best}$.`, `$${U} - ${best} = ${U - best}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
