// Independent verifiers for assets/js/engine/generators/vary-d-8.js: graphs are searched exhaustively. Walks are followed one
// by one, trees and tours are found by trying them all, and random walks are followed step by step.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const R = (n) => Array.from({ length: n }, (_, i) => i), add = (a) => a.reduce((s, x) => s + x, 0);
const links = (n, e) => R(n).map((v) => e.filter((z) => z.includes(v)).map((z) => (z[0] === v ? z[1] : z[0])));
const reached = (n, e) => { const L = links(n, e), seen = new Set([0]), go = (v) => L[v].forEach((u) => { if (!seen.has(u)) { seen.add(u); go(u); } }); go(0); return seen.size === n; };
// a tree is connected, and the loss of any edge disconnects it
const isTree = (n, e) => reached(n, e) && e.every((_, i) => !reached(n, e.filter((_, j) => j !== i)));
const allPairs = (n) => R(n).flatMap((i) => R(n).filter((j) => j > i).map((j) => [i, j]));
const subsets = (list, k) => (k === 0 ? [[]] : list.flatMap((x, i) => subsets(list.slice(i + 1), k - 1).map((r) => [x, ...r])));
const perms = (list) => (list.length ? list.flatMap((x, i) => perms([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r])) : [[]]);
// walks followed one by one through the lists of next vertices
const walks = (next, x, y, k) => { let at = { [x]: 1 }; for (let i = 0; i < k; i++) { const q = {}; for (const v in at) next[v].forEach((u) => { q[u] = (q[u] || 0) + at[v]; }); at = q; } return at[y] || 0; };
const chance = (next, x, k) => { let p = R(next.length).map((i) => (i === x ? 1 : 0)); for (let i = 0; i < k; i++) { const q = p.map(() => 0); p.forEach((v, a) => next[a].forEach((u) => { q[u] += v / next[a].length; })); p = q; } return p; };
const nextOf = (m) => m.map((r) => r.flatMap((v, j) => Array(v).fill(j)));
// the lightest spanning tree of some vertices, from every possible choice of edges
const lightest = (W, V0) => { let best = null, w = Infinity; for (const c of subsets(allPairs(V0.length), V0.length - 1)) { if (!reached(V0.length, c)) continue; const t = add(c.map(([a, b]) => W[V0[a]][V0[b]])); if (t < w) { w = t; best = c.map(([a, b]) => [V0[a], V0[b]]); } } return { best, w }; };
const joinBack = (W, x) => { const V0 = R(W.length).filter((i) => i !== x); let two = Infinity; allPairs(V0.length).forEach(([a, b]) => { two = Math.min(two, W[x][V0[a]] + W[x][V0[b]]); }); return lightest(W, V0).w + two; };
const greedy = (W, r0) => { const left = new Set(R(W.length)), r = [...r0]; r.forEach((v) => left.delete(v)); while (left.size) { const u = r[r.length - 1], m = Math.min(...[...left].map((v) => W[u][v])), v = [...left].find((v) => W[u][v] === m); r.push(v); left.delete(v); } return r; };
const len = (W, r) => { let t = 0; for (let i = 1; i < r.length; i++) t += W[r[i - 1]][r[i]]; return t; };
const lists = {}; // every list of degrees that a graph on n vertices can have
const possible = (n) => { if (!lists[n]) { const ps = allPairs(n); lists[n] = new Set(); for (let k = 0; k < 2 ** ps.length; k++) { const d = Array(n).fill(0); ps.forEach(([a, b], i) => { if (k & (1 << i)) { d[a]++; d[b]++; } }); lists[n].add(String(d.sort((x, y) => y - x))); } } return lists[n]; };
// an Eulerian circuit exists when a route that uses each edge once and returns can be found
const circuit = (n, e) => { const used = e.map(() => false), go = (v, k) => (k === e.length ? v === e[0][0] : e.some((z, i) => { if (used[i] || !z.includes(v)) return false; used[i] = true; const ok = go(z[0] === v ? z[1] : z[0], k + 1); used[i] = false; return ok; })); return go(e[0][0], 0); };
const trail = (n, e) => { const ends = []; for (const s of R(n)) { const used = e.map(() => false), go = (v, k) => (k === e.length ? [v] : (() => { for (let i = 0; i < e.length; i++) if (!used[i] && e[i].includes(v)) { used[i] = true; const r = go(e[i][0] === v ? e[i][1] : e[i][0], k + 1); used[i] = false; if (r) return r; } return null; })()); const r = go(s, 0); if (r) ends.push([s, r[0]]); } return ends; };

