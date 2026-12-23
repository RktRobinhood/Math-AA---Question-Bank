/* Practice engine core: seeded random numbers, clean maths formatting, answer kinds, the generator
   registry, make(), mark(), variants() and worksheet(). Pure JavaScript: no DOM, no Math.random(),
   no dates. Runs in the browser from a plain <script> tag and under Node. Everything hangs off one
   global, globalThis.QBEngine. See docs/practice-engine.md. */
(function (root) {
  "use strict";
  const E = (root.QBEngine = root.QBEngine || {});
  E.version = 1;

  // Marks each level may carry, and whether a calculator is allowed. Level 3 is Paper 1 style
  // (no calculator); level 4 is Paper 2 style. Levels 0 to 2 say per generator.
  E.LEVELS = {
    0: { name: "Prior learning", marks: [1, 2] },
    1: { name: "Recall", marks: [1, 2] },
    2: { name: "Procedure", marks: [3, 4] },
    3: { name: "Paper 1 exam level", marks: [5, 7], calculator: false },
    4: { name: "Paper 2 exam level", marks: [5, 7] },
    5: { name: "Challenge", marks: [8, 20] },
  };

  // ---- seeded random ---------------------------------------------------------------------
  function hash(str) {
    // xmur3: string -> 32-bit seed generator
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }
  function rng(seed) {
    const s = hash(String(seed));
    let a = s(), b = s(), c = s(), d = s();
    const next = function () {
      // sfc32
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      let t = (a + b) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      d = (d + 1) | 0;
      t = (t + d) | 0;
      c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
    for (let i = 0; i < 12; i++) next();
    const r = {
      next,
      int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      bool(p) { return next() < (p === undefined ? 0.5 : p); },
      sign() { return next() < 0.5 ? -1 : 1; },
      nonzero(lo, hi) { let v = 0; while (v === 0) v = r.int(lo, hi); return v; },
      shuffle(arr) {
        const a2 = arr.slice();
        for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
        return a2;
      },
      sample(arr, k) { return r.shuffle(arr).slice(0, k); },
    };
    return r;
  }
  E.rng = rng;
  E.hash = function (str) { return hash(String(str))(); };

  // ---- numbers and LaTeX ---------------------------------------------------------------------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isInt = Number.isInteger;
  function assertFinite(x) { if (typeof x !== "number" || !isFinite(x)) throw new Error("not a finite number: " + x); return x; }

  // Rational numbers {n, d}, always reduced with d > 0.
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (n && typeof n === "object") { if (d === 1) return n; return Q(n.n, n.d * d); }
    if (!isInt(n) || !isInt(d) || d === 0) throw new Error(`bad fraction ${n}/${d}`);
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  const toQ = (x) => (typeof x === "number" ? (isInt(x) ? Q(x, 1) : null) : Array.isArray(x) ? Q(x[0], x[1]) : Q(x.n, x.d));
  const rat = {
    Q,
    add: (a, b) => { a = toQ(a); b = toQ(b); return Q(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub: (a, b) => { a = toQ(a); b = toQ(b); return Q(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul: (a, b) => { a = toQ(a); b = toQ(b); return Q(a.n * b.n, a.d * b.d); },
    div: (a, b) => { a = toQ(a); b = toQ(b); return Q(a.n * b.d, a.d * b.n); },
    neg: (a) => { a = toQ(a); return Q(-a.n, a.d); },
    num: (a) => { a = toQ(a); return a.n / a.d; },
    tex: (a) => { a = toQ(a); return frac(a.n, a.d); },
  };

  // A plain number: integers as they are, decimals trimmed, never "-0" or float noise.
  function num(x) {
    if (x && typeof x === "object") return rat.tex(x);
    assertFinite(x);
    if (Math.abs(x) < 1e-12) return "0";
    let s = isInt(x) ? String(x) : String(Number(x.toPrecision(10)));
    if (/e/i.test(s)) s = x.toFixed(12).replace(/0+$/, "").replace(/\.$/, "");
    return group(s);
  }
  // Thin spaces between thousands once a number has five or more digits before the point: 12\,500.
  function group(s) {
    const mt = /^(-?)(\d+)(\.\d+)?$/.exec(s);
    if (!mt || mt[2].length < 5) return s;
    return mt[1] + mt[2].replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") + (mt[3] || "");
  }
  function roundSf(x, n) {
    assertFinite(x);
    if (x === 0) return 0;
    return Number(x.toPrecision(n === undefined ? 3 : n));
  }
  // To n significant figures, keeping trailing zeros (2.50), never exponent notation.
  function sf(x, n) {
    n = n === undefined ? 3 : n;
    assertFinite(x);
    const r = roundSf(x, n);
    if (r === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(r)));
    const dec = n - 1 - e;
    return group(dec > 0 ? r.toFixed(Math.min(dec, 20)) : String(Math.round(r)));
  }
  function dp(x, places) {
    assertFinite(x);
    const s = x.toFixed(places);
    return group(/^-0(\.0+)?$/.test(s) ? s.slice(1) : s);
  }
  // A reduced fraction; the sign goes in front, an integer stays an integer.
  function frac(n, d) {
    const q = Q(n, d === undefined ? 1 : d);
    if (q.d === 1) return String(q.n);
    return `${q.n < 0 ? "-" : ""}\\dfrac{${Math.abs(q.n)}}{${q.d}}`;
  }
  const isNeg = (c) => (typeof c === "number" ? c < 0 : c.n < 0);
  const isZero = (c) => (typeof c === "number" ? Math.abs(c) < 1e-12 : c.n === 0);
  const absTex = (c) => (typeof c === "number" ? num(Math.abs(c)) : frac(Math.abs(c.n), c.d));
  const isUnit = (c) => (typeof c === "number" ? Math.abs(Math.abs(c) - 1) < 1e-12 : Math.abs(c.n) === 1 && c.d === 1);
  const norm = (c) => (Array.isArray(c) ? Q(c[0], c[1]) : c);
  // A sum of terms [[coefficient, body], ...]: zero terms vanish, a coefficient of 1 is not
  // written, signs are folded into the joins. Coefficients are numbers, [n, d] or {n, d}.
  function expr(terms) {
    let out = "";
    for (const [c0, body] of terms) {
      const c = norm(c0);
      if (isZero(c)) continue;
      const mag = body && isUnit(c) ? body : absTex(c) + (body || "");
      if (!out) out = (isNeg(c) ? "-" : "") + mag;
      else out += (isNeg(c) ? " - " : " + ") + mag;
    }
    return out || "0";
  }
  const power = (v, n) => (n === 0 ? "" : n === 1 ? v : `${v}^{${n}}`);
  // poly([a, b, c]) is ax^2 + bx + c (highest power first).
  function poly(coeffs, v) {
    v = v || "x";
    const n = coeffs.length - 1;
    return expr(coeffs.map((c, i) => [c, power(v, n - i)]));
  }
  const lin = (a, b, v) => expr([[a, v || "x"], [b, ""]]);
  // "+ 3" or "- 3", for joining onto something already written. Zero gives "".
  function signed(c) {
    c = norm(c);
    if (isZero(c)) return "";
    return (isNeg(c) ? "- " : "+ ") + absTex(c);
  }
  // A coefficient times a body: coef(1, "x") = "x", coef(-1, "x") = "-x", coef(0, "x") = "0".
  function coef(c, body) { return expr([[c, body]]); }
  // Brackets round a negative value, for substitution lines: 2(-3)^2.
  function paren(c) {
    c = norm(c);
    const s = typeof c === "number" ? num(c) : rat.tex(c);
    return isNeg(c) ? wrap(s) : s;
  }
  // Brackets that grow round tall content: (3) but \left(\dfrac{1}{2}\right).
  const wrap = (s) => (/frac|\^\{|sqrt/.test(s) ? `\\left(${s}\\right)` : `(${s})`);
  // Brackets always: br(3) = (3), br(-3) = (-3). Use it wherever a value is multiplied by what
  // comes before it, so 2 and 4 give 2(4), never 24.
  function br(c) {
    c = norm(c);
    return wrap(typeof c === "number" ? num(c) : rat.tex(c));
  }
  // (x - 3) or (x + 3): the factor with root r.
  const factor = (r, v) => (isZero(norm(r)) ? v || "x" : wrap(lin(1, typeof r === "number" ? -r : rat.neg(r), v)));
  const point = (x, y) => wrap(`${typeof x === "string" ? x : num(x)},\\, ${typeof y === "string" ? y : num(y)}`);
  // A quantity with its unit, inside maths: unit(12, "cm") = 12\text{ cm}; deg(40) = 40^\circ.
  const unit = (x, u) => `${typeof x === "string" ? x : num(x)}\\text{ ${u}}`;
  const deg = (x) => `${typeof x === "string" ? x : num(x)}^\\circ`;
  const pct = (x) => `${typeof x === "string" ? x : num(x)}\\%`;
  // sqrt(n) simplified: surd(12) = 2\sqrt{3}, surd(9) = 3.
  function sqrtParts(n) {
    if (!isInt(n) || n < 0) throw new Error("surd of " + n);
    let out = 1, inn = n;
    for (let k = 2; k * k <= inn; k++) while (inn % (k * k) === 0) { inn /= k * k; out *= k; }
    return { out, in: inn };
  }
  function surd(n, mult) {
    const p = sqrtParts(n);
    const k = p.out * (mult === undefined ? 1 : mult);
    if (p.in === 1 || k === 0) return num(p.in === 1 ? k : 0);
    return coef(k, `\\sqrt{${p.in}}`);
  }
  // A multiple of pi: piFrac(5, 6) = \dfrac{5\pi}{6}.
  function piFrac(n, d) {
    const q = Q(n, d === undefined ? 1 : d);
    if (q.n === 0) return "0";
    const top = (Math.abs(q.n) === 1 ? "" : Math.abs(q.n)) + "\\pi";
    return (q.n < 0 ? "-" : "") + (q.d === 1 ? top : `\\dfrac{${top}}{${q.d}}`);
  }
  // Thousands separated by thin spaces, for use inside maths: 12\,500.
  const thousands = (x, places) => (places ? dp(x, places) : num(Math.round(x)));
  const list = (items, and) => (items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + ` ${and || "and"} ` + items[items.length - 1]);
  const m = (s) => `$${s}$`;

  E.fmt = { gcd, Q, rat, num, sf, dp, roundSf, frac, expr, poly, lin, signed, coef, paren, br, factor, point, sqrtParts, surd, piFrac, thousands, list, m, power, wrap, unit, deg, pct, group };

  // ---- answers ---------------------------------------------------------------------
  const letters = "ABCDEFGH";
  function normOption(o) { return typeof o === "string" ? { text: o } : o; }
  function buildOptions(r, correct, wrongs, n) {
    correct = normOption(correct);
    const seen = new Set([correct.text]);
    const pool = [];
    for (const w0 of wrongs) {
      const w = normOption(w0);
      if (w == null || w.text == null || seen.has(w.text)) continue;
      seen.add(w.text);
      pool.push(w);
      if (pool.length === (n || 4) - 1) break;
    }
    if (pool.length < 2) throw new Error("a choice needs at least two distinct wrong options");
    const all = r.shuffle([Object.assign({ right: true }, correct)].concat(pool));
    return all;
  }
  E.ans = {
    // An exact integer.
    int(v, extra) {
      if (!isInt(v)) throw new Error("ans.int needs an integer, got " + v);
      return Object.assign({ kind: "number", value: v === 0 ? 0 : v, tolerance: 0, display: m(num(v)) }, extra);
    },
    // An exact fraction n/d. A decimal correct to 3 s.f. is accepted too.
    frac(n, d, extra) {
      const q = Q(n, d);
      if (q.d === 1) return E.ans.int(q.n, extra);
      return Object.assign({ kind: "number", value: q.n / q.d, sigfigs: 3, exact: true, display: m(frac(q.n, q.d)) }, extra);
    },
    // An exact terminating decimal such as 0.35 or 2.5.
    dec(v, extra) {
      assertFinite(v);
      if (isInt(v)) return E.ans.int(v, extra);
      const s = String(Number(v.toPrecision(10)));
      const places = (s.split(".")[1] || "").length;
      return Object.assign({ kind: "number", value: Number(s), tolerance: 0.5 * Math.pow(10, -places - 2), exact: true, display: m(num(v)) }, extra);
    },
    // An exact value with its own LaTeX (surds, logs, multiples of pi). Decimals to 3 s.f. accepted.
    exact(v, tex, extra) {
      return Object.assign({ kind: "number", value: assertFinite(v), sigfigs: 3, exact: true, display: m(tex) }, extra);
    },
    // A calculator answer, shown and marked to n significant figures (3 unless told otherwise).
    sf(v, n, extra) {
      n = n || 3;
      return Object.assign({ kind: "number", value: assertFinite(v), sigfigs: n, display: m(sf(v, n)) }, extra);
    },
    // A value rounded to a number of decimal places (money, "nearest whole number").
    dp(v, places, extra) {
      const r = Number(assertFinite(v).toFixed(places));
      return Object.assign({ kind: "number", value: r, tolerance: 0.5 * Math.pow(10, -places) * 1.0000001, display: m(dp(r, places)) }, extra);
    },
    // Multiple choice. correct and wrongs are strings or {text, value, why}; the first n - 1
    // distinct wrong options are kept and everything is shuffled with the question's own rng.
    choice(r, correct, wrongs, n, extra) {
      const all = buildOptions(r, correct, wrongs, n);
      return Object.assign({
        kind: "choice", options: all.map((o) => o.text), correct: all.findIndex((o) => o.right),
        values: all.map((o) => (o.value === undefined ? null : o.value)),
        misconceptions: all.map((o) => o.why || null),
      }, extra);
    },
    // Multiple choice without an rng to hand: make() shuffles the options for each question.
    // correct and wrongs are {text, value, why} or strings.
    pick(correct, wrongs) {
      const all = [correct].concat(wrongs).map((o) => (typeof o === "string" ? { text: o } : o))
        .filter((o, i, list) => list.findIndex((x) => x.text === o.text) === i); // some draws make two options the same
      return { kind: "choice", options: all.map((o) => o.text), correct: 0, values: all.map((o) => (o.value === undefined ? null : o.value)), misconceptions: all.map((o) => o.why || null), unshuffled: true };
    },
    // Pick the graph. correct and wrongs are {graph, why?, value?}; options[] holds graph descriptions.
    graph(r, correct, wrongs, n, extra) {
      const tag = (o, i) => ({ text: "g" + i, graph: o.graph || o, why: o.why, value: o.value });
      const all = buildOptions(r, tag(correct, 0), wrongs.map((w, i) => tag(w, i + 1)), n);
      return Object.assign({
        kind: "graph", options: all.map((o) => o.graph), correct: all.findIndex((o) => o.right),
        values: all.map((o) => (o.value === undefined ? null : o.value)),
        misconceptions: all.map((o) => o.why || null),
      }, extra);
    },
    // An algebraic expression in the named letters, given as LaTeX. Any equivalent form is right.
    // extra: constant (the answer must end with a constant of integration, written C in the LaTeX),
    // equation (the answer is an equation; any nonzero multiple of it is right), and
    // ranges ({x: [1, 5]}), the values of each letter at which the two forms are compared, and
    // rel, the relative error forgiven (for a calculator answer whose coefficients may be rounded).
    expr(tex, vars, extra) {
      const a = Object.assign({ kind: "expression", display: m(tex), vars: vars }, extra);
      a.source = E.algebra.fromTex(a.equation ? tex : tex.slice(tex.indexOf("=") + 1));
      E.algebra.model(a); // throws when the LaTeX cannot be read
      return a;
    },
    // Self-marked against a model answer.
    self(display, extra) { return Object.assign({ kind: "self", display: display }, extra); },
  };

  // ---- typed algebra ------------------------------------------------------------------
  // Reads what a student types ("x^3(4 - 3x)e^(-3x)"), shows it back as LaTeX and compares two
  // expressions by their values at fixed points, so any equivalent form is accepted.
  E.algebra = (function () {
    const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x),
      arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, exp: Math.exp };
    const ALIAS = { cosec: "csc", asin: "arcsin", acos: "arccos", atan: "arctan" };
    const NAMES = Object.keys(FN).concat(Object.keys(ALIAS)).sort((a, b) => b.length - a.length);
    const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
    const problem = (why) => { const e = new Error(why); e.why = why; throw e; };
    function tokens(text, vars) {
      const s = text.replace(/[−–]/g, "-").replace(/[×·⋅]/g, "*").replace(/÷/g, "/").replace(/√/g, " sqrt ").replace(/π/g, " pi ").replace(/θ/g, " theta ")
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (r) => "^(" + [...r].map((c) => SUP[c]).join("") + ")").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\*\*/g, "^");
      const out = [];
      for (let i = 0; i < s.length;) {
        const rest = s.slice(i), sp = /^\s+/.exec(rest);
        if (sp) { i += sp[0].length; continue; }
        const n = /^(\d+\.?\d*|\.\d+)/.exec(rest);
        if (n) { out.push({ t: "num", v: Number(n[0]), raw: n[0] }); i += n[0].length; continue; }
        if ("+-*/^()".includes(s[i])) { out.push({ t: s[i] }); i++; continue; }
        const long = vars.find((v) => v.length > 1 && rest.startsWith(v)), name = NAMES.find((f) => rest.toLowerCase().startsWith(f));
        if (long) { out.push({ t: "var", v: long }); i += long.length; continue; }
        if (name) { out.push({ t: "fn", v: ALIAS[name] || name }); i += name.length; continue; }
        if (/^pi/i.test(rest)) { out.push({ t: "pi" }); i += 2; continue; }
        const c = s[i], v = vars.includes(c) ? c : vars.find((x) => x.toLowerCase() === c.toLowerCase());
        if (v) { out.push({ t: "var", v }); i++; continue; }
        if (c === "e") { out.push({ t: "e" }); i++; continue; }
        problem(/[a-z]/i.test(c) ? `The letter ${c} is not used in this answer.` : `The symbol ${c} cannot be read here.`);
      }
      return out;
    }
    const STARTS = ["num", "var", "fn", "pi", "e", "("];
    function parse(text, vars) {
      if (typeof text !== "string" || !text.trim()) problem("Type an expression.");
      if (text.length > 200) problem("That is too long to read.");
      const k = tokens(text, vars);
      let i = 0;
      const at = (t) => k[i] && k[i].t === t;
      function sum() {
        let a = product();
        while (at("+") || at("-")) { const op = k[i++].t; a = { op, a, b: product() }; }
        return a;
      }
      function product() {
        let a = signed();
        for (;;) {
          if (at("*") || at("/")) { const op = k[i++].t; a = { op, a, b: signed() }; }
          else if (k[i] && STARTS.includes(k[i].t)) a = { op: "*", a, b: power() };
          else return a;
        }
      }
      function signed() {
        if (at("-")) { i++; return { op: "neg", a: signed() }; }
        if (at("+")) { i++; return signed(); }
        return power();
      }
      function exponent(base) {
        const start = i;
        if (at("-") || at("+")) i++;
        const body = atom(), minus = k[start].t === "-";
        // e^2x and e^-3t could mean two things: ask for brackets.
        if (base.op === "e" && k[start].t !== "(" && body.op !== "group" && k[i] && ["num", "var", "pi", "("].includes(k[i].t)) problem("Put brackets round the power, for example e^(2x).");
        return minus ? { op: "neg", a: body } : body;
      }
      function power() {
        const a = atom();
        if (!at("^")) return a;
        i++;
        if (!k[i]) problem("A power is missing.");
        return { op: "^", a, b: exponent(a) };
      }
      function atom() {
        const x = k[i++];
        if (!x) problem("The expression stops too early.");
        if (x.t === "num") return { op: "num", v: x.v, raw: x.raw };
        if (x.t === "var") return { op: "var", v: x.v };
        if (x.t === "pi" || x.t === "e") return { op: x.t };
        if (x.t === "(") {
          const a = sum();
          if (!at(")")) problem("A closing bracket is missing.");
          i++;
          return { op: "group", a };
        }
        if (x.t === "fn") {
          let up = null;
          if (at("^")) { i++; up = exponent({}); if (up.op === "neg" || (up.op === "group" && up.a.op === "neg")) problem("Write an inverse function as arcsin, arccos or arctan."); }
          let arg;
          if (at("(")) arg = atom();
          else {
            if (!k[i] || !["num", "var", "pi", "e"].includes(k[i].t)) problem(`Put brackets after ${x.v}, for example ${x.v}(x).`);
            arg = power();
            if (x.v !== "sqrt") while (k[i] && ["num", "var", "pi"].includes(k[i].t)) arg = { op: "*", a: arg, b: power() };
          }
          const f = { op: "fn", f: x.v, a: arg };
          return up ? { op: "^", a: f, b: up } : f;
        }
        problem(x.t === ")" ? "There is a closing bracket too many." : "Two operations are next to each other.");
      }
      const tree = sum();
      if (i < k.length) problem(k[i].t === ")" ? "There is a closing bracket too many." : "That cannot be read as an expression.");
      return tree;
    }
    function value(n, at) {
      switch (n.op) {
        case "num": return n.v;
        case "var": return at[n.v];
        case "pi": return Math.PI;
        case "e": return Math.E;
        case "group": return value(n.a, at);
        case "neg": return -value(n.a, at);
        case "+": return value(n.a, at) + value(n.b, at);
        case "-": return value(n.a, at) - value(n.b, at);
        case "*": return value(n.a, at) * value(n.b, at);
        case "/": return value(n.a, at) / value(n.b, at);
        case "^": return Math.pow(value(n.a, at), value(n.b, at));
        default: return FN[n.f](value(n.a, at));
      }
    }
    const bare = (n) => (n.op === "group" ? bare(n.a) : n);
    const small = (n) => tex(bare(n)).replace(/\\dfrac/g, "\\frac"); // in a power
    function tex(n) {
      switch (n.op) {
        case "num": return n.raw;
        case "var": return n.v.length > 1 ? "\\" + n.v : n.v;
        case "pi": return "\\pi";
        case "e": return "\\mathrm{e}";
        case "group": return `\\left(${tex(n.a)}\\right)`;
        case "neg": return "-" + tex(n.a);
        case "+": case "-": return `${tex(n.a)} ${n.op} ${tex(n.b)}`;
        case "*": return `${tex(n.a)}${/^[\d.-]/.test(tex(n.b)) ? " \\times " : " "}${tex(n.b)}`;
        case "/": return `\\dfrac{${tex(bare(n.a))}}{${tex(bare(n.b))}}`;
        case "^": return `${n.a.op === "fn" && n.a.f !== "sqrt" ? `{${tex(n.a)}}` : tex(n.a)}^{${small(n.b)}}`;
        default: return n.f === "sqrt" ? `\\sqrt{${tex(bare(n.a))}}` : n.f === "exp" ? `\\mathrm{e}^{${small(n.a)}}` : `\\${n.f} ${n.a.op === "group" ? tex(n.a) : `\\left(${tex(n.a)}\\right)`}`;
      }
    }
    // The engine's own answers are LaTeX: turn one into the plain form a student could type.
    function fromTex(t) {
      const arg = (s, i) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}" && --d === 0) return j; } throw new Error("unbalanced braces in " + t); };
      let s = t.replace(/\\(left|right|displaystyle|bigl|bigr)(?![a-z])/g, "").replace(/\\[,;! ]/g, "").replace(/\\(cdot|times)/g, "*").replace(/\\mathrm\{e\}/g, " e ").replace(/\\(operatorname|mathrm)\{([a-z]+)\}/g, " $2 ");
      for (let i; (i = s.search(/\\d?frac\{/)) >= 0;) {
        const a = s.indexOf("{", i), b = arg(s, a), c = b + 1, d = arg(s, c);
        s = `${s.slice(0, i)}((${s.slice(a + 1, b)})/(${s.slice(c + 1, d)}))${s.slice(d + 1)}`;
      }
      for (let i; (i = s.search(/(\^|\\sqrt)\{/)) >= 0;) {
        const a = s.indexOf("{", i), b = arg(s, a);
        s = `${s.slice(0, i)}${s[i] === "^" ? "^" : " sqrt"}(${s.slice(a + 1, b)})${s.slice(b + 1)}`;
      }
      return s.replace(/\\([a-z]+)/g, " $1 ").replace(/\s+/g, " ").trim();
    }
    // "f'(x) = 3x" and "dy/dx = 3x" are read as 3x.
    const NAMED = /^\s*(?:[a-zA-Z]\s*(?:['’′]|\^2)*\s*(?:\(\s*[a-zA-Z]\s*\))?|d\^?2?\s*[a-zA-Z]?\s*\/\s*d\s*[a-zA-Z](?:\^?2)?|[a-zA-Z]['’′]*\([a-z]\)\s*\/\s*[a-zA-Z]\([a-z]\)|1\s*\/\s*[a-zA-Z])\s*=/;
    function read(text, a) {
      const vars = a.constant ? a.vars.concat("C") : a.vars, s = String(text ?? "");
      if (!a.equation) {
        const rest = s.replace(NAMED, "");
        if (rest.includes("=")) problem("Give an expression, without an equals sign.");
        const tree = parse(rest, vars);
        return { tree, tex: tex(tree), f: (at) => value(tree, at) };
      }
      const sides = s.split("=");
      if (sides.length !== 2) problem("Give an equation, with one equals sign.");
      const [l, r] = sides.map((x) => parse(x, vars));
      return { tex: `${tex(l)} = ${tex(r)}`, f: (at) => value(l, at) - value(r, at) };
    }
    function points(a, n) {
      return Array.from({ length: n || 24 }, (_, i) => Object.fromEntries(a.vars.map((v, j) => {
        const [lo, hi] = (a.ranges || {})[v] || [0.4, 3.2];
        return [v, lo + (hi - lo) * (((i + 1) * (0.6180339887 + 0.1324717957 * j)) % 1)];
      })));
    }
    const model = (a) => { const r = read(a.source, a); if (points(a).filter((p) => Number.isFinite(r.f(Object.assign({ C: 0 }, p)))).length < 12) throw new Error("the answer has too few real values to compare: " + a.source); return r; };
    // Returns {correct, why?}. Two forms agree when their values agree wherever the answer has one.
    function compare(a, given) {
      const want = model(a), pts = points(a), rows = [];
      for (const p of pts) {
        const w = want.f(Object.assign({ C: 0 }, p)), g = given.f(Object.assign({ C: 0 }, p));
        if (!Number.isFinite(w)) continue;
        if (!Number.isFinite(g)) return { correct: false };
        rows.push([w, g, p]);
      }
      const rel = a.rel || 1e-7, size = Math.max(1e-6, ...rows.map(([w]) => Math.abs(w))), same = (x, y) => Math.abs(x - y) <= rel * Math.max(Math.abs(x), Math.abs(y), 1e-3 * size);
      if (a.equation) {
        const [w0, g0] = rows.reduce((b, r) => (Math.abs(r[0]) > Math.abs(b[0]) ? r : b)), r = g0 / w0;
        return { correct: Math.abs(r) > 1e-9 && rows.every(([w, g]) => Math.abs(g - r * w) <= 1e-7 * Math.abs(r) * size) };
      }
      if (!a.constant) return { correct: rows.every(([w, g]) => same(w, g)) };
      const shift = rows[0][1] - rows[0][0], right = rows.every(([w, g]) => Math.abs(g - w - shift) <= 1e-7 * Math.max(size, Math.abs(shift)));
      if (!right) return { correct: false };
      const moves = rows.map(([, g, p]) => given.f(Object.assign({}, p, { C: 1 })) - g);
      if (moves.every((d) => Math.abs(d) < 1e-9)) return { correct: false, why: "The integration is right, but the constant of integration is missing." };
      return { correct: moves.every((d) => Math.abs(d - moves[0]) < 1e-7) };
    }
    return {
      fromTex, model, read, compare, points,
      // For the page: {tex} of what has been typed so far, or {why} when it cannot be read.
      preview(text, a) { try { return { tex: read(text, a).tex }; } catch (e) { if (!e.why) throw e; return { why: e.why }; } },
    };
  })();
  // Exact answers with logarithms, e, or sums of roots and pi: the exact form can be typed.
  function acceptsExactForm(a) {
    return a.kind === "number" && Boolean(a.exact) && !acceptsPi(a) && !acceptsSquareRoot(a) && /\\(ln|pi|sqrt|mathrm\{e\})/.test(a.display);
  }
  function parseExactForm(v) {
    if (typeof v !== "string" || !/[a-zπ√]/i.test(v) || /sin|cos|tan|sec|csc|cot|log|=/i.test(v)) return NaN;
    try { return E.algebra.read(v, { vars: [] }).f({}); } catch (e) { if (!e.why) throw e; return NaN; }
  }

  // What a student may type for a number: 3, -2.5, 3/4, "1,5", a leading unicode minus.
  function parseNumber(v) {
    if (typeof v === "number") return v;
    if (typeof v !== "string") return NaN;
    let s = v.trim().replace(/[−–]/g, "-").replace(/\s+/g, "");
    if (/^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
    if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
    // Accept a single base-ten scientific number, not an arithmetic expression.
    const sci = /^([-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:e([-+]?\d+)|[×x*]10\^(?:([-+]?\d+)|\(([-+]?\d+)\)))$/i.exec(s);
    if (sci) {
      const mantissa = sci[1].replace(",", "."), exp = sci[2] ?? sci[3] ?? sci[4];
      const result = Number(mantissa + "e" + exp);
      if (Number.isFinite(result) && (result !== 0 || !/[1-9]/.test(mantissa))) return result;
      return NaN; // Overflow or a nonzero number outside the representable range.
    }
    const f = /^([-+]?(?:\d+\.?\d*|\.\d+))\/([-+]?(?:\d+\.?\d*|\.\d+))$/.exec(s);
    if (f && Number(f[2]) !== 0) return Number(f[1]) / Number(f[2]);
    return NaN;
  }
  // Scope symbolic input to answers displayed as a single signed rational multiple
  // of pi. In particular, do not treat 1/(4 pi), pi+1 or a decimal-only answer as this form.
  function acceptsPi(a) {
    return a.kind === "number" && a.exact &&
      /^\$-?(?:\d*\\pi|\\d?frac\{\d*\\pi\}\{[1-9]\d*\})\$$/.test(a.display);
  }
  function parsePi(v) {
    if (typeof v !== "string" || v.length > 100) return NaN;
    const s = v.trim().replace(/[−–]/g, "-");
    const f = /^([+-]?)\s*(?:(\d+)\s*\*?\s*)?(?:pi|π)(?:\s*\/\s*(\d+))?$/i.exec(s);
    if (!f) return NaN;
    const n = Number(f[2] || 1), d = Number(f[3] || 1);
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) return NaN;
    return (f[1] === "-" ? -1 : 1) * (n / d) * Math.PI;
  }
  // Recognise a single signed square root times a rational coefficient, not arbitrary algebra.
  function acceptsSquareRoot(a) {
    return a.kind === "number" && a.exact &&
      /^\$-?(?:\d*\\sqrt\{[1-9]\d*\}|\\d?frac\{\d*\\sqrt\{[1-9]\d*\}\}\{[1-9]\d*\})\$$/.test(a.display);
  }
  function parseSquareRoot(v) {
    if (typeof v !== "string" || v.length > 100) return NaN;
    const s = v.trim().replace(/[−–]/g, "-");
    const f = /^([+-]?)\s*(?:(\d+)\s*\*?\s*)?(?:(?:sqrt|√)\s*\(\s*(\d+)\s*\)|√\s*(\d+))(?:\s*\/\s*(\d+))?$/i.exec(s);
    if (!f) return NaN;
    const n = Number(f[2] || 1), root = Number(f[3] || f[4]), d = Number(f[5] || 1);
    if (![n, root, d].every(Number.isSafeInteger) || d === 0 || root === 0) return NaN;
    return (f[1] === "-" ? -1 : 1) * (n / d) * Math.sqrt(root);
  }
  // The widest error a number answer forgives.
  function toleranceOf(a) {
    if (a.sigfigs) {
      if (a.value === 0) return 1e-9;
      const e = Math.floor(Math.log10(Math.abs(Number(a.value.toPrecision(a.sigfigs)))));
      return 0.5 * Math.pow(10, e - a.sigfigs + 1) * 1.0000001;
    }
    return (a.tolerance || 0) + 1e-9 * Math.max(1, Math.abs(a.value));
  }
  E.parseNumber = parseNumber;
  E.acceptsPi = acceptsPi;
  E.acceptsSquareRoot = acceptsSquareRoot;
  E.acceptsExactForm = acceptsExactForm;
  E.toleranceOf = toleranceOf;

  E.mark = function (question, partLabel, response) {
    const part = question.parts.find((p) => p.label === partLabel);
    if (!part) throw new Error(`no part "${partLabel}" in ${question.id}`);
    const a = part.answer;
    if (a.kind === "number") {
      const ordinary = parseNumber(response);
      const symbolic = !Number.isNaN(ordinary) ? NaN :
        acceptsPi(a) ? parsePi(response) : acceptsSquareRoot(a) ? parseSquareRoot(response) : acceptsExactForm(a) ? parseExactForm(response) : NaN;
      const r = Number.isNaN(symbolic) ? ordinary : symbolic;
      const out = { correct: false, expected: a.display };
      if (!isFinite(r)) { out.invalid = true; return out; }
      const tol = Number.isNaN(symbolic) ? toleranceOf(a) : (acceptsExactForm(a) ? 1e-10 : 4 * Number.EPSILON) * Math.max(Math.abs(r), Math.abs(a.value));
      out.correct = Math.abs(r - a.value) <= tol;
      if (!out.correct && a.misconceptions) {
        const hit = a.misconceptions.find((mc) => Math.abs(r - mc.value) <= toleranceOf(Object.assign({}, a, { value: mc.value })));
        if (hit) out.misconception = hit.text;
      }
      return out;
    }
    if (a.kind === "expression") {
      const out = { correct: false, expected: a.display };
      let given;
      try { given = E.algebra.read(response, a); } catch (e) { if (!e.why) throw e; out.invalid = true; out.why = e.why; return out; }
      const r = E.algebra.compare(a, given);
      out.correct = r.correct;
      if (r.why) out.misconception = r.why;
      return out;
    }
    if (a.kind === "choice" || a.kind === "graph") {
      let i = typeof response === "number" ? response : a.kind === "choice" ? a.options.indexOf(response) : letters.indexOf(String(response).toUpperCase());
      const out = { correct: i === a.correct, expectedIndex: a.correct, expected: a.kind === "choice" ? a.options[a.correct] : "Graph " + letters[a.correct] };
      if (!(i >= 0 && i < a.options.length)) out.invalid = true;
      else if (!out.correct && a.misconceptions && a.misconceptions[i]) out.misconception = a.misconceptions[i];
      return out;
    }
    // Self-marked: the student says whether their work matches the worked solution.
    return { correct: response === true || response === "correct" || response === 1, expected: a.display, selfMarked: true };
  };

  // ---- registry ---------------------------------------------------------------------
  E.registry = E.registry || [];
  const byId = (E._byId = E._byId || new Map());
  const DEFAULT_COURSE = "aa-sl";
  const REQUIRED = ["type", "unknown", "representation", "format", "levels", "syllabus", "skills", "build"];
  // Registers one generator. See docs/practice-engine.md for the fields.
  E.register = function (def) {
    for (const k of REQUIRED) if (def[k] === undefined) throw new Error(`generator ${def.id || def.type}: missing ${k}`);
    // home: the course whose syllabus codes the generator names ("aa-sl" unless it says otherwise).
    const home = def.home || (def.courses && def.courses[0]) || DEFAULT_COURSE;
    const g = Object.assign({ courses: [home], calculator: false }, def);
    g.home = home;
    g.id = def.id || `${g.type}/${g.unknown}/${g.representation}`;
    if (!g.courses.includes(home)) throw new Error(`generator ${g.id}: courses does not include its home course ${home} (leave courses out)`);
    g.courses = [home].concat(g.courses.filter((c) => c !== home));
    if (byId.has(g.id)) throw new Error(`generator ${g.id} is registered twice`);
    if (!Array.isArray(g.levels) || !g.levels.length || g.levels.some((l) => !E.LEVELS[l])) throw new Error(`generator ${g.id}: bad levels`);
    if (!g.syllabus.length) throw new Error(`generator ${g.id}: needs a syllabus code`);
    g.levels = g.levels.slice().sort();
    byId.set(g.id, g);
    E.registry.push(g);
    courseIndex.clear(); placed.clear();
    return g;
  };
  // Registers several generators that share fields: registerAll({home, syllabus, skills, ...}, [defs]).
  E.registerAll = function (shared, defs) { return defs.map((d) => E.register(Object.assign({}, shared, d))); };
  E.generator = (id) => byId.get(id);
  // Takes a generator out again. For tests that register throwaway generators.
  E.unregister = function (id) {
    const g = byId.get(id);
    if (!g) return false;
    byId.delete(id);
    E.registry.splice(E.registry.indexOf(g), 1);
    courseIndex.clear(); placed.clear();
    return true;
  };

  // ---- courses ---------------------------------------------------------------------
  // A generator is written once, for its home course (its home field, "aa-sl" unless it says
  // otherwise), and names that course's syllabus codes. Every statement also has a permanent id
  // that is the same in every course whose syllabus contains it ("SL1.8" is 1.8 in AA and 1.11 in
  // AI HL). With a catalogue (QB_TYPES) the engine offers a generator in every course that contains
  // all of its statements, under that course's codes: an "aa-hl" generator on an AHL statement is
  // offered in AA HL only, an "ai-sl" generator on an AI SL statement in AI SL and AI HL. Without a
  // catalogue, a generator is offered in the courses it lists (its home), codes as written.
  let catalogue = null;
  const courseMaps = new Map();    // course -> {byCode: code -> statement id, byId: id -> code}
  const placed = new Map();        // generator -> {ids, courses}: worked out once, until the registry or catalogue changes
  const courseIndex = new Map();   // course -> {list: [{g, codes}], byPrimary: code -> [{g, codes}]}
  E.useCatalogue = function (cat) {
    if (cat === catalogue) return E;
    catalogue = cat || null;
    courseMaps.clear();
    courseIndex.clear(); placed.clear();
    for (const c of Object.keys((cat && cat.statements) || {})) {
      const list = cat.statements[c];
      courseMaps.set(c, { byCode: new Map(list.map((s) => [s.code, s.id])), byId: new Map(list.map((s) => [s.id, s.code])) });
    }
    return E;
  };
  function maps() {
    if (!catalogue && root.QB_TYPES && root.QB_TYPES.statements) E.useCatalogue(root.QB_TYPES);
    return courseMaps;
  }
  // The permanent statement ids of a generator, or null when no catalogue names its home course.
  function statementIds(g) {
    maps();
    const known = placed.get(g) || {};
    if (known.ids === undefined) { known.ids = findStatementIds(g); placed.set(g, known); }
    return known.ids;
  }
  function findStatementIds(g) {
    const home = maps().get(g.home);
    if (!home) return null;
    const ids = g.syllabus.map((code) => home.byCode.get(code));
    return ids.every(Boolean) ? ids : null;
  }
  // The generator's syllabus codes as the course numbers them, or null when it is not offered there.
  function codesIn(g, course) {
    if ((g.notFor || []).includes(course)) return null;
    const to = maps().get(course), ids = statementIds(g);
    if (!to || !ids) return g.courses.includes(course) ? g.syllabus : null;
    const codes = ids.map((id) => to.byId.get(id));
    return codes.every(Boolean) ? codes : null;
  }
  function indexOf(course) {
    maps();
    let ix = courseIndex.get(course);
    if (!ix) {
      ix = { list: [], byPrimary: new Map() };
      for (const g of E.registry) {
        const codes = codesIn(g, course);
        if (!codes) continue;
        const row = { g, codes };
        ix.list.push(row);
        if (!ix.byPrimary.has(codes[0])) ix.byPrimary.set(codes[0], []);
        ix.byPrimary.get(codes[0]).push(row);
      }
      courseIndex.set(course, ix);
    }
    return ix;
  }
  // Every course a generator is offered in, home course first.
  function offeredIn(g) {
    maps();
    const known = placed.get(g) || {};
    if (!known.courses) { known.courses = findCourses(g); placed.set(g, known); }
    return known.courses.slice();
  }
  function findCourses(g) {
    const out = g.courses.filter((c) => codesIn(g, c));   // courses[0] is the home course
    for (const c of maps().keys()) if (!out.includes(c) && codesIn(g, c)) out.push(c);
    return out;
  }
  E.courses = () => [...maps().keys()];
  // What the catalogue says about a course: {id, short, name, papers: [{id, name, calculator}]}.
  E.courseInfo = function (course) {
    maps();
    return (catalogue && catalogue.courses && catalogue.courses[course]) || null;
  };
  // True when one of the course's papers bans the calculator (AA). A course the catalogue does
  // not describe counts as one that does.
  E.hasNoCalculatorPaper = function (course) {
    const info = E.courseInfo(course);
    return !info || !info.papers || info.papers.some((p) => p.calculator === false);
  };
  // The name of a level for a course. "Paper 1" means no calculator only where a paper bans it;
  // in a course whose papers all allow one (AI), levels 3 and 4 are named by what they ask for.
  E.levelName = function (level, course) {
    const base = E.LEVELS[level] ? E.LEVELS[level].name : "";
    if (E.hasNoCalculatorPaper(course || DEFAULT_COURSE)) return base;
    return level === 3 ? "Exam level, exact answers" : level === 4 ? "Exam level, calculator" : base;
  };
  // The calculator line for a question: never "No calculator" as a rule in a course with no such paper.
  E.calculatorLabel = function (question) {
    if (question.calculator) return "Calculator";
    return E.hasNoCalculatorPaper(question.course) ? "No calculator" : "Exact answer expected";
  };
  const calcOf = (g, level) => (typeof g.calculator === "function" ? Boolean(g.calculator(level)) : Boolean(g.calculator));
  // The public description of a generator.
  // With a course, syllabus is in that course's codes.
  function describe(g, codes) {
    return { id: g.id, type: g.type, unknown: g.unknown, representation: g.representation, format: g.format, title: g.title || g.unknown,
      courses: offeredIn(g), home: g.home, statements: (statementIds(g) || []).length ? statementIds(g).slice() : statementIds(g), levels: g.levels.slice(), syllabus: (codes || g.syllabus).slice(), skills: g.skills.slice(),
      calculator: Object.fromEntries(g.levels.map((l) => [l, calcOf(g, l)])), source: g.source || null, situation: g.situationKey || null };
  }
  // Generators matching a filter {course, type, unknown, representation, format, level, syllabus, skill, primary},
  // as [{g, codes}]. With a course, only generators offered in it match and syllabus is one of that
  // course's codes; without one, syllabus is a home-course code. syllabus matches any of the
  // generator's codes unless primary is true (then only its first).
  function rows(f) {
    f = f || {};
    let pool;
    if (f.course) {
      const ix = indexOf(f.course);
      pool = f.syllabus && f.primary ? ix.byPrimary.get(f.syllabus) || [] : ix.list;
    } else pool = E.registry.map((g) => ({ g, codes: g.syllabus }));
    return pool.filter(({ g, codes }) =>
      (!f.type || g.type === f.type) &&
      (!f.unknown || g.unknown === f.unknown) &&
      (!f.representation || g.representation === f.representation) &&
      (!f.format || g.format === f.format) &&
      (f.level === undefined || f.level === null || g.levels.includes(f.level)) &&
      (!f.syllabus || (f.primary ? codes[0] === f.syllabus : codes.includes(f.syllabus))) &&
      (!f.skill || g.skills.includes(f.skill)));
  }
  const find = (f) => rows(f).map((r) => r.g);
  E.generators = (f) => rows(f).map((r) => describe(r.g, r.codes));
  // Levels with at least one generator, per syllabus code of the course (first code of each generator).
  E.coverage = function (course) {
    const out = {};
    for (const { g, codes } of rows({ course })) {
      const c = (out[codes[0]] = out[codes[0]] || { levels: [], generators: [], types: [] });
      for (const l of g.levels) if (!c.levels.includes(l)) c.levels.push(l);
      c.generators.push(g.id);
      if (!c.types.includes(g.type)) c.types.push(g.type);
      c.levels.sort();
    }
    return out;
  };

  // ---- make ---------------------------------------------------------------------
  E.make = function (req) {
    req = req || {};
    // With no course in the request: the generator's home course. For a type, "aa-sl", or the
    // chosen generator's home when the type has nothing there (a type of AA HL or AI content).
    let course = req.course;
    const seed = req.seed === undefined || req.seed === null ? 0 : req.seed;
    let g;
    if (req.generator) {
      g = byId.get(req.generator);
      if (!g) throw new Error(`no generator ${req.generator}`);
      course = course || g.home;
      if (!codesIn(g, course)) throw new Error(`generator ${g.id} is not offered in ${course}`);
    } else {
      if (!req.type) throw new Error("make() needs a type");
      const want = { type: req.type, unknown: req.unknown, representation: req.representation, format: req.format, level: req.level };
      let found = find(Object.assign({ course: course || DEFAULT_COURSE }, want));
      if (!found.length && !course) found = find(want);
      if (!found.length) throw new Error(`no generator for ${JSON.stringify({ course: course || DEFAULT_COURSE, type: req.type, unknown: req.unknown, representation: req.representation, level: req.level, format: req.format })}`);
      found.sort((x, y) => (x.id < y.id ? -1 : 1));
      g = found[E.hash(`pick|${req.type}|${seed}`) % found.length];
      course = course || (codesIn(g, DEFAULT_COURSE) ? DEFAULT_COURSE : g.home);
    }
    let level = req.level;
    if (level === undefined || level === null) level = g.levels[E.hash(`level|${g.id}|${seed}`) % g.levels.length];
    if (!g.levels.includes(level)) throw new Error(`generator ${g.id} has no level ${level}`);
    const ctx = { rng: rng(`${g.id}|L${level}|${seed}`), level, course, seed };
    // Generators that share a situationKey get the same numbers for the same seed, so "ask it
    // another way" keeps the situation and changes only what is asked.
    if (g.situation) ctx.sit = g.situation(rng(`${g.type}|${g.situationKey || g.id}|${seed}`), level, course);
    const built = g.build(ctx);
    if (!built || !Array.isArray(built.parts) || !built.parts.length) throw new Error(`generator ${g.id} returned no parts`);
    const request = { course, type: g.type, unknown: g.unknown, representation: g.representation, level, format: g.format, seed };
    const parts = built.parts.map((p, i) => ({
      label: p.label || "abcdefgh"[i], prompt: p.prompt, marks: p.marks, answer: p.answer, working: p.working || [],
    }));
    for (const p of parts) {
      const a = p.answer;
      if (!a || !a.unshuffled) continue;
      const order = rng(hash(`${g.id}|${level}|${seed}|${p.label}`)()).shuffle(a.options.map((_, i) => i));
      p.answer = { kind: "choice", options: order.map((i) => a.options[i]), correct: order.indexOf(a.correct), values: order.map((i) => a.values[i]), misconceptions: order.map((i) => a.misconceptions[i]) };
    }
    const q = {
      id: [course, g.type, g.unknown, g.representation, "L" + level, g.format, seed].join(":"),
      generator: g.id, course, type: g.type, unknown: g.unknown, representation: g.representation, format: g.format,
      title: g.title || g.unknown, syllabus: codesIn(g, course).slice(), skills: g.skills.slice(), level,
      calculator: built.calculator === undefined ? calcOf(g, level) : Boolean(built.calculator),
      marks: parts.reduce((s, p) => s + p.marks, 0), seed, request,
      stem: built.stem || "", parts,
    };
    if (built.table) q.table = built.table;
    if (built.graph) q.graph = built.graph;
    if (built.params || ctx.sit) q.params = Object.assign(ctx.sit ? { sit: ctx.sit } : {}, built.params);
    return q;
  };

  // Other ways of the same type and primary syllabus code in this course. Adaptive practice
  // stays at the question's level; a fixed practice band supplies its allowed levels.
  E.variants = function (question, levels = [question.level]) {
    const me = byId.get(question.generator);
    const syllabus = question.syllabus[0];
    const variants = [];
    for (const g of find({ course: question.course, type: question.type, syllabus, primary: true })) {
      if (g.id === question.generator) continue;
      const allowed = g.levels.filter((l) => levels.includes(l));
      if (!allowed.length) continue;
      const level = allowed.reduce((best, l) => (Math.abs(l - question.level) < Math.abs(best - question.level) ? l : best));
      variants.push({
        generator: g.id, unknown: g.unknown, representation: g.representation, format: g.format, title: g.title || g.unknown, level,
        sameSituation: Boolean(me && g.situationKey && g.situationKey === me.situationKey),
        request: { course: question.course, generator: g.id, type: g.type, unknown: g.unknown, representation: g.representation, level, format: g.format, seed: question.seed },
      });
    }
    return variants;
  };

  // A short fingerprint of what the student sees, to spot the same question under two seeds:
  // the wording, the table, the graph, the options in any order, and the answers.
  E.signature = (q) => String(E.hash(worksheetVisibleKey(q) + "|" + q.parts.map((p) => p.answer.display || "").join("|")));
  // The first version read the wording and the answers only. Worksheet links made with it must still
  // give the same sheet, so the old worksheet selection keeps it.
  const wordingKey = (q) => String(E.hash(q.stem + "|" + q.parts.map((p) => p.prompt + "=" + (p.answer.display || p.answer.correct)).join("|")));

  // ---- worksheet ---------------------------------------------------------------------
  // A fixed set of questions for printing. opts: {course, scope: [the course's codes], count, levels: {2: 1, 3: 1}
  // (relative weights), seed, real: {code: [{id, marks}]}}. Codes with no generator at any wanted
  // level give real question IDs instead (when real is passed). Same options, same worksheet.
  // types ({"2.7": ["fn-discriminant", ...]}) narrows a subtopic to some of its question types: its
  // questions come from those types only, at the wanted levels or, when those types have none of
  // them, at the nearest level they have. A list naming none or all of the subtopic's types does
  // nothing. Within a subtopic the generators are worked through before one is used again.
  // Keep old worksheet links reproducible. Mixes that include Challenge use the
  // selected scope and exact generated difficulty bands, with no archive fallback.
  const worksheetVisibleKey = q => JSON.stringify([q.stem, q.table, q.graph, q.parts.map(p => [
    p.prompt, p.answer.kind === "choice" || p.answer.kind === "graph"
      ? p.answer.options.map(o => JSON.stringify(typeof o === "string" ? o : o?.text ?? o)).sort() : null,
  ])]);
  function challengeWorksheet(opts, course, r, weights, wanted, count) {
    const scope = new Set(opts.scope), types = opts.types || {}, items = [], seen = new Set();
    const used = new Map(), usedType = new Map(), usedCode = new Map();
    const levelCount = {}, challengeTypesUsed = new Set(), byLevel = new Map();
    const size = (map, key) => map.get(key) || 0;
    const inc = (map, key) => map.set(key, size(map, key) + 1);
    const levelOrder = wanted.slice().sort((a, b) => a - b);
    for (const level of levelOrder) {
      const matches = (code, g) => scope.has(code) && (!types[code]?.length || types[code].includes(g.type));
      const pool = rows({ course, level }).flatMap(({ g, codes }) => {
        // Strict by default for classroom sheets. Related can include other
        // codes in the same course, but a selected anchor must still match.
        if (level === 5 && !opts.related && !codes.every(c => scope.has(c))) return [];
        const code = level === 5 ? codes.find(c => matches(c, g)) : matches(codes[0], g) ? codes[0] : null;
        return code ? [{ g, code, tie: r.next() }] : [];
      });
      byLevel.set(level, pool);
    }
    const availableChallengeTypes = new Set(byLevel.get(5).map(x => x.g.type)).size;
    let lastType = null;
    const unavailable = new Set();
    for (let i = 0; i < count; i++) {
      const levels = levelOrder.filter(l => byLevel.get(l).length && !unavailable.has(l));
      levels.sort((a, b) => (levelCount[a] || 0) / weights[a] - (levelCount[b] || 0) / weights[b]);
      let placed = false;
      for (const level of levels) {
        const use = (map, key) => size(map, `${level}|${key}`);
        const ordered = byLevel.get(level).slice().sort((a, b) =>
          use(usedType, a.g.type) - use(usedType, b.g.type) ||
          use(used, a.g.id) - use(used, b.g.id) ||
          Number(a.g.type === lastType) - Number(b.g.type === lastType) ||
          use(usedCode, a.code) - use(usedCode, b.code) ||
          a.tie - b.tie);
        for (const { g, code } of ordered) {
          for (let trial = 0; trial < 8; trial++) {
            const q = E.make({ course, generator: g.id, level, seed: `ws5-${opts.seed ?? 0}-${i}-${trial}` });
            const signature = worksheetVisibleKey(q);
            if (seen.has(signature)) continue;
            items.push({ kind: "generated", code, question: q });
            seen.add(signature);
            inc(used, `${level}|${g.id}`); inc(usedType, `${level}|${g.type}`); inc(usedCode, `${level}|${code}`);
            levelCount[level] = (levelCount[level] || 0) + 1;
            if (level === 5) challengeTypesUsed.add(g.type);
            lastType = g.type;
            placed = true;
            break;
          }
          if (placed) break;
        }
        if (placed) break;
        unavailable.add(level);
      }
      if (!placed) break;
    }
    return { course, scope: [...scope], seed: opts.seed ?? 0, items,
      marks: items.reduce((sum, item) => sum + item.question.marks, 0), levelCount,
      availableChallengeTypes, challengeTypesUsed: challengeTypesUsed.size };
  }
  E.worksheet = function (opts) {
    const course = opts.course || DEFAULT_COURSE;
    const r = rng(`worksheet|${opts.seed === undefined ? 0 : opts.seed}`);
    const weights = opts.levels || { 2: 1, 3: 1 };
    const wanted = Object.keys(weights).map(Number).filter((l) => weights[l] > 0);
    const count = opts.count || 10;
    if (wanted.includes(5)) return challengeWorksheet(opts, course, r, weights, wanted, count);
    const sheetKey = opts.selectionVersion === 2 ? worksheetVisibleKey : wordingKey;
    const items = [];
    const seen = new Set();
    const realUsed = {};
    const used = new Map();
    const pools = new Map();
    // The generators of a subtopic for this sheet, with the levels each may be asked at.
    const poolOf = (code) => {
      if (pools.has(code)) return pools.get(code);
      let all = find({ course, syllabus: code, primary: true });
      let fallback = false;
      const practised = all.filter((g) => g.levels.some((l) => l >= 1 && l <= 4));
      const want = new Set((opts.types && opts.types[code]) || []);
      const chosen = practised.filter((g) => want.has(g.type));
      if (chosen.length && new Set(chosen.map((g) => g.type)).size < new Set(practised.map((g) => g.type)).size) { all = chosen; fallback = true; }
      let pool = all.filter((g) => g.levels.some((l) => wanted.includes(l))).map((g) => ({ g, levels: g.levels.filter((l) => wanted.includes(l)) }));
      if (!pool.length && fallback) {
        // the chosen types have none of the wanted levels: their nearest level instead
        const gap = (l) => Math.min(...wanted.map((w) => Math.abs(w - l)));
        const near = [...new Set(all.flatMap((g) => g.levels.filter((l) => l >= 1 && l <= 4)))].sort().reduce((best, l) => (best === null || gap(l) < gap(best) ? l : best), null);
        pool = all.filter((g) => g.levels.includes(near)).map((g) => ({ g, levels: [near] }));
      }
      pools.set(code, pool);
      return pool;
    };
    let lastType = null;
    for (let i = 0, guard = 0; items.length < count && guard < count * 20; i++, guard++) {
      const code = opts.scope[i % opts.scope.length];
      const pool = poolOf(code);
      if (!pool.length) {
        const list2 = (opts.real && opts.real[code]) || [];
        const k = (realUsed[code] = (realUsed[code] || 0) + 1) - 1;
        if (k < list2.length) items.push({ kind: "real", code, questionId: list2[k].id, marks: list2[k].marks });
        else if (opts.scope.every((c) => !find({ course, syllabus: c, primary: true }).length && (realUsed[c] || 0) >= ((opts.real && opts.real[c]) || []).length)) break;
        continue;
      }
      // A new way of asking takes priority over avoiding a consecutive type.
      // Otherwise a narrower type can be reused while another generator is still unseen.
      const fewest = Math.min(...pool.map((x) => used.get(x.g.id) || 0));
      const cands = pool.filter((x) => (used.get(x.g.id) || 0) === fewest);
      const varied = cands.filter((x) => x.g.type !== lastType);
      const { g, levels } = r.pick(varied.length ? varied : cands);
      used.set(g.id, (used.get(g.id) || 0) + 1);
      const total = levels.reduce((s, l) => s + (weights[l] || 1), 0);
      let roll = r.next() * total, level = levels[0];
      for (const l of levels) { roll -= weights[l] || 1; if (roll < 0) { level = l; break; } }
      let q = null;
      for (let t = 0; t < 8 && !q; t++) {
        const cand = E.make({ course, generator: g.id, level, seed: `ws-${opts.seed === undefined ? 0 : opts.seed}-${i}-${t}` });
        if (!seen.has(sheetKey(cand))) q = cand;
      }
      if (!q) continue;
      seen.add(sheetKey(q));
      lastType = g.type;
      items.push({ kind: "generated", code, question: q });
    }
    return { course, scope: opts.scope.slice(), seed: opts.seed === undefined ? 0 : opts.seed, items,
      marks: items.reduce((s, it) => s + (it.kind === "generated" ? it.question.marks : it.marks || 0), 0) };
  };

  // ---- text checks ---------------------------------------------------------------------
  // Splits a string into plain text and maths. Inline maths is $...$; "\$" is a literal dollar.
  E.segments = function (str) {
    const out = [];
    let buf = "", inMath = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "\\" && str[i + 1] === "$") { buf += inMath ? "\\$" : "$"; i++; continue; }
      if (ch === "$") { out.push({ math: inMath, text: buf }); buf = ""; inMath = !inMath; continue; }
      buf += ch;
    }
    out.push({ math: inMath, text: buf, unclosed: inMath });
    return out.filter((s) => s.text !== "" || s.unclosed);
  };
  // Problems in one string: number quality and the notation standard (docs/practice-engine.md).
  // strict also refuses unsimplified fractions (used for everything a student reads before the
  // worked solution; working lines may show a fraction before reducing it).
  const WRAPPED = /\\(text|mathrm|mathbb|mathbf|operatorname)\{[^{}]*\}/g;
  E.lintText = function (str, strict) {
    const bad = [];
    if (typeof str !== "string") return ["not a string: " + str];
    if (/NaN|undefined|Infinity|\[object|\bnull\b/.test(str)) bad.push("NaN/undefined/Infinity/null");
    if (/\d\.\d{9,}/.test(str)) bad.push("float noise");
    for (const seg of E.segments(str)) {
      if (seg.unclosed) { bad.push("unclosed $"); continue; }
      const t = seg.text;
      if (!seg.math) {
        // Prose: every number, variable and expression belongs inside $...$.
        if (/[\\^{}_=<>*|~]/.test(t)) bad.push("maths characters outside $...$: " + t.trim().slice(0, 30));
        if (/\d/.test(t)) bad.push("a number outside $...$: " + t.trim().slice(0, 30));
        if (/[°²³¹⁰-₟×÷−≤≥≠α-ω√∞±%]/.test(t)) bad.push("a maths symbol outside $...$: " + t.trim().slice(0, 30));
        if (/\b(sqrt|pi|theta|nCr|sin|cos|tan|ln|log)\b/.test(t)) bad.push("a maths name outside $...$: " + t.trim().slice(0, 30));
        if (/(^|[\s(])[a-zA-Z]\([a-zA-Z]\)/.test(t)) bad.push("function notation outside $...$: " + t.trim().slice(0, 30));
        continue;
      }
      if (!t.trim()) { bad.push("empty maths"); continue; }
      let depth = 0;
      for (const ch of t.replace(/\\[{}]/g, "")) { if (ch === "{") depth++; else if (ch === "}") depth--; if (depth < 0) break; }
      if (depth !== 0) bad.push("unbalanced braces");
      if ((t.match(/\\left\b/g) || []).length !== (t.match(/\\right\b/g) || []).length) bad.push("unbalanced \\left/\\right");
      const bare = t.replace(WRAPPED, "\u2022");           // maths with \text{...}, \mathrm{...} taken out
      const names = bare.replace(/\\(begin|end)\{[a-z*]+\}/g, " ").replace(/\\[a-zA-Z]+/g, " "); // ... and with every command taken out
      if (/\+\s*-|-\s*-|\+\s*\+|-\s*\+/.test(t.replace(/\\pm|\\mp/g, "±"))) bad.push("doubled sign");
      if (/(^|[^\d.])-0(?![\d.])/.test(t) || /-0\.0+(?!\d)/.test(t)) bad.push("-0");
      if (/(^|[^\d.,_^\\a-zA-Z])1(?=[a-zA-Z]|\\(pi|sqrt|sin|cos|tan|ln|log|theta|dfrac|frac|left\()(?![a-zA-Z]))/.test(bare)) bad.push("1x");
      if (/(^|[^\d.,_^\\a-zA-Z])0[a-zA-Z]/.test(bare)) bad.push("0x");
      if (/(?<!_\{[^{}]*\})(\^\{1\}|\^1(?![\d.]))/.test(t)) bad.push("power of 1"); // an upper limit of 1 is fine
      if (/\{\s*\}/.test(bare)) bad.push("empty group");
      // notation
      if (/\*/.test(t)) bad.push("* for multiplication (use \\times)");
      if (/<=|>=|!=|=<|=>/.test(t)) bad.push("<= style relation (use \\le, \\ge, \\ne)");
      if (/\d\s*\/\s*\d|[a-zA-Z)}]\s*\/\s*[a-zA-Z({\d]/.test(names)) bad.push("a/b (use \\dfrac)");
      if (/[a-zA-Z]{3,}/.test(names)) bad.push("words or unbackslashed names in maths: " + (/[a-zA-Z]{3,}/.exec(names) || [""])[0]);
      if (/(^|[^a-zA-Z])(ln|pi|cm|km|kg|mm|nm)(?![a-zA-Z])/.test(names)) bad.push("unbackslashed ln/pi or a bare unit (use \\ln, \\pi, \\text{ cm})");
      if (/(^|[^\d])\.\d/.test(t)) bad.push("decimal without a leading zero");
      if (/(^|[^\d.])\d{5,}/.test(t)) bad.push("long number without \\, between thousands");
      if (/[°²³×−≤≥±π]/.test(t)) bad.push("Unicode maths symbol (use a LaTeX command)");
      if (/\\int/.test(t) && !/\\mathrm\{d\}/.test(t)) bad.push("integral without \\mathrm{d}x");
      if (/\\int(?!_\{[^{}]*\}\^\{)(?=_)/.test(t) || /\\int\^/.test(t)) bad.push("integral limits must be \\int_{a}^{b}");
      if (/\\d?frac\{d[a-zA-Z]?\}\{d[a-zA-Z]\}/.test(t)) bad.push("derivative without \\mathrm{d}");
      if (/(^|[^a-zA-Z\\{])(P|E|Var)\(/.test(bare)) bad.push("P(...), E(...), Var(...) must be \\mathrm{P}, \\mathrm{E}, \\mathrm{Var}");
      if (/\\sim\s*[NB]\s*\(/.test(bare)) bad.push("distribution must be \\mathrm{N}(...) or \\mathrm{B}(...)");
      if (/\\mathrm\{P\}\([^)]*\|/.test(t)) bad.push("conditional bar must be \\mid");
      if (/(^|[^a-zA-Z\\])e\^/.test(bare)) bad.push("e^{x} must be \\mathrm{e}^{x}");
      if (/\\[dt]?frac\{[^{}]*\\[dt]?frac/.test(t) || /\\[dt]?frac\{[^{}]*\}\{[^{}]*\\[dt]?frac/.test(t)) bad.push("nested fraction");
      if (/(^|[^t])\(([^()]*)\\[dt]?frac[^()]*\)/.test(t.replace(/\\left\(/g, "t[").replace(/\\right\)/g, "]"))) bad.push("tall content needs \\left( \\right)");
      if (/_[a-zA-Z\d]{2,}|\^[a-zA-Z\d]{2,}/.test(names.replace(/[{}]/g, (c) => c))) bad.push("subscript or power needs braces");
      const re = /\\[dt]?frac\{(-?\d+)\}\{(-?\d+)\}/g;
      let f;
      while ((f = re.exec(t))) {
        const n = Number(f[1]), d = Number(f[2]);
        if (d === 0) bad.push("fraction over 0");
        else if (strict && (d === 1 || d < 0 || n === 0 || gcd(n, d) !== 1)) bad.push(`unsimplified fraction ${n}/${d}`);
      }
    }
    return bad;
  };
  // Every string of a question with where it sits: [{where, text, strict}].
  E.strings = function (q) {
    const out = [{ where: "stem", text: q.stem, strict: true }];
    if (q.table) {
      (q.table.head || []).forEach((c, i) => out.push({ where: `table.head[${i}]`, text: c, strict: true }));
      (q.table.rows || []).forEach((row, i) => row.forEach((c, j) => out.push({ where: `table.rows[${i}][${j}]`, text: c, strict: true })));
    }
    for (const p of q.parts) {
      out.push({ where: `(${p.label}) prompt`, text: p.prompt, strict: true });
      if (p.answer.display !== undefined) out.push({ where: `(${p.label}) answer`, text: p.answer.display, strict: true });
      if (p.answer.unit) out.push({ where: `(${p.label}) unit`, text: p.answer.unit, strict: true });
      if (p.answer.kind === "choice") p.answer.options.forEach((o, i) => out.push({ where: `(${p.label}) option ${i}`, text: o, strict: true }));
      for (const mc of p.answer.misconceptions || []) if (mc) out.push({ where: `(${p.label}) misconception`, text: typeof mc === "string" ? mc : mc.text, strict: false });
      p.working.forEach((w, i) => out.push({ where: `(${p.label}) working[${i}]`, text: w, strict: false }));
    }
    return out;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
