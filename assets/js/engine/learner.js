/* Learner state and question selection for the practice engine. Pure JavaScript, no DOM.
   The storage backend and the clock are injectable, so the same code runs in the browser
   (localStorage) and under Node (a fake). Attaches to QBEngine.learner.

   The unit that carries a level is the subtopic: a syllabus code of the learner's course ("2.7").
   State is kept per course, so the same code in two courses never meets. Every attempt also logs
   the skills of the question it was made on, so a finer model can be built from the log later.
   See docs/practice-engine.md. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  if (!E || !E.make) throw new Error("load engine.js before learner.js");
  const L = (E.learner = {});
  const DAY = 86400000;

  // Every tunable number and every message, in one place.
  L.CONFIG = {
    storageKey: "qb_practice_v1",
    startLevel: 2,          // where a subtopic with no history starts
    recogniseCap: 3,        // recognition credit (Question Dissector) stops at this rank ...
    recogniseWin: 10,       // ... and one recognised part is worth this much toward the next rank
    minLevel: 1,            // generated levels run from here ...
    maxLevel: 4,            // ... to here; above is the exam rung
    upStreak: 2,            // correct in a row at a level: move up
    downWindow: 3,          // look at this many latest answers at a level ...
    downWrong: 2,           // ... and move down when this many are wrong
    refreshStreak: 2,       // correct in a row to clear one prerequisite
    refreshRight: 4,        // right answers in all that end a refresher, however many prerequisites are left
    reviewDays: [3, 7, 14], // exam-rung checks, days after the previous step
    reviewEvery: 4,         // while other work remains, at most one due review per this many questions
    activeUnits: 3,         // subtopics worked on side by side
    synopticEvery: 5,       // leave room for regular work between adaptive Challenge questions
    attemptCap: 5000,       // attempts kept in the log
    seenCap: 40,            // recent question fingerprints remembered per generator
    realEvery: 5,           // Adapt: at least this many generated questions between two past-paper ones
    recentForms: 6,         // Adapt: a way of asking among the last this many served waits while another is free
    sameChallengeEvery: 15, // Adapt: the only Challenge a scope has waits this many answers before it returns
    retrySeeds: 6,          // new seeds tried to avoid showing a question already seen
    messages: {
      up: "Two in a row. Moving up to level {to}.",
      down: "Stepping down to level {to} to rebuild this.",
      stay: "Keep going at this level. Read the worked solution, then try another.",
      "exam-reached": "Two in a row at the top level. Next: exam-level questions on {title}.",
      "refresh-start": "Let's refresh {names} first.",
      "refresh-done": "Refresher done. Back to {title}.",
      "review-passed": "Still secure. Next check in {days} days.",
      "review-complete": "Secure. No more checks planned for {title}.",
      "review-missed": "That one slipped. Back to level {to} to rebuild it.",
      "exam-down": "The exam-level questions are not landing yet. Back to level {to}.",
      "real-secure": "Two past-paper questions right in a row. This one rests now and comes back for a check in {days} days.",
    },
  };


  // The seven learner ranks are separate from the five question difficulty bands.
  // Scores are local to one rank. Both a score threshold and recent evidence are required.
  L.MASTERY = Object.freeze({ lowerWin: 2, matchedWin: 30, stretchWin: 52,
    lowerMiss: 34, matchedMiss: 25, stretchMiss: 6, rise: 60, fall: -48 });
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  L.masteryRank = function (u) {
    if (Number.isInteger(u?.mastery?.rank)) return clamp(u.mastery.rank, 1, 7);
    if (u?.challengeMilestone?.masteredAt != null) return 7;
    if (u?.challengeMilestone) return 6;
    if (!u?.started) return 0;
    return u.rung === "exam" ? 5 : Number(u.level) || 0;
  };
  L.masteryEvidence = function (old, {correct, difficulty, form, challenge}) {
    const rank = clamp(old.rank, 1, 7), p = L.MASTERY;
    const relative = Math.sign(difficulty - Math.min(rank, 6));
    const delta = correct ? (relative > 0 ? p.stretchWin : relative < 0 ? p.lowerWin : p.matchedWin)
      : -(relative > 0 ? p.stretchMiss : relative < 0 ? p.lowerMiss : p.matchedMiss);
    const qualifies = correct && (rank >= 5 ? challenge : relative >= 0);
    const wins = qualifies ? Math.min((old.wins || 0) + 1, 4) : correct ? (old.wins || 0) : 0;
    const misses = correct ? 0 : Math.min((old.misses || 0) + 1, 4);
    const forms = qualifies && challenge ? [...new Set([...(old.forms || []), form].filter(Boolean))].slice(0, 4) : correct ? (old.forms || []) : [];
    const score = clamp((old.score || 0) + delta, -100, rank === 7 ? 35 : 100);
    const target = rank < 5 ? 2 : rank === 5 ? 3 : 4;
    const up = rank < 7 && score >= p.rise && wins >= target && (rank < 6 || forms.length >= 2);
    const down = rank > 1 && score <= p.fall && misses >= 2;
    const state = up || down ? { rank: rank + (up ? 1 : -1), score: 0, wins: 0, misses: 0, forms: [] }
      : { rank, score: rank === 1 ? Math.max(0, score) : score, wins, misses, forms };
    return { state, delta, relative };
  };


  // ---- storage ---------------------------------------------------------------------
  L.VERSION = 1;
  // One step per format change: MIGRATIONS[n] turns a version-n save into version n + 1.
  L.MIGRATIONS = {
    // Version 0: the pre-release layout, one course only, `units` and `log` at the top and no version.
    0(old) {
      const course = old.course || "aa-sl";
      return {
        app: "qb-practice", version: 1, createdAt: old.createdAt || 0, updatedAt: old.updatedAt || 0,
        salt: old.salt || "m0", nextSeed: old.nextSeed || (old.log || []).length + 1,
        courses: { [course]: { units: old.units || {}, seen: {}, lastType: null, sinceReview: 0, sinceSynoptic: 0 } },
        attempts: (old.log || []).map((a) => Object.assign({ course }, a)),
      };
    },
  };
  L.newState = function (now) {
    return { app: "qb-practice", version: L.VERSION, createdAt: now || 0, updatedAt: now || 0, salt: "s" + (now || 0).toString(36), nextSeed: 1, courses: {}, attempts: [] };
  };
  // Brings any readable save up to the current version. Throws when it cannot.
  L.migrate = function (obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error("not a save");
    let s = obj;
    let v = s.version === undefined ? 0 : s.version;
    if (!Number.isInteger(v) || v < 0) throw new Error("bad version");
    if (v > L.VERSION) throw new Error(`save is version ${v}; this page understands up to ${L.VERSION}`);
    if (v === 0 && !s.units && !s.log) throw new Error("not a practice save");
    while (v < L.VERSION) {
      if (!L.MIGRATIONS[v]) throw new Error(`no migration from version ${v}`);
      s = L.MIGRATIONS[v](s);
      v = s.version;
    }
    if (s.app !== "qb-practice" || typeof s.courses !== "object" || !Array.isArray(s.attempts)) throw new Error("not a practice save");
    return s;
  };
  function memoryBackend() {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, keys: () => [...m.keys()] };
  }
  L.memoryBackend = memoryBackend;
  function defaultBackend() {
    try { if (root.localStorage) { root.localStorage.getItem("qb_probe"); return root.localStorage; } } catch (_) { /* private mode */ }
    return memoryBackend();
  }
  // A store over a backend with getItem/setItem/removeItem. load() never throws and never wipes:
  // a save it cannot read is copied to "<key>_unreadable_<time>" and a fresh state is returned.
  L.createStore = function (opts) {
    opts = opts || {};
    const backend = opts.backend || defaultBackend();
    const key = opts.key || L.CONFIG.storageKey;
    const now = opts.now || Date.now;
    return {
      key, backend,
      load() {
        let raw = null;
        try { raw = backend.getItem(key); } catch (_) { raw = null; }
        if (raw === null || raw === undefined) return { state: L.newState(now()), status: "new" };
        try {
          const parsed = JSON.parse(raw);
          const from = parsed && parsed.version === undefined ? 0 : parsed && parsed.version;
          const state = L.migrate(parsed);
          return { state, status: from === L.VERSION ? "loaded" : "migrated", from };
        } catch (err) {
          const aside = `${key}_unreadable_${now()}`;
          try { backend.setItem(aside, raw); } catch (_) { /* full or blocked */ }
          return { state: L.newState(now()), status: "unreadable", keptAs: aside, error: String(err.message || err) };
        }
      },
      save(state) {
        state.updatedAt = now();
        try { backend.setItem(key, JSON.stringify(state)); return true; } catch (_) { return false; }
      },
      // Copies the current save to another key (used before an import replaces it).
      keepAside(suffix) {
        let raw = null;
        try { raw = backend.getItem(key); } catch (_) { return null; }
        if (raw === null || raw === undefined) return null;
        const aside = `${key}_${suffix}_${now()}`;
        try { backend.setItem(aside, raw); } catch (_) { return null; }
        return aside;
      },
    };
  };
  // Progress as a JSON string for a file, and back. importProgress throws on anything that is not a save.
  L.exportProgress = function (state, now) {
    return JSON.stringify({ app: "qb-practice-export", exportedAt: now === undefined ? state.updatedAt : now, version: state.version, state });
  };
  L.importProgress = function (text) {
    let obj;
    try { obj = JSON.parse(text); } catch (_) { throw new Error("This file is not a practice progress file."); }
    const inner = obj && obj.app === "qb-practice-export" ? obj.state : obj;
    try { return L.migrate(inner); } catch (err) { throw new Error("This file is not a practice progress file (" + err.message + ")."); }
  };

  // ---- catalogue helpers ---------------------------------------------------------------------
  // The real past-paper questions per syllabus code for a course, from QB_TYPES.real:
  // {code: [{id, marks, share}]}, main questions first, each group short to long.
  L.realIndex = function (catalogue, course) {
    const out = {};
    const src = (catalogue && catalogue.real && catalogue.real[course]) || {};
    for (const code of Object.keys(src)) out[code] = src[code].map((r) => (Array.isArray(r) ? { id: r[0], marks: r[1], share: r[2] } : r));
    return out;
  };
  // Builds the same index straight from window.AASL_DATA.questions (no generated file needed).
  L.realIndexFromQuestions = function (questions, course, minShare) {
    const out = {};
    for (const q of questions) {
      if (!(q.courses || [q.course]).includes(course) || !q.parts) continue;
      const marks = {};
      for (const p of q.parts) for (const s of p.syllabus) { const c = String(s).split(" ")[0]; marks[c] = (marks[c] || 0) + p.marks / p.syllabus.length; }
      for (const c of Object.keys(marks)) (out[c] = out[c] || []).push({ id: q.id, marks: q.marks, share: Math.round((100 * marks[c]) / q.marks) });
    }
    const cut = 100 * (minShare === undefined ? 0.5 : minShare);
    for (const c of Object.keys(out)) out[c].sort((a, b) => (b.share >= cut) - (a.share >= cut) || a.marks - b.marks || (a.id < b.id ? -1 : 1));
    return out;
  };

  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined ? "" : vars[k]));
  const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

  // ---- the learner ---------------------------------------------------------------------
  // opts: {course, catalogue (QB_TYPES), real ({code: [{id, marks}]}), store or backend, config, now}
  L.createLearner = function (opts) {
    opts = opts || {};
    const course = opts.course || "aa-sl";
    const cfg = Object.assign({}, L.CONFIG, opts.config || {});
    cfg.messages = Object.assign({}, L.CONFIG.messages, (opts.config && opts.config.messages) || {});
    const now = opts.now || Date.now;
    const store = opts.store || L.createStore({ backend: opts.backend, key: cfg.storageKey, now });
    const cat = opts.catalogue || { statements: {}, subtopics: {}, types: [] };
    // The engine maps generators onto each course's codes from the same catalogue.
    if (opts.catalogue && opts.catalogue.statements) E.useCatalogue(opts.catalogue);
    const real = opts.real || L.realIndex(cat, course);
    const statements = (cat.statements && cat.statements[course]) || [];
    const stByCode = new Map(statements.map((s) => [s.code, s]));
    const codeById = new Map(statements.map((s) => [s.id, s.code]));
    const typeById = new Map((cat.types || []).map((t) => [t.id, t]));

    // opts.state shares a save another learner has already loaded: one learner per course over
    // one state object, so switching course on a page never works on a stale copy.
    const loaded = opts.state ? { state: opts.state, status: "shared" } : store.load();
    const me = { course, config: cfg, store, loadStatus: loaded.status, loadInfo: loaded, state: loaded.state };
    const cs = () => (me.state.courses[course] = me.state.courses[course] || { units: {}, seen: {}, lastType: null, sinceReview: 0, sinceSynoptic: 0 });

    const titleOf = (code) => (stByCode.get(code) ? stByCode.get(code).title : "subtopic " + code);
    // The generators a subtopic is practised with at a level. types (a list of question type ids)
    // narrows them to those types; without it, every type of the subtopic.
    const gens = (code, level, types) => {
      const list = E.generators({ course, syllabus: code, primary: true, level });
      return types ? list.filter((g) => types.includes(g.type)) : list;
    };
    function levelsOf(code, types) {
      const out = [];
      for (let l = cfg.minLevel; l <= cfg.maxLevel; l++) if (gens(code, l, types).length) out.push(l);
      return out;
    }
    const climbed = (l) => l >= cfg.minLevel && l <= cfg.maxLevel;
    // The level of a list nearest to the one wanted (the lower one on a tie).
    const nearest = (levels, want) => levels.reduce((best, l) => (Math.abs(l - want) < Math.abs(best - want) ? l : best), levels[0]);
    // The question types a subtopic can be practised with in this course, easiest first:
    // [{id, name, generators (ways of asking), levels}]. Empty for a subtopic with real questions only.
    function typesOf(code, includeChallenge = false) {
      const out = [], by = new Map();
      for (const g of gens(code)) {
        const ls = g.levels.filter(l => climbed(l) || (includeChallenge && l === 5));
        if (!ls.length) continue;
        let t = by.get(g.type);
        if (!t) { t = { id: g.type, name: (typeById.get(g.type) || {}).name || g.title || g.type, generators: 0, levels: [] }; by.set(g.type, t); out.push(t); }
        t.generators++;
        for (const l of ls) if (!t.levels.includes(l)) t.levels.push(l);
      }
      for (const t of out) t.levels.sort();
      return out.map((t, i) => [t, i]).sort((a, b) => a[0].levels[0] - b[0].levels[0] || a[1] - b[1]).map((x) => x[0]);
    }
    // A choice of question types per subtopic, {code: [typeIds]}, cleaned: only types the subtopic
    // has generators for, and only subtopics that are really narrowed (some types, not all of them).
    function narrowing(types, includeChallenge = false) {
      const out = {};
      for (const code of Object.keys(types || {})) {
        const want = new Set(types[code] || []);
        const all = typesOf(code, includeChallenge).map((t) => t.id);
        const keep = all.filter((id) => want.has(id));
        if (keep.length && keep.length < all.length) out[code] = keep;
      }
      return out;
    }
    let narrow = {};   // the question types chosen per subtopic, for the next() call in hand
    // What a subtopic falls back on: level-0 types that support its skills, then prerequisite subtopics.
    function prerequisites(code) {
      const st = stByCode.get(code);
      if (!st) return [];
      const items = [];
      for (const t of cat.types || []) {
        if (!(t.supports || []).some((sk) => sk.startsWith(st.id + "."))) continue;
        if (E.generators({ course, type: t.id, level: 0 }).length) items.push({ kind: "type", id: t.id, name: lower(t.name), streak: 0 });
      }
      const sub = cat.subtopics && cat.subtopics[st.id];
      for (const pid of (sub && sub.prereqs) || []) {
        const pc = codeById.get(pid);
        if (pc && levelsOf(pc).length) items.push({ kind: "unit", id: pc, name: lower(titleOf(pc)), streak: 0 });
      }
      return items;
    }
    // For a new refresher: the prerequisites met longest ago come first, so the next one is different.
    function longestAgo(items) {
      const rot = cs().rot || {};
      const met = (it) => Math.max(0, ...E.generators(it.kind === "type" ? { course, type: it.id, level: 0 } : { course, syllabus: it.id, primary: true }).map((g) => (rot[g.id] ? rot[g.id][1] : 0)));
      return items.map((it) => [met(it), it]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    }
    // Two names are enough for a message; the queue can be longer.
    const firstNames = (items) => items.slice(0, 2).map((x) => x.name).join(" and ");
    me.prerequisites = prerequisites;
    me.levelsOf = levelsOf;
    me.typesOf = typesOf;
    me.narrowing = narrowing;

    function unit(code, create) {
      const u = cs().units;
      if (!u[code] && create) {
        const levels = levelsOf(code);
        let level = null;
        if (levels.length) level = levels.find((l) => l >= cfg.startLevel) || levels[levels.length - 1];
        u[code] = { level, rung: levels.length ? "generated" : "real", recent: [], lastSeen: 0, nextReview: null, reviewStage: 0, refresh: null, realSeen: [], attempts: 0, correct: 0, started: false };
      }
      const own = u[code];
      if (own) {
        own.realSeen = own.realSeen || [];
        // Saved before the subtopic had exercises: carry on with them now.
        if (own.rung === "real" && levelsOf(code).length) { own.rung = "generated"; own.recent = []; own.level = own.level || cfg.startLevel; }
      }
      return own;
    }
    // The browser can start a fresh draw stream without treating Skip as an attempt.
    const seedNonce = typeof opts.seedNonce === "string" && opts.seedNonce ? "-" + opts.seedNonce : "";
    const newSeed = () => `${me.state.salt}${seedNonce}-${me.state.nextSeed++}`;

    // Serve the least-used ways of asking first. Prefer a different question type
    // only within the same usage tier; it must not force an earlier repeat.
    // A question already seen is skipped: another seed, then the next generator in line.
    // State: courses[course].rot = {generatorId: [times served, tick of the last time]}, written by
    // served() when next() hands the question out, so a question built and not used does not count.
    const pending = new WeakMap();
    function generated(pool, level, avoid) {
      if (!pool.length) return null;
      const c = cs(), rot = c.rot || {};
      const raw = (g) => (rot[g.id] ? rot[g.id][0] : 0), tick = (g) => (rot[g.id] ? rot[g.id][1] : 0);
      // A generator that is new to this pool (a new file, another level, a wider choice of types)
      // does not have to catch up with a long history: counts are read at most two below the top.
      const top = Math.max(...pool.map(raw));
      const times = (g) => Math.max(raw(g), top - 2);
      const tie = (g) => E.hash(`rot|${me.state.salt}|${g.id}`);
      const cands = pool.slice().sort((x, y) =>
        times(x) - times(y) || Number(x.type === c.lastType) - Number(y.type === c.lastType) ||
        tick(x) - tick(y) || tie(x) - tie(y) || (x.id < y.id ? -1 : 1));
      let first = null;
      for (const g of cands) {
        for (let t = 0; t < cfg.retrySeeds; t++) {
          const cand = E.make({ course, generator: g.id, level: typeof level === "function" ? level(g) : level, seed: newSeed() });
          const signature = E.signature(cand);
          if (signature === avoid) continue;
          pending.set(cand, times(g) + 1);
          first = first || cand;
          if (!(c.seen[g.id] || []).includes(signature)) return cand;
        }
      }
      return first;
    }
    // Notes that next() is handing this item out, for the rotation.
    function served(it) {
      if (it && it.kind === "generated") {
        const c = cs(), id = it.question.generator;
        c.rot = c.rot || {};
        c.tick = (c.tick || 0) + 1;
        c.rot[id] = [pending.get(it.question) || (c.rot[id] ? c.rot[id][0] : 0) + 1, c.tick];
        c.recentForms = [...(c.recentForms || []).filter((x) => x !== id), id].slice(-cfg.recentForms);
        c.sinceReal = (c.sinceReal ?? cfg.realEvery) + 1;
      } else if (it && it.kind === "real") {
        const u = unit(it.unit, true);
        cs().sinceReal = 0;
        // Skipped or marked, a past-paper question is not handed out again where exercises can take its place.
        if (levelsOf(it.unit).length && !u.realSeen.includes(it.questionId)) u.realSeen.push(it.questionId);
        store.save(me.state); // so that a reload does not bring a skipped one back
      }
      return it;
    }
    function realQuestion(code, u) {
      const list = real[code] || [];
      if (!list.length) return null;
      let pick = list.find((r) => !u.realSeen.includes(r.id));
      if (!pick) { u.realSeen = []; pick = list[0]; } // all seen: start the list again
      return pick;
    }
    // Adapt: past-paper questions are an occasional change from the exercises, and each comes up once.
    function occasionalReal(code, u) {
      if ((cs().sinceReal ?? cfg.realEvery) < cfg.realEvery) return null;
      return (real[code] || []).find((r) => !u.realSeen.includes(r.id)) || null;
    }
    // Adapt: a question at one of the first group of levels, in a way of asking not served lately. When
    // that group has none left, the next group is tried, then a shorter memory, down to "least" forms.
    // Given "least", the answer is null when that fails too, so the caller can offer something else.
    const recentForms = (n) => new Set((cs().recentForms || []).slice(-n));
    function varied(code, groups, sel, least) {
      const poolOf = (levels) => [...new Map(levels.flatMap((l) => gens(code, l, sel)).map((g) => [g.id, g])).values()];
      const draw = (pool, levels) => generated(pool, (g) => {
        const own = levels.filter((l) => g.levels.includes(l)), r = (cs().rot || {})[g.id];
        return own[(r ? r[0] : 0) % own.length];
      });
      for (let n = cfg.recentForms; n >= (least || 1); n -= 2) {
        const recent = recentForms(n);
        for (const levels of groups) {
          const fresh = poolOf(levels).filter((g) => !recent.has(g.id));
          if (fresh.length) return draw(fresh, levels);
        }
      }
      if (least) return null;
      const all = [...new Set(groups.slice(0, 2).flat())];
      return draw(poolOf(all), all);
    }
    // An item of a narrowed subtopic carries the chosen types, so record() moves along the levels they have.
    function item(code, reason, extra) { return Object.assign({ course, unit: code, reason }, narrow[code] ? { types: narrow[code] } : null, extra); }
    const fromQuestion = (code, reason, q, extra) => item(code, reason, Object.assign({ kind: "generated", level: q.level, request: q.request, question: q, type: q.type }, extra));
    const fromReal = (code, reason, r) => item(code, reason, { kind: "real", level: "exam", questionId: r.id, marks: r.marks, type: null });

    function build(code, reason) {
      const u = unit(code, true), sel = narrow[code];
      if (u.rung === "real") {
        const r = realQuestion(code, u);
        return r ? fromReal(code, "real-only", r) : null;
      }
      if (u.refresh && u.refresh.items.length) {
        // The prerequisites take turns, in forms not served lately. When they have none left, the
        // subtopic's own easiest questions fill in, so a refresher is never one form over and over.
        let live = false;
        const items = u.refresh.items, turn = items.findIndex((x) => x.id === u.refresh.last) + 1;
        for (const it of items.slice(turn).concat(items.slice(0, turn))) {
          let q;
          if (it.kind === "type") {
            const pool = E.generators({ course, type: it.id, level: 0 }), recent = recentForms(cfg.recentForms);
            live = live || pool.length > 0;
            q = generated(pool.filter((g) => !recent.has(g.id)), 0);
          } else {
            const ls = levelsOf(it.id, narrow[it.id]);
            live = live || ls.length > 0;
            q = varied(it.id, ls.slice(0, 2).map((l) => [l]), narrow[it.id], cfg.recentForms);
          }
          if (!q) continue;
          u.refresh.last = it.id;
          return fromQuestion(code, "refresh", q, { refreshFor: code, refreshItem: { kind: it.kind, id: it.id, name: it.name } });
        }
        if (live) {
          const q = varied(code, levelsOf(code, sel).slice(0, 2).map((l) => [l]), sel);
          if (q) return fromQuestion(code, "progress", q);
        }
        u.refresh = null; // its generators have gone: carry on with the subtopic itself
      }
      if (u.rung === "exam" && L.masteryRank(u) >= 5) {
        const r = occasionalReal(code, u);
        if (r) return fromReal(code, reason === "review" ? "review" : "exam", r);
        // Exam-level exercises first, then the level below them when those would repeat. A review
        // stays at exam level: an easier question could not show that the subtopic is still secure.
        const ls = levelsOf(code, sel), top = ls.filter((l) => l >= 3);
        const groups = top.length ? [top, ls.filter((l) => l === 2)] : [ls.slice(-1), ls.slice(-2, -1)];
        const q = varied(code, reason === "review" ? groups.slice(0, 1) : groups, sel);
        return q ? fromQuestion(code, reason === "review" ? "review" : "exam", q) : null;
      }
      // Narrowed to some question types: the level the student is at when those types have it,
      // otherwise the nearest level they have. Never a type that was not chosen.
      const ls = levelsOf(code, sel);
      if (u.mastery) {
        const target = Math.min(u.mastery.rank, cfg.maxLevel);
        if (!sel && u.mastery.rank < 5 && !ls.some(level => level >= target)) {
          const r = occasionalReal(code, u);
          if (r) return fromReal(code, "progress", r);
        }
        u.level = ls.find(level => level >= target) ?? ls.at(-1);
      }
      if (!ls.includes(u.level)) u.level = sel ? nearest(ls, u.level || cfg.startLevel) : ls.find((l) => l >= (u.level || cfg.startLevel)) || ls[ls.length - 1];
      // When every form at this level came up lately, borrow from the next level: up after a right answer, down
      // otherwise. Without a right answer, a harder one comes only when the last four forms are all there is.
      const at = ls.indexOf(u.level), own = [u.level], below = ls.slice(0, at).slice(-1), above = ls.slice(at + 1, at + 2);
      const q = u.last === 1 ? varied(code, [own, above, below], sel)
        : varied(code, [own, below], sel, 4) || varied(code, [own, below, above], sel);
      return q ? fromQuestion(code, u.started ? "progress" : "new", q) : null;
    }

    // The full Practice page treats a multi-subtopic selection as a shuffle bag.
    // Count cards when served, not when marked: Skip must advance without changing mastery.
    // This state is session-only and uses seeded ranks, so it needs no save migration.
    const mix = { key: "", round: 0, used: new Set(), last: null };
    function mixedOrder(codes, mode) {
      const key = mode + "|" + codes.slice().sort().join(",");
      if (key !== mix.key || codes.every(code => mix.used.has(code))) {
        mix.key = key; mix.round++; mix.used.clear();
      }
      const rank = code => E.hash(`mix|${me.state.salt}|${course}|${key}|${mix.round}|${code}`);
      return codes.slice().sort((a, b) =>
        Number(mix.used.has(a)) - Number(mix.used.has(b)) ||
        Number(a === mix.last) - Number(b === mix.last) ||
        rank(a) - rank(b) || (a < b ? -1 : 1));
    }
    function mixedServed(it) {
      // If unused codes could not produce a question, restart rather than stall.
      if (mix.used.has(it.unit)) { mix.round++; mix.used.clear(); }
      mix.used.add(it.unit); mix.last = it.unit;
      return served(it);
    }

    // Fixed-level practice: the student chose a level range instead of "adapt to me". Subtopics
    // take turns; each gets a question at one of the wanted levels it has generators for (the
    // nearest level when it has none of them), or a real question when it has no generator.
    const turns = {};
    const fixedVisits = new Map();
    let turn = 0;
    function fixed(usable, levels, generatorIdsByCode, mixed) {
      const order = mixed ? mixedOrder(usable, "fixed:" + levels.join(",")) : usable.slice().sort((a, b) => (turns[a] || 0) - (turns[b] || 0));
      for (const code of order) {
        const u = unit(code, true), sel = narrow[code];
        const ids = Object.hasOwn(generatorIdsByCode, code) ? new Set(generatorIdsByCode[code]) : null;
        const eligible = level => ids ? gens(code, level, sel).filter(g => ids.has(g.id)) : gens(code, level, sel);
        const ls = levelsOf(code, sel).filter(level => !ids || eligible(level).length);
        let it = null;
        if (ls.length) {
          let want = ls.filter((l) => levels.includes(l));
          if (!want.length && ids) continue;
          if (!want.length) {
            const gap = (l) => Math.min(...levels.map((w) => Math.abs(w - l)));
            want = [ls.reduce((best, l) => (gap(l) < gap(best) ? l : best), ls[0])];
          }
          // Each subtopic/range has its own cursor. An answered question increments
          // attempts as well as the global turn, so adding the two can skip a level
          // indefinitely. Advance only when a question in this range is served.
          const key = code + "|" + want.join(",") + (ids ? "|" + [...ids].sort().join(",") : "");
          const visit = fixedVisits.get(key) ?? 0;
          const level = want[visit % want.length];
          const q = generated(eligible(level), level);
          if (q) {
            fixedVisits.set(key, visit + 1);
            it = fromQuestion(code, "fixed", q);
          }
        } else if (!ids) {
          const r = realQuestion(code, u);
          if (r) it = fromReal(code, "fixed", r);
        }
        if (it) { turns[code] = ++turn; return mixed ? mixedServed(it) : served(it); }
      }
      return { kind: "none", why: "nothing to practise in this scope yet" };
    }

    // A dice roll is optional generated practice, not a review or a missed answer.
    // Keep exact fixed bands and use each unit's appropriate level in Adaptive.
    const isChallenge = levels => levels?.length === 1 && levels[0] === 5;
    function challengeGenerators(scope, types, allow = () => true) {
      const selected = new Set(scope);
      return E.generators({ course, level: 5 }).filter(g => g.syllabus.length && allow(g.syllabus[0]) &&
        g.syllabus.every(code => selected.has(code) && !types[code]));
    }
    function luckyPools(scope, { levels, types = {} } = {}) {
      if (isChallenge(levels)) {
        const pools = new Map();
        // Explicit Challenge is exploratory. One selected, type-compatible
        // assessed code is enough; adaptive scheduling stays strict below.
        const selected = new Set(scope.filter(code => stByCode.has(code)));
        for (const g of E.generators({ course, level: 5 })) {
          const code = g.syllabus.find(code => selected.has(code) && (!types[code] || types[code].includes(g.type)));
          if (!code) continue;
          if (!pools.has(code)) pools.set(code, new Map([[5, []]]));
          pools.get(code).get(5).push(g);
        }
        return pools;
      }
      const units = me.state.courses[course]?.units || {};
      return new Map([...new Set(scope)].filter(code => stByCode.has(code)).flatMap(code => {
        const byLevel = new Map();
        for (let l = cfg.minLevel; l <= cfg.maxLevel; l++) {
          if (levels?.length && !levels.includes(l)) continue;
          const pool = gens(code, l, types[code]);
          if (pool.length) byLevel.set(l, pool);
        }
        const choices = [...byLevel.keys()];
        if (!choices.length) return [];
        if (!levels?.length) {
          const u = units[code], at = u?.level ?? cfg.startLevel;
          const top = choices.filter((l) => l >= 3);
          if (u?.rung === "exam" && top.length) return [[code, new Map(top.map((l) => [l, byLevel.get(l)]))]];
          const l = u?.rung === "exam" ? choices.at(-1) : choices.includes(at) ? at
            : types[code] ? nearest(choices, at) : choices.find(l => l >= at) ?? choices.at(-1);
          return [[code, new Map([[l, byLevel.get(l)]])]];
        }
        return [[code, byLevel]];
      }));
    }
    me.luckyAvailable = (scope, opts) => luckyPools(scope, opts).size > 0;
    me.pickLucky = function (scope, opts = {}) {
      const pools = luckyPools(scope, opts), codes = [...pools.keys()];
      const mixed = Boolean(opts.mixUnits && codes.length > 1);
      const band = opts.levels?.length ? "fixed:" + opts.levels.join(",") : "adaptive";
      for (const code of mixed ? mixedOrder(codes, band) : codes) {
        const rank = level => E.hash(`lucky|${me.state.salt}|${me.state.nextSeed}|${level}`);
        const levels = [...pools.get(code)].sort(([a], [b]) => rank(a) - rank(b));
        // Ways of asking that did not come up lately first, at any of the levels.
        const recent = recentForms(cfg.recentForms), fresh = levels.map(([l, pool]) => [l, pool.filter((g) => !recent.has(g.id))]);
        for (const [level, pool] of [...fresh, ...levels]) {
          const q = generated(pool, level, opts.avoid);
          if (!q) continue;
          const it = { course, unit: code, reason: "fixed", kind: "generated", level, request: q.request, question: q, type: q.type };
          return mixed ? mixedServed(it) : served(it);
        }
      }
      return { kind: "none", why: "no fresh generated question in these filters" };
    };

    // The next thing to ask within a scope (a list of the course's syllabus codes). Returns an item:
    //   {kind: "generated", unit, level, reason, request, question, ...}
    //   {kind: "real", unit, level: "exam", reason, questionId, marks}
    //   {kind: "none", why}
    // reason is one of new, progress, refresh, review, exam, synoptic, real-only, fixed.
    // opts.levels ([1, 2]) asks for fixed-level practice: questions at those levels, mixed over the
    // scope, whatever the student's own level is. Those answers are logged and change no level.
    // opts.mixUnits shuffles the page’s selected subtopics, without changing how answers are marked.
    // opts.types ({"2.7": ["fn-discriminant", ...]}) narrows a subtopic to some of its question types
    // (see typesOf): its generated questions then come from those types only, at the student's
    // level or the nearest level those types have. Real questions (a subtopic without generators,
    // the exam rung, reviews) are not narrowed: they cover the whole subtopic.
    me.next = function (scope, opts) {
      narrow = narrowing(opts && opts.types, isChallenge(opts?.levels));
      const codes = [...new Set(scope || [])];
      // Level 5 is an opt-in fixed band. Never substitute easier or real exam questions.
      if (isChallenge(opts?.levels)) return me.pickLucky(codes, { ...opts, types: narrow });
      const c = cs(), t = now();
      const usable = codes.filter((code) => levelsOf(code).length || (real[code] || []).length);
      if (!usable.length) return { kind: "none", why: codes.length ? "nothing to practise in this scope yet" : "empty scope" };
      // Only fixed sessions can narrow by registered generator ID. An explicit
      // empty list is empty; it must not fall through to a different or real question.
      const mixed = Boolean(opts?.mixUnits && usable.length > 1);
      if (opts?.mixUnits && !mixed) { mix.key = ""; mix.last = usable[0]; }
      if (opts && Array.isArray(opts.levels) && opts.levels.length) return fixed(usable, opts.levels, opts.generatorIdsByCode || {}, mixed);
      const mixedCandidates = mixed ? mixedOrder(usable, "adaptive") : null;
      // Reviews and synoptic items still get priority, but a Skip must not let
      // an unchanged due date or counter jump the same area back to the front.
      const canPrioritize = code => !mixed || (!mix.used.has(code) && code !== mix.last);
      const st = (code) => c.units[code];
      const started = (code) => st(code) && st(code).started;
      const examReady = (code) => L.masteryRank(st(code)) >= 5;
      const atExam = (code) => examReady(code) && st(code).rung === "exam";
      const due = usable.filter((code) => atExam(code) && st(code).nextReview !== null && st(code).nextReview <= t)
        .sort((a, b) => st(a).nextReview - st(b).nextReview);
      const inProgress = usable.filter((code) => started(code) && !atExam(code)).sort((a, b) => st(a).lastSeen - st(b).lastSeen);
      const unstarted = usable.filter((code) => !started(code));
      const work = inProgress.length + unstarted.length;
      if (due.length && (!work || c.sinceReview >= cfg.reviewEvery)) {
        const code = mixed ? mixedCandidates.find(code => due.includes(code) && canPrioritize(code)) : due[0];
        const it = code && build(code, "review");
        if (it) return mixed ? mixedServed(it) : served(it);
      }
      // A relevant Challenge can appear even while other selected topics are still developing.
      // The visible rank controls access; the scheduling rung may temporarily suggest recovery.
      // Each component must be Exam Ready; reviews and the shuffle still take priority.
      if (!c.challengeOffered || c.sinceSynoptic >= cfg.synopticEvery) {
        const eligible = challengeGenerators(usable.filter(examReady), narrow, canPrioritize);
        const others = eligible.filter((g) => g.id !== c.lastChallenge);
        const pool = others.length || c.sinceSynoptic >= cfg.sameChallengeEvery ? (others.length ? others : eligible) : [];
        const q = generated(pool, 5);
        if (q) {
          c.lastChallenge = q.generator;
          c.challengeOffered = true;
          c.sinceSynoptic = 0; // reset when served, so Skip does not immediately offer another
          const it = fromQuestion(q.syllabus[0], "synoptic", q);
          return mixed ? mixedServed(it) : served(it);
        }
      }
      if (work && mixed) {
        for (const code of mixedCandidates) {
          const it = build(code);
          if (it) return mixedServed(it);
        }
      }
      if (work && !mixed) {
        const cands = unstarted.slice(0, Math.max(0, cfg.activeUnits - inProgress.length)).concat(inProgress);
        let fallback = null;
        for (const code of cands) {
          const it = build(code);
          if (!it) continue;
          if (it.kind === "real" || it.type !== c.lastType) return served(it);
          fallback = fallback || it;
        }
        if (fallback) return served(fallback);
      }
      // Everything in scope is at the exam rung and nothing is due.
      const exam = usable.filter(atExam).sort((a, b) => st(a).lastSeen - st(b).lastSeen);
      for (const code of mixed ? mixedCandidates.filter(atExam) : exam) {
        const it = build(code, "exam");
        if (it) return mixed ? mixedServed(it) : served(it);
      }
      return { kind: "none", why: "nothing to practise in this scope yet" };
    };

    function change(code, kind, vars) {
      const key = kind === "review-passed" && vars.days === null ? "review-complete" : kind;
      return Object.assign({ unit: code, kind, message: fill(cfg.messages[key] || "", Object.assign({ title: lower(titleOf(code)) }, vars)) }, vars);
    }
    function toExam(code, u, t) {
      const from = u.level;
      u.rung = "exam"; u.recent = []; u.reviewStage = 0; u.nextReview = t + cfg.reviewDays[0] * DAY;
      return change(code, "exam-reached", { from, to: "exam" });
    }
    function toTop(code, u, kind, types) {
      const ls = levelsOf(code, types);
      u.recent = []; u.reviewStage = 0;
      if (!ls.length) { u.nextReview = now() + cfg.reviewDays[0] * DAY; return change(code, kind, { from: "exam", to: "exam" }); }
      u.rung = "generated"; u.level = ls[ls.length - 1]; u.nextReview = null;
      return change(code, kind, { from: "exam", to: u.level });
    }

    function noteMastery(it, ok) {
      if (it.reason === "refresh" || it.level === 0) return [];
      const q = it.question, challenge = Boolean(q && q.level === 5);
      // A tagged extension question can demonstrate success across its units, but a
      // whole-question miss cannot establish failure in each individual subtopic.
      const scope = challenge && ok ? new Set([it.unit, ...q.syllabus]) : [it.unit];
      // On the exam rung an exam-level exercise stands where a past-paper question would, and counts like one.
      const atExam = (it.reason === "exam" || it.reason === "review") && Number(it.level) >= 3;
      const difficulty = challenge ? 6 : it.level === "exam" || atExam ? 5 : Number(it.level);
      if (!(difficulty >= 1 && difficulty <= 6)) return [];
      return [...scope].map(code => {
        const u = unit(code, true);
        const from = L.masteryRank(u) || u.level || 1;
        const scored = L.masteryEvidence(u.mastery || {rank: from}, {correct: ok, difficulty, form: q?.type, challenge});
        u.mastery = scored.state;
        return {unit: code, from, to: scored.state.rank, delta: scored.delta};
      });
    }
    function applyMasteryRung(u, entry, t) {
      if (!entry || entry.from === entry.to) return;
      if (entry.from < 5 && entry.to >= 5) {
        u.rung = "exam"; u.recent = []; u.refresh = null;
        if (u.nextReview == null && !u.reviewStage) u.nextReview = t + cfg.reviewDays[0] * DAY;
      } else if (entry.from >= 5 && entry.to < 5) {
        u.rung = "generated"; u.recent = [];
      }
    }

    // Records the answer to an item from next(). result: {correct, selfMarked, timeMs}.
    // Returns {change, saved}: change is null or {unit, kind, from, to, message}, where kind is
    // up, down, stay, exam-reached, refresh-start, refresh-done, review-passed, review-missed, exam-down.
    me.record = function (it, result) {
      const c = cs(), t = now(), ok = Boolean(result && result.correct);
      const code = it.unit, u = unit(code, true), q = it.question;
      const alreadyMarked = q && (c.seen[q.generator] || []).includes(E.signature(q));
      // The levels this subtopic moves along: those of the chosen types when the item was narrowed.
      const sel = it.types ? narrowing({ [code]: it.types })[code] : undefined;
      me.state.attempts.push({
        t, course, unit: code, reason: it.reason, level: it.level, correct: ok, self: Boolean(result && result.selfMarked), ms: (result && result.timeMs) || null,
        type: it.type || null, generator: q ? q.generator : null, skills: q ? q.skills : [], request: it.request || null, seed: q ? q.seed : null, real: it.questionId || null,
      });
      if (me.state.attempts.length > cfg.attemptCap) me.state.attempts.splice(0, me.state.attempts.length - cfg.attemptCap);
      if (q) {
        const seen = (c.seen[q.generator] = c.seen[q.generator] || []);
        seen.push(E.signature(q));
        if (seen.length > cfg.seenCap) seen.splice(0, seen.length - cfg.seenCap);
        c.lastType = q.type;
      } else {
        c.lastType = null;
        if (!u.realSeen.includes(it.questionId)) u.realSeen.push(it.questionId);
      }
      const mastery = alreadyMarked && ok ? [] : noteMastery(it, ok);
      if (it.reason === "fixed") {
        // Manual difficulty still controls what is served. Marked answers supply weighted evidence.
        u.lastSeen = t; u.attempts++; if (ok) u.correct++;
        for (const row of mastery) applyMasteryRung(unit(row.unit, false), row, t);
        return { change: null, mastery, saved: store.save(me.state) };
      }
      u.started = true; u.lastSeen = t; u.attempts++; if (ok) u.correct++;
      c.sinceReview = it.reason === "review" ? 0 : c.sinceReview + 1;
      if (it.reason !== "synoptic") c.sinceSynoptic = (c.sinceSynoptic || 0) + 1;
      let ch = null;
      if (it.reason === "refresh" && u.refresh) {
        const cur = u.refresh.items.find((x) => x.kind === it.refreshItem.kind && x.id === it.refreshItem.id);
        if (cur) {
          cur.streak = ok ? cur.streak + 1 : 0;
          if (cur.streak >= cfg.refreshStreak) u.refresh.items.splice(u.refresh.items.indexOf(cur), 1);
        }
        if (ok) u.refresh.right = (u.refresh.right || 0) + 1;
        if (!u.refresh.items.length || u.refresh.right >= cfg.refreshRight) {
          u.refresh = null; u.recent = [];
          const ls = levelsOf(code, sel);
          u.level = ls[0];
          ch = change(code, "refresh-done", { from: "refresh", to: u.level });
        }
      } else if (it.reason === "review") {
        if (ok) {
          u.reviewStage++;
          const days = u.reviewStage < cfg.reviewDays.length ? cfg.reviewDays[u.reviewStage] : null;
          u.nextReview = days === null ? null : t + days * DAY;
          ch = change(code, "review-passed", { from: "exam", to: "exam", days });
        } else ch = toTop(code, u, "review-missed", sel);
      } else if (it.reason === "exam") {
        u.recent.push(ok ? 1 : 0);
        if (u.recent.slice(-cfg.downWindow).filter((r) => !r).length >= cfg.downWrong) ch = toTop(code, u, "exam-down", sel);
      } else if (it.reason === "new" || it.reason === "progress") {
        u.last = ok ? 1 : 0;
        // A miss on a harder borrowed question, or a right answer on an easier one, says nothing
        // about the student's own level, so it does not count towards moving down or up.
        const telling = ok ? it.level >= u.level : it.level <= u.level;
        if (telling) u.recent.push(ok ? 1 : 0);
        const ls = levelsOf(code, sel), last = u.recent.slice(-cfg.downWindow);
        if (!telling) { /* no change */ }
        else if (u.recent.length >= cfg.upStreak && u.recent.slice(-cfg.upStreak).every(Boolean)) {
          const up = ls.find((l) => l > u.level);
          if (u.refresh) { u.refresh = null; u.recent = []; u.level = ls[0]; ch = change(code, "refresh-done", { from: "refresh", to: u.level }); } // two right on the subtopic itself: no refresher needed
          else if (up === undefined) ch = toExam(code, u, t);
          else { ch = change(code, "up", { from: u.level, to: up }); u.level = up; u.recent = []; }
        } else if (last.filter((r) => !r).length >= cfg.downWrong) {
          const below = ls.filter((l) => l < u.level);
          if (below.length) { const to = below[below.length - 1]; ch = change(code, "down", { from: u.level, to }); u.level = to; u.recent = []; }
          else {
            const items = longestAgo(prerequisites(code));
            u.recent = [];
            if (u.refresh) ch = change(code, "stay", { from: u.level, to: u.level }); // already refreshing
            else if (items.length) {
              u.refresh = { items };
              ch = change(code, "refresh-start", { from: u.level, to: "refresh", names: firstNames(items) });
            } else ch = change(code, "stay", { from: u.level, to: u.level });
          }
        }
      }
      else if (it.reason === "real-only") {
        // A subtopic with no generator yet: two past-paper questions right in a row and it rests
        // until its first review, so it does not crowd out the rest of the scope.
        u.recent.push(ok ? 1 : 0);
        if (u.recent.length >= cfg.upStreak && u.recent.slice(-cfg.upStreak).every(Boolean)) {
          u.rung = "exam"; u.recent = []; u.reviewStage = 0; u.nextReview = t + cfg.reviewDays[0] * DAY;
          ch = change(code, "real-secure", { from: "real", to: "exam", days: cfg.reviewDays[0] });
        }
      }
      for (const row of mastery) applyMasteryRung(unit(row.unit, false), row, t);
      // The old retry/review machinery remains; its placement messages must not
      // claim a rank change unless the weighted evidence actually changed that rank.
      if (ch && (ch.kind === "up" || ch.kind === "down" || ch.kind === "exam-reached")) ch = null;
      if (ch && (ch.kind === "review-missed" || ch.kind === "exam-down")) {
        ch.message = ch.to === "exam" ? "Try another exam-level question to check this skill."
          : "Adapt will mix in some targeted practice on this skill.";
      }
      if (u.recent.length > 12) u.recent.splice(0, u.recent.length - 12);
      const saved = store.save(me.state);
      return { change: ch, mastery, saved };
    };
    // The plain-words line for a change returned by record() ("" when nothing changed).
    me.explain = (ch) => (ch ? ch.message : "");

    // Where the student is in each subtopic of a scope:
    // [{code, title, status, level, attempts, correct, nextReview, reviewDue, levels, hasReal, next}]
    // status: not-started, level, refresh, exam, review-due, real-only, unavailable.
    me.summary = function (scope) {
      const c = cs(), t = now();
      return [...new Set(scope || [])].map((code) => {
        const u = c.units[code], levels = levelsOf(code), hasReal = (real[code] || []).length > 0;
        const milestone = L.masteryRank(u);
        const row = { code, title: titleOf(code), status: "not-started", level: null, milestone, attempts: u ? u.attempts : 0, correct: u ? u.correct : 0,
          nextReview: u ? u.nextReview : null, reviewDue: false, levels, hasReal, next: "" };
        if (!levels.length && !hasReal) { row.status = "unavailable"; row.next = "Nothing to practise here yet."; return row; }
        if (!levels.length) {
          row.status = "real-only";
          row.reviewDue = Boolean(u && u.rung === "exam" && u.nextReview !== null && u.nextReview <= t);
          row.next = !u || !u.started ? "Start with the shortest past-paper questions."
            : u.rung !== "exam" ? "Keep working through the past-paper questions. Two right in a row and it rests."
            : row.reviewDue ? "A review question is due."
            : u.nextReview !== null ? `Secure for now. Next check in ${Math.max(1, Math.ceil((u.nextReview - t) / DAY))} day(s).` : "Secure.";
          return row;
        }
        if (!u || (!u.started && !u.mastery)) { row.next = `Start at level ${levels.find((l) => l >= cfg.startLevel) || levels[levels.length - 1]}.`; return row; }
        row.level = u.rung === "exam" && milestone >= 5 ? "exam" : u.mastery ? Math.min(milestone, cfg.maxLevel) : u.level;
        if (u.refresh && u.refresh.items.length) { row.status = "refresh"; row.next = `Refresh ${firstNames(u.refresh.items)}, then return at level ${levels[0]}.`; }
        else if (row.level === "exam") {
          row.reviewDue = u.nextReview !== null && u.nextReview <= t;
          row.status = row.reviewDue ? "review-due" : "exam";
          row.next = row.reviewDue ? "A review question is due." : u.nextReview !== null ? `Exam-level questions. Next check in ${Math.max(1, Math.ceil((u.nextReview - t) / DAY))} day(s).` : "Secure. Keep sharp with exam-level questions.";
        } else {
          row.status = "level";
          row.next = milestone >= 5 ? "Adapt mixes targeted practice with any matching Challenges." : "Keep building consistency on this topic.";
        }
        return row;
      });
    };

    // Recognition credit from the Question Dissector: the student named what a question part
    // assesses without solving it. It counts toward the subtopic's rank only below
    // cfg.recogniseCap; from there up it adds nothing, because only doing the mathematics shows
    // more. It is never a miss, never an attempt, and never touches the level streaks or reviews.
    // Returns {unit, from, to, score, need, capped} or null for a code this course does not have.
    me.recognise = function (code) {
      if (!stByCode.has(code)) return null;
      const u = unit(code, true), from = L.masteryRank(u) || u.level || 1;
      if (from >= cfg.recogniseCap) return { unit: code, from, to: from, score: 0, need: L.MASTERY.rise, capped: true };
      const old = u.mastery || { rank: from };
      const score = Math.min(100, (old.score || 0) + cfg.recogniseWin), up = score >= L.MASTERY.rise;
      u.mastery = up ? { rank: from + 1, score: 0, wins: 0, misses: 0, forms: [] }
        : { rank: from, score, wins: old.wins || 0, misses: old.misses || 0, forms: old.forms || [] };
      const saved = store.save(me.state);
      return { unit: code, from, to: u.mastery.rank, score: u.mastery.score, need: L.MASTERY.rise, capped: u.mastery.rank >= cfg.recogniseCap, saved };
    };
    // Whether recognition has nothing more to add for a subtopic (its rank is at the cap or above).
    me.recognised = (code) => { const u = cs().units[code]; return Boolean(u) && (L.masteryRank(u) || u.level || 1) >= cfg.recogniseCap; };

    me.save = () => store.save(me.state);
    me.exportJSON = () => L.exportProgress(me.state, now());
    // Replaces progress with an exported file. The save being replaced is kept under another key.
    me.importJSON = function (text) {
      const state = L.importProgress(text);
      const keptAs = store.keepAside("before_import");
      me.state = state;
      store.save(me.state);
      return { keptAs };
    };
    // Starts again. The old save is kept under another key, never deleted.
    me.reset = function () {
      const keptAs = store.keepAside("before_reset");
      me.state = L.newState(now());
      store.save(me.state);
      return { keptAs };
    };
    // Starts this course again and leaves the other courses alone. The old save is kept aside.
    me.resetCourse = function () {
      const keptAs = store.keepAside("before_reset");
      delete me.state.courses[course];
      me.state.attempts = me.state.attempts.filter((a) => a.course !== course);
      store.save(me.state);
      return { keptAs };
    };
    return me;
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