export default {
  "t3-vary-ai-who-follows-whom/in-and-out-degree-from-a-list/words": (q, T) => { const { e, x, y } = q.params; let i = 0, o = 0; e.forEach(([a, b]) => { if (b === x) i++; if (a === y) o++; }); return { a: i, b: o }; },
  "t3-vary-ai-which-is-a-tree/choose-the-tree/words": (q, T) => ({ a: T.optionWhere(q, "a", (e) => isTree(q.params.n, e)) }),
  "t3-vary-ai-impossible-degrees/which-list-of-degrees-is-impossible/equation": (q, T) => { const { n, good } = q.params, P = possible(n); let left = add(good), m = 0; while (left > 0) { left -= 2; m++; } return { a: T.optionWhere(q, "a", (d) => !P.has(String(d))), b: m }; },
  "t3-vary-ai-two-kinds-of-vertex/number-of-vertices-of-each-degree/words": (q, T) => { const { n, a, b, m } = q.params; return { a: m + m, b: only(T, whole(0, n, (x) => add(R(n).map((i) => (i < x ? a : b))) === 2 * m), "number") }; },
  "t3-vary-ai-size-of-complete-graph/vertices-from-the-number-of-edges/words": (q, T) => { const { full, k } = q.params; let n = 1, e = 0; while (e < full) e += n++; T.require(e === full, "a complete graph"); return { a: n, b: allPairs(n).filter(([i, j]) => i < k === j < k).length }; },
  "t3-vary-ai-ends-of-a-tree/vertices-of-degree-one-in-a-tree/words": (q, T) => {
    // grow the tree: each inner vertex takes the place of one free end and adds its other ends
    const { a, b, k, x } = q.params; let free = k, edges = k; for (let i = 0; i < a; i++) edges += 1; for (let i = 0; i < b; i++) { free += 1; edges += 2; } return { a: edges - free, b: free, c: x };
  },
  "t3-vary-ai-full-network-or-tree/cost-of-a-complete-network/words": (q, T) => { const { n, c, f, B } = q.params, cost = (n) => allPairs(n).length * c + n * f, tree = R(n - 1).reduce((s) => s + c, n * f); let k = 1; while (cost(k + 1) <= B) k++; return { a: cost(n), b: near(T, 100 * (1 - tree / cost(n))), c: k }; },
  "t3-vary-ai-which-is-simple/choose-the-matrix-of-a-simple-graph/equation": (q, T) => ({ a: T.optionWhere(q, "a", (m) => m.every((r, i) => r.every((v, j) => (v === 0 || v === 1) && v === m[j][i] && (i !== j || v === 0)))) }),
  "t3-vary-ai-meaning-of-power/meaning-of-an-entry/words": (q, T) => { // two one-way edges in a row: the square counts exact lengths, from the row to the column
    const n = nextOf([[0, 1, 0], [0, 0, 1], [0, 0, 0]]); T.require(walks(n, 0, 2, 2) === 1 && walks(n, 2, 0, 2) === 0 && walks(n, 0, 1, 2) === 0, "row to column, exact length"); return { a: T.option("walks") }; },
  "t3-vary-ai-chance-of-next-vertex/one-step-probabilities/diagram": (q, T) => { const { e, x, y, z } = q.params, L = links(7, e), first = e.find((d) => d.includes(z)); return { a: near(T, chance(L, x, 1)[y]), b: near(T, 1 - chance(L, z, 1)[first[0] === z ? first[1] : first[0]]) }; },
  "t3-vary-ai-graph-from-matrix/edges-and-degree-from-a-matrix/equation": (q, T) => { const { m, x } = q.params; return { a: allPairs(5).filter(([i, j]) => m[i][j]).length, b: R(5).filter((j) => j !== x && !m[j][x]).length }; },
  "t3-vary-ai-back-in-two-moves/return-and-arrival-in-two-moves/diagram": (q, T) => { const { e, n, x, y } = q.params, p = chance(links(n, e), x, 2); return { a: near(T, p[y]), b: near(T, p[x]) }; },
  "t3-vary-ai-graph-from-square/facts-from-the-square-of-a-matrix/equation": (q, T) => {
    // find every graph whose two-step walks give the matrix; the answers must be the same for all of them
    const { S, x, y } = q.params, ps = allPairs(5), out = new Map();
    for (let k = 0; k < 1024; k++) {
      const L = R(5).map(() => []); ps.forEach(([a, b], i) => { if (k & (1 << i)) { L[a].push(b); L[b].push(a); } });
      if (!R(5).every((i) => L[i].length === S[i][i]) || !ps.every(([i, j]) => L[i].filter((v) => L[j].includes(v)).length === S[i][j])) continue;
      let far = 0; R(5).forEach((i) => L[i].forEach((v) => L[v].forEach((j) => { if (j !== i) far++; })));
      const r = { a: L[x].length, b: ps.filter((_, i) => k & (1 << i)).length, c: L[x].filter((v) => L[y].includes(v)).length, d: far }; out.set(JSON.stringify(r), r);
    }
    return only(T, [...out.values()], "set of answers");
  },
  "t3-vary-ai-within-two-steps/one-way-routes-of-at-most-two-steps/equation": (q, T) => { const { m, x, y, c } = q.params, L = nextOf(m); return { a: walks(L, x, y, 2), b: walks(L, x, y, 1) + walks(L, x, y, 2), c: add(R(4).map((i) => walks(L, i, c, 1) + walks(L, i, c, 2))) }; },
  "t3-vary-ai-popular-page/long-term-share-on-a-directed-graph/diagram": (q, T) => { const { m, x, y, k } = q.params, L = nextOf(m), f = chance(L, 0, 500), g = chance(L, 3, 501), top = Math.max(...f); T.require(f.every((v, i) => eq(v, g[i], 1e-7)), "the same long-term values from any start"); return { a: near(T, chance(L, x, k)[y]), b: T.optionWhere(q, "b", (i) => f[i] === top), c: near(T, 100 * top) }; },
  "t3-vary-ai-first-length-with-many-walks/length-that-gives-enough-walks/diagram": (q, T) => { const { e, n, x, y, k, g } = q.params, L = links(n, e); let i = 1; while (walks(L, x, y, i) <= g) i++; return { a: walks(L, x, y, k), b: add([1, 2, 3, 4].map((j) => walks(L, x, y, j))), c: i }; },
  "t3-vary-ai-next-kruskal-edge/next-edge-of-the-algorithm/table": (q, T) => { const { W, k } = q.params, t = lightest(W, R(5)).best.sort((a, b) => W[a[0]][a[1]] - W[b[0]][b[1]])[k]; return { a: T.optionWhere(q, "a", ([a, b]) => W[a][b] === W[t[0]][t[1]]) }; },
  "t3-vary-ai-nearest-next-stop/next-vertex-from-a-table/table": (q, T) => { const { W, r } = q.params, full = greedy(W, [r[0]]).slice(0, r.length + 1); T.require(String(full.slice(0, r.length)) === String(r), "the given start of the route"); return { a: T.option(full[r.length]), b: len(W, full) }; },
  "t3-vary-ai-name-the-route/type-of-a-given-route/diagram": (q, T) => {
    const { e, n, r } = q.params, L = links(n, e), back = r[0] === r[r.length - 1], inner = back ? r.slice(1) : r, all = new Set(r).size === n; T.require(r.slice(1).every((v, i) => L[r[i]].includes(v)) && new Set(inner).size === inner.length, "a real route with no repeated place"); T.require(r.length - 1 < e.length, "not every edge is used");
    return { a: T.option(back ? (all ? "hc" : "cy") : all ? "hp" : "none") };
  },
  "t3-vary-ai-what-bounds-say/conclusion-from-two-bounds/words": (q, T) => { const { L, U } = q.params; T.require(L < U, "bounds in order"); let g = 0; for (let x = L; x < U; x++) g++; return { a: T.option("between"), b: g }; },
  "t3-vary-ai-lower-bound-by-hand/lower-bound-from-a-deleted-vertex/table": (q, T) => {
    const { W, x } = q.params, b = joinBack(W, x), best = Math.min(...perms([1, 2, 3, 4]).map((p) => len(W, [0, ...p, 0]))); T.require(b <= best, "a true lower bound"); return { a: lightest(W, R(5).filter((i) => i !== x)).w, b };
  },
  "t3-vary-ai-one-repeated-path/route-with-two-odd-vertices/diagram": (q, T) => {
    // try every set of repeated edges that makes all the degrees even
    const { e, n, w } = q.params; let best = Infinity; for (let k = 0; k < 2 ** e.length; k++) { const d = Array(n).fill(0); let t = 0; e.forEach(([a, b], i) => { const m = k & (1 << i) ? 2 : 1; d[a] += m; d[b] += m; if (m === 2) t += w[i]; }); if (d.every((v) => v % 2 === 0)) best = Math.min(best, t); }
    return { a: add(w), b: best, c: add(w) + best };
  },
  "t3-vary-ai-nearest-tour-length/tour-from-nearest-neighbours/table": (q, T) => { const { W, s } = q.params, r = [...greedy(W, [s]), s]; return { a: T.option(r), b: len(W, r) }; },
  "t3-vary-ai-edge-for-a-circuit/new-edge-for-an-eulerian-circuit/diagram": (q, T) => { const { e, n } = q.params, ends = trail(n, e); T.require(ends.length === 2, "two possible starts"); const L = links(n, e); return { a: L[ends[0][0]].length + L[ends[0][1]].length, b: T.optionWhere(q, "b", (z) => circuit(n, [...e, z])), c: e.length + 1 }; },
  "t3-vary-ai-better-lower-bound/compare-two-lower-bounds/table": (q, T) => {
    const { W, x, y, U } = q.params, a = joinBack(W, x), b = joinBack(W, y), tours = perms([1, 2, 3, 4]).map((p) => len(W, [0, ...p, 0])); T.require(tours.includes(U) && Math.min(...tours) >= Math.max(a, b), "a real tour and true lower bounds"); return { a, b, c: Math.min(U - a, U - b) };
  },
};
