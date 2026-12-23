/* practice.js — the Practice page (#35).
   Built on the practice engine (assets/js/engine/, see docs/practice-engine.md):
   - Course: Practice follows the course chosen in the top bar (AA SL, AA HL, AI SL, AI HL). Scope,
     progress and worksheets are per course. Generators are written once and offered in every
     course whose syllabus holds their statements; a subtopic with no generator in a course is
     practised with that course's real past-paper questions.
   - Scope: "What's the test on?" Tick whole topics or single subtopics, or open a shared link such as
     practice.html?course=ai-hl&scope=3.2,3.4,3.5&title=Unit%20test
     Questions are mixed across everything ticked. During a session a subtopic can be removed with
     one click, and more can be added without losing the question on screen.
   - Question types: a subtopic row opens to the question types it can be practised with (2.7: solving
     by factorising, the discriminant, ...). Unticking some narrows that subtopic to the rest. The
     state is the scope (a list of codes) plus, for narrowed subtopics only, the chosen type ids:
     state.types, saved per course, carried in the link as types=2.7:id+id;3.4:id and handed to the
     engine as {code: [typeIds]} (learner.next and QBEngine.worksheet do the narrowing).
   - Level: "Adapt to me" moves the level with the student. A fixed range (levels 1-2, 2-3, 3-4)
     serves that difficulty whatever the student's rank; marked answers still count towards mastery.
   - Session: one question at a time, checked by typed number, multiple choice or pick-the-graph;
     longer written parts are self-marked against the worked solution.
   - Progress: where each subtopic stands, with export and import (the file holds every course).
   - Print a worksheet: a generated set with an answer key of worked solutions.
*/
(function () {
  'use strict';

  const E = window.QBEngine;
  const TYPES = window.QB_TYPES;
  const LOAD = window.QB_PRACTICE_LOAD;
  const CALC = window.QBPracticeCalculator;
  const FORMULAS = window.QBPracticeFormulas;
  const app = document.getElementById('app');
  if (!E || !TYPES || !LOAD) { app.textContent = 'Practice could not load. Run node scripts/build.mjs.'; return; }
  const practiceContent = document.createElement('div');
  practiceContent.className = 'practice-content';
  practiceContent.append(loadingNote());
  app.replaceChildren(practiceContent);
  const formulaPanel = FORMULAS?.mount(app, mx);

  const L = E.learner;
  const SCOPE_KEY = 'qb-practice-scope';
  const TYPES_KEY = 'qb-practice-types';   // {course: {code: [typeIds]}}, narrowed subtopics only
  const HOME = TYPES.course || 'aa-sl';
  const base = document.body.dataset.base || './';
  const natural = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';   // option letters: some questions have more than six
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  E.useCatalogue(TYPES);

  const MIXES = {
    easy: ['Building up (levels 1 and 2)', { 1: 1, 2: 2 }],
    mixed: ['Mixed (levels 2 and 3)', { 2: 1, 3: 1 }],
    exam: ['Exam level (levels 3 and 4)', { 3: 1, 4: 1 }],
    all: ['Core mix (levels 1 to 4)', { 1: 1, 2: 2, 3: 2, 4: 1 }],
    challenge: ['Challenge only (level 5)', { 5: 1 }],
    full: ['All levels (levels 1 to 5)', { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }],
  };
  // The level a student asks for in a session. Fixed ranges do not change the question band selected by the student.
  const MODES = {
    adapt: ['Adapt to me', null],
    easy: ['Easier (levels 1–2)', [1, 2]],
    mid: ['Middle (levels 2–3)', [2, 3]],
    exam: ['Exam level (levels 3–4)', [3, 4]],
    challenge: ['Challenge (level 5)', [5]],
  };

  // ── courses ──────────────────────────────────────────────────────────────
  // One learner per course over one saved state, so switching course never works on a stale copy.
  const store = L.createStore();
  // Refreshing or reopening Practice must not replay all unmarked draws from the last saved attempt.
  const seedNonce = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  const learners = new Map();
  let firstLoad = null;
  function learnerFor(course) {
    if (!learners.has(course)) {
      const any = learners.values().next().value;
      const lr = L.createLearner({ course, catalogue: TYPES, store, seedNonce, state: any ? any.state : undefined });
      if (!firstLoad) firstLoad = lr.loadStatus;
      learners.set(course, lr);
    }
    return learners.get(course);
  }
  const courseIds = Object.keys(TYPES.statements || {});
  const validCourse = id => (courseIds.includes(id) ? id : HOME);
  let C = null;   // everything about the course being practised
  function courseContext(id) {
    const statements = TYPES.statements[id] || [];
    const info = (TYPES.courses && TYPES.courses[id]) || { id, short: id.toUpperCase().replace('-', ' '), papers: [] };
    const learner = learnerFor(id);
    const typeLists = new Map();
    return {
      // the question types a subtopic has generators for: [{id, name, generators, levels}]
      typesOf: code => {
        const include = includeChallengeTypes(), key = code + (include ? ':challenge' : ':regular');
        if (!typeLists.has(key)) typeLists.set(key, learner.typesOf(code, include));
        return typeLists.get(key);
      },
      id, info, short: info.short, statements, learner,
      byCode: new Map(statements.map(s => [s.code, s])),
      topics: [...new Set(statements.map(s => String(s.topic)))],
      real: L.realIndex(TYPES, id),
      strict: E.hasNoCalculatorPaper(id),
      // generated practice exists at one of the levels a student climbs
      generated: code => learner.levelsOf(code).length > 0,
    };
  }
  const topicName = t => (TYPES.topics && TYPES.topics[t]) || `Topic ${t}`;
  const pickable = code => C.generated(code) || (C.real[code] || []).length > 0;

  // ── state ────────────────────────────────────────────────────────────────
  const params = new URLSearchParams(location.search);
  // Only the same-origin explainer pane is scoped and filter-free.
  // Normal links (including the explainer's same-tab/new-tab links) stay full Practice.
  const explainerPane = (() => {
    try { return params.get('embed') === 'explainer' && window.parent !== window && window.parent.location.origin === location.origin; }
    catch (_) { return false; }
  })();
  // A scope link without a course is from when Practice was AA SL only.
  if (params.get('scope') && !params.get('course') && window.QB_COURSE && window.QB_COURSE.get() !== HOME) window.QB_COURSE.set(HOME);
  function savedScopes() {
    try {
      const v = JSON.parse(localStorage.getItem(SCOPE_KEY) || '{}');
      if (Array.isArray(v)) return { [HOME]: v };   // the first format: one list, AA SL
      return v && typeof v === 'object' ? v : {};
    } catch (_) { return {}; }
  }
  function savedTypes() {
    try {
      const v = JSON.parse(localStorage.getItem(TYPES_KEY) || '{}');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (_) { return {}; }
  }
  // The link form of a type choice: "2.7:fn-discriminant+fn-solve-quadratic;3.4:t3-sine-rule".
  // A "+" in a query string reads back as a space, so both separate the ids.
  function parseTypes(text) {
    const out = {};
    for (const piece of String(text || '').split(';')) {
      const i = piece.indexOf(':');
      if (i > 0) out[piece.slice(0, i).trim()] = piece.slice(i + 1).split(/[+ ]/).filter(Boolean);
    }
    return out;
  }
  function includeChallengeTypes() {
    return state.tab === 'worksheet' ? Boolean(MIXES[state.ws.mix][1][5]) : state.mode === 'challenge';
  }
  // The chosen types as the engine takes them, {code: [typeIds]}: narrowed subtopics of the scope only.
  function typesOpt() {
    const out = {};
    for (const [code, ids] of state.types) if (state.scope.has(code)) out[code] = [...ids];
    return C.learner.narrowing(out, includeChallengeTypes());
  }
  function setTypes(obj) {
    state.types = new Map(Object.entries(C.learner.narrowing(obj || {}, includeChallengeTypes())).filter(([code]) => state.scope.has(code)).map(([code, ids]) => [code, new Set(ids)]));
    state.openTypes = new Set(state.types.keys());
  }
  const state = {
    tab: !explainerPane && params.get('ws') ? 'worksheet' : 'practice',
    scope: new Set(), types: new Map(), openTypes: new Set(), title: '', autoStart: false, plan: null, itemTitle: '', filterNotice: '', mode: 'adapt', filter: '', closed: new Set(),
    item: null, itemMode: null, question: null, extra: false, responses: {}, results: null, selfLeft: 0, change: null, startedAt: 0,
    showMs: false, realImages: null, hint: '', note: '',
    ws: parseWs(params.get('ws')), sheet: null,
  };
  function parseWs(text) {
    const [count, mix, seed, space, challengeScope, version] = String(text || '').split(',');
    return { count: [5, 10, 15, 20].includes(+count) ? +count : 10, mix: MIXES[mix] ? mix : 'mixed', seed: Math.max(1, parseInt(seed, 10) || 1), space: ['none', 'extra'].includes(space) ? space : 'standard', challengeScope: challengeScope === 'related' ? 'related' : 'strict', selectionVersion: !text || version === 'v2' ? 2 : 1 };
  }
  function serializeWs(ws) {
    const base = `${ws.count},${ws.mix},${ws.seed},${ws.space}`;
    if (ws.selectionVersion === 2) return `${base},${ws.challengeScope},v2`;
    return base + (ws.challengeScope === 'related' ? ',related' : '');
  }
  function clearQuestion() {
    Object.assign(state, { item: null, itemMode: null, question: null, extra: false, responses: {}, results: null, selfLeft: 0, change: null, showMs: false, realImages: null, hint: '', plan: null, itemTitle: '', filterNotice: '' });
  }
  // Switches the page to a course: its syllabus, its learner, and the scope last used for it.
  function useCourse(id, link) {
    C = courseContext(validCourse(id));
    const fromLink = link ? (link.get('scope') || '').split(',').filter(c => C.byCode.has(c)) : [];
    const saved = (savedScopes()[C.id] || []).filter(c => C.byCode.has(c));
    state.scope = new Set(explainerPane || fromLink.length ? fromLink : saved);
    state.mode = explainerPane ? 'focused' : link && MODES[link.get('level')] ? link.get('level') : 'adapt';
    setTypes(explainerPane ? {} : fromLink.length ? parseTypes(link.get('types')) : savedTypes()[C.id]);
    state.title = fromLink.length ? (link.get('title') || '') : '';
    state.autoStart = Boolean(fromLink.length);
    state.filter = ''; state.closed = new Set(C.topics.filter(t => !scopeList().some(c => c.split('.')[0] === t))); state.sheet = null; state.note = '';
    clearQuestion();
  }

  // ── small helpers ────────────────────────────────────────────────────────
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'value') n.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'open' || k === 'hidden' || k === 'indeterminate' || k === 'selected') n[k] = Boolean(v);
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false && kid !== '') n.append(kid);
    return n;
  }
  // Browsers may break a line between maths and the punctuation after it. Keep the last
  // unbreakable piece of the maths and the punctuation in one box; the rest may still wrap.
  function gluedMark(maths, mark) {
    const last = [...maths.querySelectorAll('.katex-html > .base')].pop();
    if (!last) return mark;
    const box = document.createElement('span');
    box.className = 'mx-end';
    box.innerHTML = '<span class="katex"><span class="katex-html" aria-hidden="true"></span></span>';
    box.querySelector('.katex-html').append(last);
    box.append(mark);
    return box;
  }
  // Engine strings are plain text with inline maths in $...$.
  function mx(str, tag) {
    const node = document.createElement(tag || 'span');
    for (const seg of E.segments(String(str == null ? '' : str))) {
      if (!seg.math) {
        const mark = node.lastElementChild && /^[.,;:?!)%]+/.exec(seg.text)?.[0];
        if (mark) node.append(gluedMark(node.lastElementChild, mark));
        node.append(seg.text.slice(mark ? mark.length : 0));
        continue;
      }
      const m = document.createElement('span');
      if (window.katex) {
        try { m.innerHTML = window.katex.renderToString(seg.text, { throwOnError: false }); } catch (_) { m.textContent = seg.text; }
      } else m.textContent = seg.text;
      node.append(m);
    }
    return node;
  }
  const chip = code => h('span', { class: `st c${String(code).split('.')[0]}`, text: code, title: C.byCode.get(code)?.title || '' });
  const scopeList = () => [...state.scope].sort(natural);
  // The page's address for this scope. The type choice is written unescaped: it only holds codes and ids.
  function query(extra) {
    const p = new URLSearchParams();
    p.set('course', C.id);
    if (state.scope.size) p.set('scope', scopeList().join(','));
    const types = Object.entries(typesOpt()).map(([code, ids]) => `${code}:${ids.join('+')}`).join(';');
    if (state.title) p.set('title', state.title);
    if (state.mode !== 'adapt') p.set('level', state.mode);
    for (const [k, v] of Object.entries(extra || {})) p.set(k, v);
    return p.toString().replace(/%2C/g, ',') + (types ? `&types=${types}` : '');
  }
  const scopeLink = extra => `${location.origin}${location.pathname}?${query(extra)}`;
  function saveScope() {
    if(explainerPane) return;
    try {
      localStorage.setItem(SCOPE_KEY, JSON.stringify(Object.assign(savedScopes(), { [C.id]: scopeList() })));
      localStorage.setItem(TYPES_KEY, JSON.stringify(Object.assign(savedTypes(), { [C.id]: typesOpt() })));
    } catch (_) {}
    history.replaceState(null, '', `${location.pathname}?${query()}`);
  }
  // The question type's name, as the list of question types shows it.
  const typeName = q => TYPES.types.find(t => t.id === q.type)?.name || q.title;
  // A subtopic narrowed to some of its question types: "2 of 5 types", and their names.
  const narrowed = code => {
    if (!state.scope.has(code) || !state.types.has(code)) return null;
    const selected = state.types.get(code), available = C.typesOf(code);
    const active = available.filter(t => selected.has(t.id));
    return active.length && active.length < available.length ? new Set(active.map(t => t.id)) : null;
  };
  const typeCount = code => { const sel = narrowed(code); return sel ? `${sel.size} of ${C.typesOf(code).length} types` : ''; };
  const typeNames = code => { const sel = narrowed(code); return sel ? C.typesOf(code).filter(t => sel.has(t.id)).map(t => t.name) : []; };
  const pickText = code => (narrowed(code) ? `${code} · ${typeCount(code)}` : code);
  const pickTitle = code => `${code} ${C.byCode.get(code)?.title || ''}${narrowed(code) ? `: only ${typeNames(code).join('; ')}` : ''}`;
  function narrowNote() {
    const codes = scopeList().filter(narrowed);
    if (!codes.length) return null;
    return `Narrowed to some question types: ${codes.map(c => `${c} (${typeNames(c).join('; ')})`).join(', ')}. Exam questions and reviews cover the whole subtopic.`;
  }
  const levelsText = ls => (ls.length === 1 && ls[0] === 5 ? 'Challenge' : ls.length === 1 ? `level ${ls[0]}` : ls[ls.length - 1] - ls[0] === ls.length - 1 ? `levels ${ls[0]}–${ls[ls.length - 1]}` : `levels ${ls.join(', ')}`);
  // Fixed-level selection has no out-of-scope prerequisite detours.
  const modeLevels = mode => mode === 'focused' ? [1, 2, 3, 4] : MODES[mode][1];
  const noMatchingQuestions = () => state.mode === 'challenge'
    ? 'No Challenge questions match. Try selecting a whole topic or choose Exam level.'
    : 'No questions match these filters. Change the selection or level.';
  // Some syllabus codes cover separate explainers. Match the taught
  // skills in the embed, while preserving all of that code in full Practice.
  const byLesson = {
    N12: { courses: ["ai-sl","ai-hl"], prefix: "AI-SL", code: "1.8", include: ["set-up-system", "solve-system"] },
    N24: { courses: ["ai-sl","ai-hl"], prefix: "AI-SL", code: "1.8", include: ["polynomial-equation", "select-roots"] },
    S03: { courses: ["aa-sl","aa-hl","ai-sl","ai-hl"], prefix: "SL", code: "4.3", exclude: ["constant-changes"] },
    S25: { courses: ["aa-sl","aa-hl","ai-sl","ai-hl"], prefix: "SL", code: "4.3", include: ["constant-changes"] },
    G11: { code: '3.13', include: ['scalar-product'], exclude: ['vector-product'] },
    G12: { code: '3.13', include: ['vector-product'] },
    G16: { code: '3.16', include: ['eulerian', 'hamiltonian'], exclude: ['chinese-postman'] },
    G17: { code: '3.16', include: ['kruskal', 'prim'], exclude: ['chinese-postman', 'tsp-upper-bound', 'tsp-lower-bound'] },
    G22: { code: '3.16', include: ['chinese-postman'] },
    G18: { code: '3.16', include: ['tsp-upper-bound', 'tsp-lower-bound'], exclude: [] },
    C25: { course: 'aa-hl', prefix: 'AHL', code: '5.19', exclude: ['series-from-de', 'recover-de-parameters'] },
    C31: { course: 'aa-hl', prefix: 'AHL', code: '5.19', include: ['series-from-de', 'recover-de-parameters'] },
  };
  const id = params.get('lesson');
  const lessonFocus = explainerPane && Object.hasOwn(byLesson, id) ? byLesson[id] : null;
  let focusPool;
  const generatorFocus = () => {
    if (!lessonFocus || !(lessonFocus.courses ?? [lessonFocus.course ?? 'ai-hl']).includes(C.id) || !state.scope.has(lessonFocus.code)) return {};
    const { code, include, exclude = [], prefix = 'AI-AHL' } = lessonFocus;
    const tagged = (g, key) => g.skills.includes(`${prefix}${code}.${key}`);
    return focusPool ??= { [code]: E.generators({course: C.id, syllabus: code, primary: true})
      .filter(g => (!include || include.some(k => tagged(g,k))) && !exclude.some(k => tagged(g,k))).map(g => g.id) };
  };
  const focusedAlternative = (unit,generator) => {
    const ids = generatorFocus()[unit];
    return !ids || ids.includes(generator);
  };
  const nextOpts = () => { const levels = modeLevels(state.mode); return Object.assign({ types: typesOpt(), generatorIdsByCode: generatorFocus(), mixUnits: !explainerPane }, levels ? { levels } : null); };
  const searchWords = () => state.filter.toLowerCase().split(/\s+/).filter(Boolean);
  const searchMatches = (words, label) => words.every(w => label.includes(w));
  let setLuckyEnabled;
  function luckyFilters() {
    const words = searchWords(), types = typesOpt();
    // The dice can sample the course before a student builds a session. This
    // is not a selection: ordinary Start/Next still use only the checked scope.
    const active = state.scope.size ? scopeList() : C.statements.map(sub => sub.code);
    const scope = active.filter(code => {
      const sub = C.byCode.get(code), own = `${code} ${sub.title}`.toLowerCase();
      if (searchMatches(words, own)) return true;
      const matches = C.typesOf(code).filter(t => (!types[code] || types[code].includes(t.id))
        && searchMatches(words, `${own} ${t.name.toLowerCase()}`));
      if (!matches.length) return false;
      types[code] = matches.map(t => t.id);
      return true;
    });
    return { scope, opts: { levels: modeLevels(state.mode), types, mixUnits: true } };
  }
  function syncLucky() {
    if (!setLuckyEnabled) return;
    if (state.tab !== 'practice') { setLuckyEnabled(false); return; }
    const { scope, opts } = luckyFilters();
    setLuckyEnabled(C.learner.luckyAvailable(scope, opts));
  }
  async function copy(text, btn) {
    const was = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Link copied'; }
    catch (_) { prompt('Copy this link', text); }
    setTimeout(() => { btn.textContent = was; }, 1600);
  }
  const svg = (graph, opts) => h('div', { class: 'graph', html: E.graph.toSVG(graph, opts || (graph.compact === true ? { width: 320, height: 240 } : { width: 420, height: 320 })), role: 'img', 'aria-label': graph.alt || 'Graph' });
  function tableOf(t) {
    return h('div', { class: 'tbl-wrap qtable-wrap' }, h('table', { class: 'tbl qtable' },
      h('thead', {}, h('tr', {}, ...t.head.map(c => h('th', { scope: 'col' }, mx(c))))),
      h('tbody', {}, ...t.rows.map(r => h('tr', {}, ...r.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: 'row' }, mx(c))))))));
  }
  // Real questions need the image lists in data.js, which is large; fetch it only when one comes up.
  let dataLoading = null;
  function loadData() {
    if (window.AASL_DATA) return Promise.resolve();
    if (!dataLoading) dataLoading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = base + 'assets/js/data.js'; s.onload = res; s.onerror = () => rej(new Error('Could not load the question bank.'));
      document.head.append(s);
    });
    return dataLoading;
  }
  const realQuestion = id => (window.AASL_DATA?.questions || []).find(q => q.id === id);
  window.QB_LOOKUP = realQuestion;
  // How a real question is titled in this course (an SL question can also sit in an HL paper).
  const realTitle = q => (q.appearances || []).find(a => a.course === C.id)?.title || q.title || '';

  // How many of these subtopics have generated questions; null when all of them do.
  function coverageNote(codes, chosen) {
    const n = codes.filter(C.generated).length;
    if (!codes.length || n === codes.length) return null;
    return chosen
      ? `${n} of the ${plural(codes.length, 'subtopic')} you chose ${n === 1 ? 'has' : 'have'} generated questions. The rest use real ${C.short} exam questions, which you mark yourself with the markscheme.`
      : `${C.short}: ${n} of ${codes.length} subtopics have generated questions so far. The rest use real ${C.short} exam questions, which you mark yourself with the markscheme.`;
  }
  const modeSelect = onchange => h('label', { class: 'mode-pick' }, h('span', { class: 'cap', text: 'Level' }),
    h('select', { class: 'select', 'aria-label': 'Level of the questions', onchange: e => onchange(e.target.value) },
      ...Object.entries(MODES).map(([k, [text]]) => h('option', { value: k, text, selected: k === state.mode }))));

  // ── render ───────────────────────────────────────────────────────────────
  const mobileFilters = matchMedia('(max-width: 860px)');
  let openFilters = () => {}, closeFilters = () => {}, updateFilterStatus = () => {}, updateRepeatChoices = () => {};
  const activeItem = () => Boolean(state.item && state.item.kind !== 'none');
  const plan = () => JSON.stringify([state.mode, scopeList().map(code => [code, [...(narrowed(code) || [])].sort()])]);
  function returnToScope() {
    state.tab = 'practice';
    state.autoStart = false;
    render();
    openFilters();
  }

  function render() {
    closeFilters(false);
    openFilters = () => {}; closeFilters = () => {}; updateFilterStatus = () => {}; updateRepeatChoices = () => {};
    const tab = (id, text) => h('button', { type: 'button', class: state.tab === id ? 'on' : '', role: 'tab', 'aria-selected': String(state.tab === id), text, onclick: () => { state.tab = id; render(); } });
    const onPractice = state.tab === 'practice';
    const body = onPractice ? practiceView() : state.tab === 'progress' ? progressView() : worksheetView();
    const filterButton = h('button', { class: 'btn ghost practice-filter-trigger', type: 'button', 'aria-haspopup': 'dialog',
      'aria-controls': 'practice-filter-dialog', 'aria-expanded': 'false', text: 'Filters', onclick: () => openFilters() });
    const pending = h('p', { class: 'practice-filter-status no-print', role: 'status', hidden: true });
    const drawerNotice = h('p', { class: 'practice-drawer-message', role: 'status', hidden: true });
    const main = h('main', { class: onPractice ? 'prac practice-work' : 'prac' },
      !explainerPane && h('div', { class: 'page-head no-print' }, h('h1', { text: 'Practice' }), h('span', { class: 'muted', text: (onPractice ? state.itemTitle || state.title : '') || C.short }), onPractice ? filterButton : null),
      firstLoad === 'unreadable' ? h('p', { class: 'verdict no no-print', text: 'Your saved progress could not be read. It has been kept aside, not deleted, and a fresh record was started.' }) : null,
      !explainerPane && h('div', { class: 'prac-tabs no-print', role: 'tablist' }, tab('practice', 'Practise'), tab('progress', 'Progress'), tab('worksheet', 'Print a worksheet')),
      onPractice ? pending : null,
      ...body);
    if (onPractice && !explainerPane) {
      const start = main.querySelector('.practice-start');
      updateFilterStatus = () => {
        const text = state.filterNotice || (activeItem() && state.plan !== plan() ? 'Filters updated. They apply to the next question.' : '');
        if (pending.textContent !== text) pending.textContent = text;
        pending.hidden = !text;
        if (drawerNotice.textContent !== state.filterNotice) drawerNotice.textContent = state.filterNotice;
        drawerNotice.hidden = !state.filterNotice;
        const name = state.scope.size ? `Filters (${state.scope.size})` : 'Filters';
        if (filterButton.textContent !== name) filterButton.textContent = name;
        if (start) {
          const n = state.scope.size;
          start.textContent = n === 1 ? 'Start practice on 1 subtopic' : n ? `Start mixed practice on ${n} subtopics` : 'Choose topics';
          start.previousElementSibling.textContent = n ? 'You get questions at your level, with worked solutions. You can change the topics at any time.' : 'First choose one or more topics. You then get questions at your level, with worked solutions.';
        }
        updateRepeatChoices();
      };
      const side = scopeView(drawerNotice);
      const drawer = h('dialog', { id: 'practice-filter-dialog', class: 'practice-filter-dialog no-print', 'aria-label': 'Practice filters' });
      const shell = h('div', { class: 'shell practice-shell' }, side, main, drawer);
      const returnSidebar = () => {
        if (side.parentNode !== shell) shell.prepend(side);
        filterButton.setAttribute('aria-expanded', 'false');
      };
      closeFilters = (restore = true) => {
        if (!drawer.open) return;
        drawer.close();
        returnSidebar();
        if (restore && mobileFilters.matches) filterButton.focus({ preventScroll: true });
      };
      openFilters = () => {
        if (!mobileFilters.matches) { side.querySelector('input[type=search]').focus(); return; }
        if (drawer.open) return;
        drawer.append(side);
        drawer.showModal();
        filterButton.setAttribute('aria-expanded', 'true');
        side.querySelector('.practice-drawer-close').focus({ preventScroll: true });
      };
      drawer.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeFilters(); } }, true);
      drawer.addEventListener('cancel', e => { e.preventDefault(); closeFilters(); });
      drawer.addEventListener('click', e => { if (e.target === drawer) closeFilters(); });
      drawer.addEventListener('close', () => { if (!drawer.open) returnSidebar(); });
      practiceContent.replaceChildren(shell);
    } else practiceContent.replaceChildren(main);
    app.classList.toggle('practice-with-sidebar', onPractice && !explainerPane);
    const active = CALC?.eligible({ item: state.item, question: state.question, course: C.id, tab: state.tab });
    CALC?.bind(active ? state.question : null, practiceContent.querySelector('.practice-calc-trigger'));
    const formulaTrigger = practiceContent.querySelector('.practice-formula-trigger');
    formulaPanel?.bind(formulaTrigger ? state.question : null, formulaTrigger, formulaTrigger ? relevantFormulas() : []);
    syncLucky();
  }

  // ── scope: what's the test on? ───────────────────────────────────────────
  function statusText(row) {
    if (!row) return '';
    if (row.status === 'unavailable') return 'no questions yet';
    if (row.status === 'not-started') return row.attempts ? `not started · ${row.correct}/${row.attempts}` : 'not started';
    if (row.status === 'real-only') return row.attempts ? `past-paper questions · ${row.correct}/${row.attempts}` : 'past-paper questions';
    if (row.status === 'exam') return 'exam level';
    if (row.status === 'review-due') return 'review due';
    if (row.status === 'refresh') return 'refreshing';
    if (row.status === 'level') return row.milestone >= 5 ? 'targeted practice' : `level ${row.level}`;
    return '';
  }
  // The chooser updates itself in place (ticks, counts, the bar), so a tick or a keystroke in the
  // filter never loses the focus or the scroll position.
  function scopeView(drawerNotice) {
    const rows = new Map(C.learner.summary(C.statements.map(s => s.code)).map(r => [r.code, r]));
    const tick = input => h('span', { class: 'scope-check' }, input);
    const groups = C.topics.map(t => {
      const subs = C.statements.filter(s => String(s.topic) === t);
      const can = subs.filter(s => pickable(s.code)).map(s => s.code);
      const g = { t, subs, can, rows: [] };
      g.all = h('input', { type: 'checkbox', 'aria-label': `Select all of ${topicName(t)}`, onchange: e => toggle(can, e.target.checked) });
      g.count = h('span', { class: 'n' });
      g.node = h('details', { class: 'scope-topic', open: !state.closed.has(t),
        ontoggle: e => { if (state.filter) return; e.target.open ? state.closed.delete(t) : state.closed.add(t); } },
        h('summary', { class: 'trow' },
          h('span', { class: `dot bg${t}`, 'aria-hidden': 'true' }), h('span', { class: 'tn', text: topicName(t) }), g.count,
          h('label', { class: 'scope-check', title: `Select or clear every subtopic of ${topicName(t)}`, onclick: e => e.stopPropagation() }, g.all)),
        ...subs.map(s => {
          const types = C.typesOf(s.code);
          const input = h('input', { type: 'checkbox', 'aria-label': `Select ${s.code} ${s.title}`, disabled: !pickable(s.code), onchange: e => toggle([s.code], e.target.checked) });
          const r = { s, input, types, own: `${s.code} ${s.title}`.toLowerCase() };
          // Below the subtopic: its question types, each with a tick.
          if (types.length) {
            r.tins = types.map(t => h('input', { type: 'checkbox', 'aria-label': `Select question type: ${t.name}`, onchange: e => toggleType(s.code, t.id, e.target.checked) }));
            r.entries = types.map((t, i) => h('label', { class: 'type-row' },
              h('span', { class: 'type-info' }, h('span', { class: 't', text: t.name }),
                h('span', { class: 'lv', text: `${plural(t.generators, 'way')} to ask · ${levelsText(t.levels)}` })), tick(r.tins[i])));
            r.list = h('div', { class: 'scope-types', id: `types-${C.id}-${s.code}`, hidden: !state.openTypes.has(s.code) },
              ...r.entries);
            r.setOpen = open => { r.list.hidden = !open; r.exp.setAttribute('aria-expanded', String(open)); };
            r.exp = h('button', { class: 'scope-exp', type: 'button', 'aria-expanded': String(state.openTypes.has(s.code)), 'aria-controls': r.list.id,
              title: `Choose question types within ${s.code}`,
              onclick: () => { const open = r.list.hidden; open ? state.openTypes.add(s.code) : state.openTypes.delete(s.code); r.setOpen(open); } });
          }
          const progress = statusText(rows.get(s.code));
          r.row = h('div', { class: `scope-row sub${pickable(s.code) ? '' : ' off'}` },
            h('label', { class: 'scope-main' }, chip(s.code), h('span', { class: 't', text: s.title }), tick(input)),
            r.exp || progress ? h('div', { class: 'scope-meta' }, r.exp, progress && h('span', { class: 'lv', text: progress })) : null);
          r.node = h('div', { class: 'scope-sub' }, r.row, r.list);
          g.rows.push(r);
          return r.node;
        }));
      return g;
    });
    const none = h('p', { class: 'scope-none', hidden: true, text: 'No subtopic matches. Try a code such as 2.7 or a word from its title.' });
    const count = h('em', {});
    const note = h('p', { class: 'scope-note' });
    const picked = h('div', { class: 'scope-picked' });
    const allCodes = groups.flatMap(g => g.can);
    const selectAll = h('button', { class: 'link', type: 'button', text: 'Select all',
      title: 'Select all available subtopics and question types in this course', disabled: !allCodes.length,
      onclick: () => {
        // Search only changes visibility. Whole-course revision includes hidden rows and any previously narrowed types.
        state.scope = new Set(allCodes);
        state.types.clear();
        scopeChanged();
      } });
    const clear = h('button', { class: 'link', type: 'button', text: 'Clear', onclick: () => toggle([...state.scope], false) });
    const copyScope = h('button', { class: 'link', type: 'button', text: 'Copy link', onclick: e => copy(scopeLink(), e.target) });

    // The subtopic's own tick means everything in it: it clears any choice of types.
    function toggle(codes, on) {
      for (const c of codes) { on ? state.scope.add(c) : state.scope.delete(c); state.types.delete(c); }
      scopeChanged();
    }
    // A type's tick: the subtopic is in the scope while one of its types is ticked, and it is
    // narrowed while some but not all of them are.
    function toggleType(code, id, on) {
      const all = C.typesOf(code).map(t => t.id);
      const cur = new Set(state.scope.has(code) ? narrowed(code) || all : []);
      on ? cur.add(id) : cur.delete(id);
      state.types.delete(code);
      if (!cur.size) state.scope.delete(code);
      else { state.scope.add(code); if (cur.size < all.length) state.types.set(code, cur); }
      scopeChanged();
    }
    function scopeChanged() {
      state.title = ''; state.sheet = null; state.filterNotice = '';
      saveScope(); sync();
    }
    function applyFilter() {
      const words = searchWords();
      let shown = 0;
      for (const g of groups) {
        let n = 0;
        for (const r of g.rows) {
          const ownHit = searchMatches(words, r.own);
          const typeHits = r.types.map(t => searchMatches(words, `${r.own} ${t.name.toLowerCase()}`));
          const hit = ownHit || typeHits.some(Boolean);
          r.node.hidden = !hit;
          if (hit) n++;
          // The search changes visibility only; it never changes the selected mix.
          if (r.list) {
            r.entries.forEach((entry, i) => { entry.hidden = !ownHit && !typeHits[i]; });
            r.setOpen(state.openTypes.has(r.s.code) || (hit && !ownHit));
          }
        }
        g.node.hidden = n === 0;
        g.node.open = words.length ? true : !state.closed.has(g.t);
        shown += n;
      }
      none.hidden = shown > 0;
      syncLucky();
    }
    function sync() {
      for (const g of groups) {
        const n = g.can.filter(c => state.scope.has(c)).length;
        g.all.checked = n > 0 && n === g.can.length;
        g.all.indeterminate = n > 0 && n < g.can.length;
        g.all.disabled = !g.can.length;
        g.count.textContent = n ? `${n}/${g.subs.length}` : '';
        g.count.title = n ? `${n} of ${g.subs.length} selected` : '';
        g.count.classList.toggle('on', n > 0);
        for (const r of g.rows) {
          const on = state.scope.has(r.s.code), sel = narrowed(r.s.code);
          // narrowed: a half tick, and one click on it takes the whole subtopic again
          r.input.checked = on && !sel;
          r.input.indeterminate = Boolean(sel);
          r.row.classList.toggle('on', on);
          if (!r.list) continue;
          r.exp.textContent = sel ? typeCount(r.s.code) : plural(r.types.length, 'type');
          r.exp.classList.toggle('on', Boolean(sel));
          r.list.classList.toggle('on', on);
          r.tins.forEach((tin, i) => { tin.checked = on && (!sel || sel.has(r.types[i].id)); });
        }
      }
      const n = state.scope.size;
      const text = coverageNote(n ? scopeList() : C.statements.map(s => s.code), n > 0);
      note.textContent = text || '';
      note.hidden = !text;
      count.textContent = n ? `${n} selected` : '';
      picked.replaceChildren(...scopeList().map(c => h('span', { class: `st c${c.split('.')[0]} pick`, title: pickTitle(c) }, pickText(c),
        h('button', { type: 'button', 'aria-label': `Remove ${c} ${C.byCode.get(c).title}`, onclick: () => toggle([c], false) }))));
      picked.hidden = !n;
      clear.hidden = !n;
      copyScope.hidden = !n;
      updateFilterStatus();
      syncLucky();
    }
    sync(); applyFilter();
    return h('aside', { class: 'side practice-side no-print', 'aria-label': 'Practice filters' },
      h('div', { class: 'practice-filter-body' },
        h('div', { class: 'side-fixed' },
          h('div', { class: 'cap syl-head' }, h('span', { text: 'Syllabus' }), count,
            h('button', { class: 'practice-drawer-close', type: 'button', 'aria-label': 'Close filters', text: '×', onclick: () => closeFilters() })),
          h('input', { class: 'input', type: 'search', placeholder: 'Find a subtopic or question type…', 'aria-label': 'Find a subtopic', value: state.filter,
            oninput: e => { state.filter = e.target.value; applyFilter(); } }),
          modeSelect(v => {
            const previous = includeChallengeTypes();
            state.mode = v; state.filterNotice = ''; saveScope();
            if (previous !== includeChallengeTypes()) { render(); openFilters(); }
            else sync();
          }),
          h('div', { class: 'practice-picked-tools' }, selectAll, clear, copyScope),
          picked),
        h('div', { class: 'tree practice-filter-tree' }, ...groups.map(g => g.node), none, note)),
      h('div', { class: activeItem() ? 'practice-side-foot' : 'practice-side-foot practice-side-foot-idle' },
        drawerNotice,
        activeItem() ? h('p', { class: 'muted', text: 'New selections apply to the next question.' }) : null,
        h('button', { class: 'btn practice-filter-done', type: 'button', text: 'Done', onclick: () => closeFilters() })));
  }

  // ── session ──────────────────────────────────────────────────────────────
  function showReal(item) {
    loadData().then(() => { if (state.item === item) { state.realImages = realQuestion(item.questionId) || false; render(); } },
      () => { if (state.item === item) { state.realImages = false; render(); } });
  }
  function setQuestion(item, question, extra) {
    Object.assign(state, { item, itemMode: extra ? state.itemMode : state.mode, plan: extra ? state.plan : plan(), itemTitle: extra ? state.itemTitle : state.title, filterNotice: '', question, extra: Boolean(extra), responses: {}, results: null, selfLeft: 0, change: null, startedAt: Date.now(), showMs: false, realImages: null, hint: '' });
    render();
    window.scrollTo(0, 0);
    if (item && item.kind === 'real') showReal(item);
  }
  function nextQuestion() {
    if (!state.scope.size) {
      state.filterNotice = 'Select a subtopic or question type for the next question.';
      updateFilterStatus();
      openFilters();
      return;
    }
    const item = C.learner.next(scopeList(), nextOpts());
    if (item.kind === 'none') {
      state.filterNotice = noMatchingQuestions();
      updateFilterStatus();
      openFilters();
      return;
    }
    closeFilters(false);
    setQuestion(item, item.kind === 'generated' ? item.question : null, false);
    practiceContent.querySelector('.qcard')?.focus({ preventScroll: true });
  }
  function pickLucky() {
    if (explainerPane || state.tab !== 'practice') return false;
    const { scope, opts } = luckyFilters();
    const avoid = state.question ? E.signature(state.question) : undefined;
    const item = C.learner.pickLucky(scope, { ...opts, avoid });
    if (item.kind !== 'generated') return false;
    closeFilters(false);
    setQuestion(item, item.question, false);
    practiceContent.querySelector('.qcard')?.focus({ preventScroll: true });
    return true;
  }
  // Extras begin a new exercise, even though they do not contribute to mastery.
  // Do not let them start a generated type the learner has just deselected.
  function canRepeat() {
    const { item, question } = state;
    if (!question || !item || !state.scope.has(item.unit)) return false;
    if (item.reason === 'synoptic' && question.syllabus.some(code => !state.scope.has(code) || narrowed(code))) return false;
    const sel = narrowed(item.unit);
    if (!sel || sel.has(question.type)) return true;
    // An existing prerequisite refresher may not itself be a selectable type.
    // Keep its extras only while the parent subtopic's original selection is intact.
    return item.reason === 'refresh' && item.types?.length === sel.size && item.types.every(type => sel.has(type));
  }
  let extraSeed = 0;
  function another() {
    if (!canRepeat()) return;
    const q = E.make(Object.assign({}, state.question.request, { seed: `again-${Date.now().toString(36)}-${++extraSeed}` }));
    setQuestion(state.item, q, true);
  }
  function anotherWay(request) {
    if (!canRepeat() || request.type !== state.question.type || !focusedAlternative(state.item.unit, request.generator)) return;
    setQuestion(state.item, E.make(request), true);
  }

  function finish(correct, selfMarked) {
    if (state.extra) return;   // extra practice does not move the level
    const { change, mastery, saved: ok } = C.learner.record(state.item, { correct, selfMarked, timeMs: Date.now() - state.startedAt });
    const movement = (mastery || []).find(step => step.to !== step.from);
    const rankText = movement ? `${C.byCode.get(movement.unit)?.title || 'This subtopic'}: ${MILESTONES[movement.to]} (level ${movement.to}).` : '';
    state.change = { text: [rankText, C.learner.explain(change)].filter(Boolean).join(' '), kind: change ? change.kind : '', saved: ok };
  }

  function answerHint(message, first, invalid = false) {
    state.hint = message;
    render();
    const part = practiceContent.querySelectorAll('.qcard .ppart')[state.question.parts.indexOf(first)];
    const field = part?.querySelector('input, button[role="radio"]');
    field?.setAttribute('aria-describedby', 'practice-answer-hint');
    if (invalid) field?.setAttribute('aria-invalid', 'true');
    field?.focus();
  }

  function check() {
    const q = state.question;
    const answered = q.parts.filter(p => p.answer.kind !== 'self');
    const missing = answered.filter(p => state.responses[p.label] === undefined || String(state.responses[p.label]).trim() === '');
    if (missing.length) {
      answerHint('Answer part' + (missing.length === 1 ? '' : 's') + ' ' + missing.map(p => '(' + p.label + ')').join(', ') + ' first, or skip this question.', missing[0]);
      return;
    }
    const marks = Object.fromEntries(answered.map(p => [p.label, E.mark(q, p.label, state.responses[p.label])]));
    const invalid = answered.filter(p => marks[p.label].invalid);
    if (invalid.length) {
      answerHint('Check the format for part' + (invalid.length === 1 ? '' : 's') + ' ' + invalid.map(p => '(' + p.label + ')').join(', ') + '. ' + (marks[invalid[0].label].why || 'Leave out units, or skip this question.'), invalid[0], true);
      return;
    }
    state.hint = '';
    state.results = marks;
    state.selfLeft = q.parts.filter(p => p.answer.kind === 'self').length;
    if (!state.selfLeft) finish(Object.values(state.results).every(r => r.correct), false);
    render();
  }
  function selfVerdict(label, ok) {
    state.results[label] = { correct: ok, selfMarked: true };
    state.selfLeft = state.question.parts.filter(p => !state.results[p.label]).length;
    if (!state.selfLeft) finish(state.question.parts.every(p => state.results[p.label].correct), true);
    render();
  }

  const typed = p => p.answer.kind === 'number' || p.answer.kind === 'expression';
  function partView(q, p) {
    const res = state.results && state.results[p.label];
    const done = Boolean(state.results);
    const a = p.answer;
    let input = null;
    if (a.kind === 'number') {
      // These counts may be whole or fractional, but the stem never asks for rounding.
      const acceptsRoot = E.acceptsSquareRoot(a);
      const placeholder = q.type === 't4-expected-occurrences' && !a.sigfigs
        ? 'your answer' : E.acceptsPi(a) ? 'e.g. pi/4 or 3 s.f.' : acceptsRoot ? 'e.g. sqrt(2) or 3 s.f.' : a.exact ? 'exact value or 3 s.f.' : a.sigfigs ? 'to 3 s.f.' : 'your answer';
      input = h('div', { class: 'ans-row' },
        h('input', { class: 'input', type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: state.responses[p.label] || '', disabled: done,
          placeholder, 'aria-description': E.acceptsPi(a) ? 'Type pi or π for the pi symbol, or use a decimal to 3 significant figures.' : acceptsRoot ? 'Type sqrt(2) or √2 for a square root, or use a decimal to 3 significant figures.' : null, 'aria-label': `Answer to part ${p.label}`,
          oninput: e => { state.responses[p.label] = e.target.value; },
          onkeydown: e => { if (e.key === 'Enter' && !done) { e.preventDefault(); check(); } } }),
        a.unit ? mx(a.unit) : null);
    } else if (a.kind === 'expression') {
      // What has been typed so far is shown as maths, so a missing bracket is seen before marking.
      const seen = h('div', { class: 'ans-preview', 'aria-live': 'polite' });
      const show = text => {
        const r = String(text || '').trim() ? E.algebra.preview(text, a) : null;
        seen.replaceChildren(...(!r ? [] : r.tex ? [h('span', { class: 'muted', text: 'Reads as ' }), mx(`$${r.tex}$`)] : [h('span', { class: 'muted', text: r.why })]));
      };
      input = h('div', { class: 'ans-expr' }, h('div', { class: 'ans-row' },
        h('input', { class: 'input', type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: state.responses[p.label] || '', disabled: done,
          placeholder: a.equation ? 'type an equation' : 'type an expression', 'aria-label': `Answer${q.parts.length > 1 ? ` to part (${p.label})` : ''}: ${a.equation ? 'an equation' : 'an expression'} using ${a.vars.join(', ')}`,
          oninput: e => { state.responses[p.label] = e.target.value; show(e.target.value); },
          onkeydown: e => { if (e.key === 'Enter' && !done) { e.preventDefault(); check(); } } })), seen);
      show(state.responses[p.label]);
    } else if (a.kind === 'choice' || a.kind === 'graph') {
      input = h('div', { class: 'opts', role: 'radiogroup' }, ...a.options.map((o, k) => {
        const cls = ['opt', state.responses[p.label] === k ? 'sel' : '', done && res && k === res.expectedIndex ? 'right' : '', done && res && !res.correct && state.responses[p.label] === k ? 'wrong' : ''].join(' ');
        return h('button', { class: cls, type: 'button', role: 'radio', 'aria-checked': String(state.responses[p.label] === k), disabled: done,
          onclick: () => { state.responses[p.label] = k; render(); } },
          a.kind === 'graph' ? svg(o, { width: 260, height: 200, label: LETTERS[k] }) : [h('b', { class: 'mono', text: LETTERS[k] }), mx(typeof o === 'string' ? o : o.text)]);
      }));
    }
    const out = [];
    if (done && a.kind !== 'self' && res) {
      out.push(h('div', { class: `verdict ${res.correct ? 'ok' : 'no'}` },
        res.correct ? 'Correct. ' : res.invalid ? 'That could not be read. ' : 'Not quite. ', res.correct ? null : 'Answer: ', res.correct ? null : mx(res.expected),
        res.misconception ? h('div', { style: 'font-weight:500;margin-top:4px' }, mx(res.misconception.text || res.misconception)) : null));
    }
    if (done) {
      out.push(h('div', { class: 'working' }, h('span', { class: 'cap', text: 'Worked solution' }),
        h('ol', {}, ...p.working.map(w => h('li', {}, h('div', { class: 'wline' }, mx(w))))),
        a.kind === 'self' && a.display ? h('p', {}, h('b', { text: 'Answer: ' }), mx(a.display)) : null,
        a.kind === 'self' && a.solutionGraph ? svg(a.solutionGraph, { width: 320, height: 240 }) : null));
      if (a.kind === 'self') {
        out.push(res ? h('div', { class: `verdict ${res.correct ? 'ok' : 'no'}`, text: res.correct ? 'Marked as right.' : 'Marked as not yet.' })
          : h('div', { class: 'next-row' }, h('span', { class: 'muted', style: 'align-self:center', text: 'Compare your work with the solution:' }),
            h('button', { class: 'btn', type: 'button', text: 'I got it right', onclick: () => selfVerdict(p.label, true) }),
            h('button', { class: 'btn ghost', type: 'button', text: 'Not yet', onclick: () => selfVerdict(p.label, false) })));
      }
    }
    return h('div', { class: 'ppart' },
      h('div', { class: 'pl' }, q.parts.length > 1 ? h('span', { class: 'l', text: `(${p.label})` }) : null, mx(p.prompt), h('span', { class: 'mk', text: `[${p.marks}]` })),
      a.kind === 'self' && !done ? h('p', { class: 'muted', text: 'Write this one on paper. You will mark it yourself against the worked solution.' }) : null,
      input, ...out);
  }

  function afterBar() {
    const variants = state.question ? E.variants(state.question, modeLevels(state.itemMode || state.mode) || undefined)
      .filter(v => focusedAlternative(state.item.unit, v.generator)) : [];
    const way = variants.length === 0 ? null : variants.length === 1
      ? h('button', { class: 'btn ghost', type: 'button', text: 'Ask it another way', title: variants[0].title, onclick: () => anotherWay(variants[0].request) })
      : h('select', { class: 'select way-pick', 'aria-label': 'Ask it another way', onchange: e => { if (e.target.value !== '') anotherWay(variants[+e.target.value].request); } },
        h('option', { value: '', text: 'Ask it another way…' }),
        ...variants.map((v, i) => h('option', { value: String(i), text: `${v.title}${v.sameSituation ? ' (same numbers)' : ''}` })));
    const again = h('button', { class: 'btn ghost', type: 'button', text: 'Another like this', onclick: another });
    updateRepeatChoices = () => {
      const hidden = !canRepeat();
      again.hidden = hidden;
      if (way) way.hidden = hidden;
    };
    updateRepeatChoices();
    return h('div', { class: 'next-row practice-repeat-row' },
      h('button', { class: 'btn', type: 'button', text: 'Next question →', onclick: nextQuestion }), again, way);
  }
  // "No calculator" is a rule only where the course has a paper without one; elsewhere a
  // by-hand question says what it expects instead.
  function calcChip(q) {
    const label = E.calculatorLabel(q);
    const title = q.calculator ? null : C.strict ? 'Paper 1 style: do this one without a calculator' : `Every ${C.short} paper allows a calculator. This question is set to be done by hand: give an exact answer.`;
    return h('span', { class: `chip${q.calculator ? '' : ' on'}`, text: label, title });
  }

  function relevantFormulas() {
    return FORMULAS?.forQuestion({ item: state.item, question: state.question, course: C.id, tab: state.tab }) || [];
  }
  function generatedView() {
    const q = state.question, item = state.item;
    // Level 4 is named after Paper 2, which allows a calculator: do not say so on a by-hand question.
    const name = q.level === 4 && !q.calculator && C.strict ? 'Exam level' : E.levelName(q.level, C.id);
    const settled = state.results && !state.selfLeft;
    const useCalculator = CALC?.eligible({ item, question: q, course: C.id, tab: state.tab });
    const calculatorButton = useCalculator ? h('button', {
      class: 'practice-calc-trigger no-print', type: 'button', 'aria-label': 'Open calculator',
      'aria-haspopup': 'dialog', 'aria-expanded': 'false',
      title: q.calculator ? 'Open the on-screen calculator' : 'Open a blank calculator. Give an exact answer as requested.',
      onclick: e => CALC.toggle(e.currentTarget),
    }) : null;
    if (calculatorButton) {
      const addIcon = (path, side) => {
        const ns = 'http://www.w3.org/2000/svg';
        const icon = document.createElementNS(ns, 'svg');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('aria-hidden', 'true');
        if (side) icon.classList.add('practice-calc-panel-icon');
        const line = document.createElementNS(ns, 'path');
        line.setAttribute('d', path);
        icon.append(line);
        calculatorButton.append(icon);
      };
      addIcon('M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM8.5 8h7M9 12.2h.1m5.8 0h.1M9 16.5h.1m5.8 0h.1');
      calculatorButton.append(document.createTextNode('Calculator'));
      addIcon('M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm9 0v14m-7-7h4m-2-2 2 2-2 2', true);
    }
    const formulas = relevantFormulas().length ? h('button', {
      class: 'practice-formula-trigger no-print', type: 'button', text: 'Relevant formulas',
      'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: () => formulaPanel.toggle(),
    }) : null;
    const calculatorStatus = useCalculator && q.calculator
      ? h('span', { class: 'chip practice-calc-status-chip', text: 'Calculator allowed' })
      : calcChip(q);
    const related = item.level === 5 && state.itemMode === 'challenge' && state.scope.size
      ? q.syllabus.filter(code => !state.scope.has(code)) : [];
    return h('section', { class: 'block qcard', tabindex: '-1' },
      h('div', { class: 'qmeta' }, ...(item.level === 5 ? q.syllabus : q.syllabus.slice(0, 2)).map(chip), settled ? h('span', { text: typeName(q) }) : null, h('span', { class: 'sp' }),
        h('span', { class: 'chip', text: `Level ${q.level}${name ? ` · ${name}` : ''}` }),
        calculatorStatus, h('span', { class: 'mono', text: `[${q.marks}]` })),
      formulas || calculatorButton ? h('div', { class: 'practice-question-tools no-print' },
        formulas ? h('div', { class: 'practice-formula-edge' }, formulas) : null,
        calculatorButton ? h('div', { class: 'practice-calc-edge no-print' }, calculatorButton) : null) : null,
      state.extra ? h('div', { class: 'verdict info', text: 'Extra practice. It does not change your level.' })
        : item.reason === 'refresh' ? h('div', { class: 'verdict info', text: `A refresher for ${item.refreshFor} ${C.byCode.get(item.refreshFor)?.title || ''}.` })
        : item.reason === 'review' ? h('div', { class: 'verdict info', text: 'A review, to check this is still secure.' })
        : item.reason === 'synoptic' ? h('div', { class: 'verdict info', text: 'Challenge: apply what you know in a harder question.' }) : null,
      related.length ? h('p', { class: 'muted', text: 'Also practises: ' + related.map(code => C.byCode.get(code)?.title || code).join('; ') }) : null,
      q.stem ? Object.assign(mx(q.stem, 'div'), { className: 'stem' }) : null,
      q.table ? tableOf(q.table) : null,
      q.graph ? svg(q.graph) : null,
      ...q.parts.map(p => partView(q, p)),
      state.hint ? h('div', { id: 'practice-answer-hint', class: 'verdict info', role: 'status', text: state.hint }) : null,
      !state.results ? h('div', { class: 'next-row' },
        h('button', { class: 'btn', type: 'button', text: q.parts.every(p => p.answer.kind === 'self') ? 'Show the worked solution' : 'Check', onclick: check }),
        h('button', { class: 'link', type: 'button', text: 'Skip', onclick: nextQuestion }),
        q.parts.some(p => typed(p)) ? h('button', { class: 'info-btn', type: 'button', text: 'i', title: 'How to type answers', 'aria-label': 'How to type answers', 'aria-expanded': String(Boolean(state.help)),
          onclick: () => { state.help = !state.help; render(); } }) : null) : null,
      !state.results && state.help && q.parts.some(p => typed(p)) ? h('div', { class: 'verdict info typing-help' },
        h('b', { text: 'Typing answers' }),
        h('ul', null,
          h('li', { text: 'Whole numbers, decimals and negatives: 12, 0.75, -3.' }),
          h('li', { text: 'Fractions: type 3/4 or -7/2. An exact fraction is always accepted.' }),
          h('li', { text: 'Standard form: type 2.4e-6 or 2.4 × 10^-6.' }),
          h('li', { text: 'When the box says "to 3 s.f.", round to three significant figures, for example 2.47.' }),
          h('li', { text: 'Leave out units: they are shown beside the box.' }),
          h('li', { text: 'Exact values: type sqrt(5) for a root, pi for π, ln(2) for a logarithm and e^2 for a power of e.' }),
          q.parts.some(p => p.answer.kind === 'expression') ? h('li', { text: 'Algebra: type x^2 for a power, 5/(x+1) for a fraction and e^(-2x) with brackets round the power. Any equivalent form is accepted.' }) : null,
          h('li', { text: 'Press Enter to check.' }))) : null,
      settled && state.change && state.change.text ? h('div', { class: 'verdict info' }, mx(state.change.text)) : null,
      settled && state.change && state.change.saved === false ? h('div', { class: 'verdict no', text: 'This browser would not save your progress (private window or full storage).' }) : null,
      state.results && state.selfLeft ? h('div', { class: 'next-row' }, h('button', { class: 'link', type: 'button', text: 'Skip', onclick: nextQuestion })) : null,
      settled ? afterBar() : null);
  }

  function realView() {
    const item = state.item;
    const q = state.realImages;
    const answered = Boolean(state.results);
    const verdict = ok => { state.results = { real: { correct: ok } }; finish(ok, true); render(); };
    const paper = q ? (C.info.papers || []).find(p => p.id === q.paper) : null;
    const whole = item.types?.length ? ' Exam questions cover the whole subtopic, not only the question types you chose.' : '';
    const why = item.reason === 'review' ? 'A review with a real exam question. Mark it yourself with the markscheme.' + whole
      : item.reason === 'exam' ? 'You are at exam level here, so now and then you get a real exam question. Mark it yourself with the markscheme.' + whole
      : `There is no generated practice for ${item.unit} in ${C.short} yet, so here is a real exam question. Mark it yourself with the markscheme.`;
    return h('section', { class: 'block qcard', tabindex: '-1' },
      h('div', { class: 'qmeta' }, chip(item.unit), h('span', { text: q ? `Past-paper question · ${realTitle(q)}` : 'Past-paper question' }), h('span', { class: 'sp' }),
        paper ? h('span', { class: 'chip', text: paper.name }) : null,
        q ? h('span', { class: `chip${q.calculator ? '' : ' on'}`, text: q.calculator ? 'Calculator' : 'No calculator' }) : null,
        h('span', { class: 'mono', text: `[${item.marks}]` })),
      h('div', { class: 'verdict info', text: why }),
      q === null ? h('p', { class: 'loading', text: 'Loading the question…' }) : null,
      q === false ? h('p', {}, 'The question could not be loaded here. ', h('a', { href: `${base}questions/${item.questionId}/`, target: '_blank', rel: 'noopener', text: 'Open it in a new tab' }), '.') : null,
      q ? h('div', { class: 'real-q' }, ...q.paperImages.map((src, i) => h('img', { src: base + src, alt: `Question, page ${i + 1}`, loading: i ? 'lazy' : null }))) : null,
      q && state.showMs ? h('div', {}, h('span', { class: 'cap', text: 'Markscheme' }),
        h('div', { class: 'real-q' }, ...q.markschemeImages.map((src, i) => h('img', { src: base + src, alt: `Markscheme, page ${i + 1}` })))) : null,
      q && !state.showMs ? h('div', { class: 'next-row' },
        h('button', { class: 'btn', type: 'button', text: 'Show the markscheme', onclick: () => { state.showMs = true; render(); } }),
        h('button', { class: 'link', type: 'button', text: 'Skip', onclick: nextQuestion })) : null,
      q === false ? h('div', { class: 'next-row' }, h('button', { class: 'btn', type: 'button', text: 'Next question →', onclick: nextQuestion })) : null,
      state.showMs && !answered ? h('div', { class: 'next-row' },
        h('span', { class: 'muted', style: 'align-self:center', text: 'Mark your work:' }),
        h('button', { class: 'btn', type: 'button', text: 'I got it right', title: 'Full marks, or close to it', onclick: () => verdict(true) }),
        h('button', { class: 'btn ghost', type: 'button', text: 'Not yet', onclick: () => verdict(false) }),
        h('button', { class: 'link', type: 'button', text: 'Skip', onclick: nextQuestion })) : null,
      answered && state.change && state.change.text ? h('div', { class: 'verdict info' }, mx(state.change.text)) : null,
      answered ? h('div', { class: 'next-row' }, h('button', { class: 'btn', type: 'button', text: 'Next question →', onclick: nextQuestion }),
        h('a', { class: 'btn ghost', href: `${base}questions/${item.questionId}/`, target: '_blank', rel: 'noopener', text: 'Open the question page' })) : null);
  }

  function practiceView() {
    if (state.autoStart) {
      state.autoStart = false;
      const item = C.learner.next(scopeList(), nextOpts());
      if (item.kind !== 'none') {
        Object.assign(state, { item, itemMode: state.mode, plan: plan(), itemTitle: state.title, question: item.kind === 'generated' ? item.question : null, startedAt: Date.now() });
        if (item.kind === 'real') showReal(item);
      } else state.filterNotice = noMatchingQuestions();
    }
    if (!activeItem() && explainerPane) return [h('section', { class: 'block qcard practice-empty' },
      h('h2', { text: 'No matching questions yet' }),
      h('p', { class: 'muted', text: 'Return to the explainer, or open full Practice to choose another topic.' }))];
    if (!activeItem()) return [h('section', { class: 'block qcard practice-empty practice-welcome' },
      h('h2', { text: 'What are you practising?' }),
      h('p', { class: 'muted', text: '' }),
      h('button', { class: 'btn practice-start', type: 'button', text: 'Choose topics', onclick: () => (state.scope.size ? nextQuestion() : openFilters()) }))];
    return [state.item.kind === 'real' ? realView() : generatedView()];
  }

  // ── progress ─────────────────────────────────────────────────────────────
  const MILESTONES = ['Not started', 'Getting started', 'Familiar', 'Comfortable', 'Competent', 'Exam Ready', 'Challenge consistent', 'Mastery'];
  function meter(row) {
    const at = row.milestone;
    const label = at ? `${MILESTONES[at]} (${at} of 7)` : 'Not started';
    return h('span', { class: 'lvl', role: 'img', 'aria-label': label, title: label },
      ...[1, 2, 3, 4, 5, 6, 7].map(i => h('i', { class: i > at ? '' : i < 5 ? 'f' : 'x', style: 'width:9px' })));
  }
  // After an import or a reset the saved state is a new object: every course's learner starts from it.
  function reloadLearners() { learners.clear(); C = courseContext(C.id); clearQuestion(); state.sheet = null; }
  function progressView() {
    const learner = C.learner;
    const all = C.statements.map(s => s.code);
    const inScope = state.scope.size ? scopeList() : all;
    const rows = learner.summary(all);
    const shown = rows.filter(r => inScope.includes(r.code));
    const started = rows.filter(r => r.attempts).length;
    const others = Object.keys(learner.state.courses || {}).filter(c => c !== C.id && courseIds.includes(c) && learner.state.attempts.some(a => a.course === c));
    const exportFile = () => {
      const blob = new Blob([learner.exportJSON()], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `practice-progress-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.append(a); a.click(); a.remove();
    };
    const importFile = e => {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then(text => {
        try { learner.importJSON(text); reloadLearners(); state.note = 'Progress imported for every course in the file. The record it replaced was kept aside in this browser.'; }
        catch (err) { state.note = `That file could not be imported: ${err.message}`; }
        render();
      });
    };
    const group = t => {
      const list = shown.filter(r => String(C.byCode.get(r.code).topic) === t);
      if (!list.length) return null;
      return [h('div', { class: 'scope-topic' }, h('div', { class: 'scope-bar', style: 'border-top:0' }, h('span', { class: `dot bg${t}` }), h('b', { text: `${t} ${topicName(t)}` }))),
        ...list.map(r => h('div', { class: 'prog-row' }, chip(r.code),
          h('div', {}, h('div', { style: 'font-weight:600', text: r.title }), h('div', { class: 'note', text: r.next + (r.attempts ? ` ${r.correct} of ${r.attempts} right so far.` : '') + (narrowed(r.code) ? ` Practising ${typeCount(r.code)}: ${typeNames(r.code).join('; ')}.` : '') })),
          h('div', { style: 'text-align:right' }, meter(r), h('div', { class: 'w', text: MILESTONES[r.milestone] }), h('div', { class: 'w', text: r.reviewDue ? 'review due' : r.nextReview ? `review ${new Date(r.nextReview).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : statusText(r) }))))];
    };
    const realOnly = all.length - all.filter(C.generated).length;
    return [h('section', { class: 'block' },
      h('div', { class: 'block-head' }, h('h2', { text: state.scope.size ? `${C.short} · your scope: ${plural(shown.length, 'subtopic')}` : `${C.short} · all subtopics` }),
        h('p', { text: `${started} of ${rows.length} subtopics started. Exam Ready unlocks matching Challenges in Adapt. Consistent success moves you up; repeated misses can move you down. Harder wins count more, and missing easier questions counts more than missing a stretch question.`
          + (realOnly ? ` ${plural(realOnly, 'subtopic')} of ${C.short} ${realOnly === 1 ? 'has' : 'have'} no generated questions yet and ${realOnly === 1 ? 'uses' : 'use'} real exam questions from the start.` : '') })),
      ...C.topics.map(group).flat().filter(Boolean),
      state.note ? h('div', { class: 'scope-bar' }, h('span', { class: 'verdict info', text: state.note })) : null,
      h('div', { class: 'scope-bar' },
        h('button', { class: 'btn ghost', type: 'button', text: 'Export progress', title: 'Save your progress in every course as one file', onclick: exportFile }),
        h('label', { class: 'btn ghost', style: 'cursor:pointer' }, 'Import progress', h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: importFile })),
        h('span', { class: 'sp' }),
        h('button', { class: 'link', type: 'button', text: `Reset ${C.short} progress`, onclick: () => {
          if (!confirm(`Start ${C.short} again from nothing? Other courses are left alone. Your current progress is kept aside in this browser, and you can export it first.`)) return;
          learner.resetCourse(); clearQuestion(); state.note = `${C.short} progress reset.`; render();
        } })),
      h('div', { class: 'scope-bar' }, h('span', { class: 'note', text: `Nothing is sent anywhere. Each course keeps its own progress${others.length ? ` (you also have progress in ${others.map(c => TYPES.courses?.[c]?.short || c).join(', ')})` : ''}; the export file holds all of them. To move to another device, export here and import there.` })))];
  }

  // ── print a worksheet ────────────────────────────────────────────────────
  function makeSheet() {
    state.sheet = E.worksheet({ course: C.id, scope: scopeList(), count: state.ws.count, levels: MIXES[state.ws.mix][1], seed: state.ws.seed, real: C.real, types: typesOpt(), related: state.ws.challengeScope === 'related', selectionVersion: state.ws.selectionVersion });
    if (state.sheet.items.some(it => it.kind === 'real')) loadData().then(render, render);
  }
  const worksheetChallengeNote = () => state.ws.challengeScope === 'related'
    ? 'Challenge questions use at least one topic you selected and may draw on other topics in this course.'
    : 'Challenge questions use only the topics you selected.';
  function sheetDoc() {
    const sheet = state.sheet;
    const title = state.title || `${C.short} practice: ${scopeList().join(', ')}`;
    const working = (marks, i) => {
      if (state.ws.space === 'none') return null;
      const lines = Math.min(7, Math.max(2, Math.ceil(marks / 2) + 1)) + (state.ws.space === 'extra' ? 3 : 0);
      return h('div', { class: 'ws-work', 'aria-hidden': 'true' },
        h('div', { class: 'ws-work-label', text: 'Working space · Question ' + (i + 1) }),
        ...Array.from({ length: lines }, () => h('div', { class: 'ws-rule' })));
    };
    const question = (it, i) => {
      if (it.kind === 'real') {
        const q = realQuestion(it.questionId);
        return h('div', { class: 'ws-q ws-long' }, h('b', { text: `${i + 1}. ` }), `Past-paper question [${it.marks}]`,
          q ? h('div', {}, ...q.paperImages.map(src => h('img', { src: base + src, alt: '', style: 'width:100%' }))) : h('p', { text: 'Loading…' }), working(it.marks, i));
      }
      const q = it.question;
      const extraTopics = q.level === 5 ? q.syllabus.filter(code => !state.scope.has(code)) : [];
      return h('div', { class: `ws-q${q.marks >= 8 || q.parts.length >= 4 ? ' ws-long' : ''}` },
        h('div', { class: 'pl' }, h('b', { text: `${i + 1}.` }), mx(q.stem || q.parts[0].prompt), h('span', { class: 'mk', text: q.calculator ? `[${q.marks}]` : `[${q.marks}] ${E.calculatorLabel(q).toLowerCase()}` })),
        extraTopics.length ? h('p', { class: 'muted', text: 'Also practises: ' + extraTopics.map(code => C.byCode.get(code)?.title || code).join('; ') }) : null,
        q.table ? tableOf(q.table) : null, q.graph ? svg(q.graph, { width: 320, height: 240 }) : null,
        ...q.parts.filter((p, k) => q.stem || k > 0).map(p => h('div', { class: 'ws-part' },
          h('div', { class: 'pl' }, q.parts.length > 1 ? h('span', { text: `(${p.label})` }) : null, mx(p.prompt), h('span', { class: 'mk', text: `[${p.marks}]` })),
          p.answer.kind === 'choice' ? h('div', { class: 'pl ws-choices' }, ...p.answer.options.map((o, k) => h('span', { style: 'margin-right:18px' }, h('b', { text: `${LETTERS[k]}  ` }), mx(typeof o === 'string' ? o : o.text)))) : null,
          p.answer.kind === 'graph' ? h('div', { class: 'opts' }, ...p.answer.options.map((o, k) => svg(o, { width: 220, height: 170, label: LETTERS[k] }))) : null)), working(q.marks, i));
    };
    const key = (it, i) => {
      if (it.kind === 'real') {
        const q = realQuestion(it.questionId);
        return h('div', { class: 'ws-q' }, h('b', { text: `${i + 1}. ` }), q ? h('div', {}, ...q.markschemeImages.map(src => h('img', { src: base + src, alt: '', style: 'width:100%' }))) : 'Markscheme');
      }
      const q = it.question;
      return h('div', { class: 'ws-q' }, h('b', { text: `${i + 1}.` }),
        ...q.parts.map(p => {
          const a = p.answer;
          const ans = a.kind === 'choice' ? `${LETTERS[a.correct]}: ${typeof a.options[a.correct] === 'string' ? a.options[a.correct] : a.options[a.correct].text}` : a.kind === 'graph' ? `Graph ${LETTERS[a.correct]}` : a.display;
          return h('div', { style: 'margin:4px 0 8px' },
            h('div', {}, q.parts.length > 1 ? h('b', { text: `(${p.label}) ` }) : null, h('b', { text: 'Answer: ' }), mx(ans), `  [${p.marks}]`),
            h('ol', { style: 'margin:4px 0 0;padding-left:22px' }, ...p.working.map(w => h('li', {}, mx(w)))),
            a.kind === 'self' && a.solutionGraph ? svg(a.solutionGraph, { width: 280, height: 210 }) : null);
        }));
    };
    const reals = sheet.items.filter(it => it.kind === 'real').length;
    const hasChallenge = sheet.items.some(it => it.question?.level === 5);
    return h('div', { class: 'ws-doc' },
      h('h2', { text: title }),
      h('div', { text: `${plural(sheet.items.length, 'question')} · ${sheet.marks} marks · Name: ______________________` }),
      hasChallenge ? h('p', { text: worksheetChallengeNote() }) : null,
      ...sheet.items.map(question),
      h('h3', { class: 'ws-key-heading', text: 'Answer key and worked solutions' }),
      ...sheet.items.map(key),
      h('p', { style: 'font-size:11px;margin-top:16px', text: `Worksheet ${state.ws.seed} · ${C.short} · generated practice in the style of IB questions, not IB questions${reals ? `, with ${plural(reals, 'real past-paper question')} where a subtopic has no generated practice` : ''}.` }));
  }
  function worksheetView() {
    if (!state.scope.size) return [h('section', { class: 'block qcard', tabindex: '-1' }, h('p', { text: 'Choose what the worksheet is on first.' }),
      h('div', {}, h('button', { class: 'btn', type: 'button', text: 'Choose subtopics', onclick: returnToScope })))];
    if (!state.sheet) makeSheet();
    const set = (k, v) => { state.ws[k] = v; state.sheet = null; render(); };
    const usesChallenge = state.ws.mix === 'challenge' || state.ws.mix === 'full';
    const challengeCount = state.sheet.levelCount?.[5] || 0;
    const typesUsed = state.sheet.challengeTypesUsed || 0;
    const shortage = state.sheet.items.length < state.ws.count;
    const counts = state.sheet.levelCount && Object.entries(state.sheet.levelCount).map(([level, n]) => `Level ${level}: ${n}`).join(' · ');
    const challengeNote = !usesChallenge ? '' : !challengeCount
      ? (state.ws.challengeScope === 'strict'
        ? 'No Challenge questions match this selection. Try adding topics, allowing all question types, or choosing Include related topics.'
        : 'No Challenge questions match this selection. Try adding a topic or allowing all question types.')
      : `${plural(challengeCount, 'Challenge question')} from ${plural(typesUsed, 'question family')}. ${typesUsed === 1 && challengeCount > 1 ? 'This sheet uses different versions of the same family. ' : ''}`.trim();
    const text = usesChallenge ? '' : coverageNote(scopeList(), true), fine = narrowNote();
    return [h('section', { class: 'block no-print' },
      h('div', { class: 'block-head' }, h('h2', { text: 'Print a worksheet' }), h('p', { text: 'A fixed set of questions mixed across your scope, with an answer key of worked solutions on a new page.' })),
      h('div', { class: 'scope-bar' }, h('span', { class: 'cap', text: 'On' }), ...scopeList().slice(0, 14).map(c => h('span', { class: `st c${c.split('.')[0]}`, text: pickText(c), title: pickTitle(c) })),
        state.scope.size > 14 ? h('span', { class: 'muted', text: `+${state.scope.size - 14} more` }) : null,
        h('button', { class: 'link', type: 'button', text: 'Change', onclick: returnToScope })),
      fine ? h('p', { class: 'scope-note', text: fine.replace(' Exam questions and reviews cover the whole subtopic.', '') }) : null,
      text ? h('p', { class: 'scope-note', text }) : null,
      usesChallenge && !challengeCount ? h('p', { class: 'scope-note', text: worksheetChallengeNote() }) : null,
      usesChallenge && (challengeNote || shortage) ? h('p', { class: 'scope-note', role: 'status', text: [shortage ? `Found ${state.sheet.items.length} of ${state.ws.count} requested questions. No repeats or questions from unselected levels were added.` : '', challengeNote, state.ws.mix === 'full' ? counts : ''].filter(Boolean).join(' ') }) : null,
      h('div', { class: 'ws-opts' },
        h('div', { class: 'f' }, h('label', { for: 'ws-count', text: 'Questions' }),
          h('select', { class: 'select', id: 'ws-count', onchange: e => set('count', +e.target.value) }, ...[5, 10, 15, 20].map(n => h('option', { value: String(n), text: String(n), selected: n === state.ws.count })))),
        h('div', { class: 'f' }, h('label', { for: 'ws-mix', text: 'Level mix' }),
          h('select', { class: 'select', id: 'ws-mix', onchange: e => set('mix', e.target.value) }, ...Object.entries(MIXES).map(([k, [t]]) => h('option', { value: k, text: t, selected: k === state.ws.mix })))),
        usesChallenge ? h('div', { class: 'f' }, h('label', { for: 'ws-challenge-scope', text: 'Challenge topics' }),
          h('select', { class: 'select', id: 'ws-challenge-scope', onchange: e => { set('challengeScope', e.target.value); document.getElementById('ws-challenge-scope')?.focus(); } },
            ...[['strict', 'Selected topics only'], ['related', 'Include related topics']].map(([value, text]) => h('option', { value, text, selected: value === state.ws.challengeScope })))) : null,
        h('div', { class: 'f' }, h('label', { for: 'ws-space', text: 'Working space in print' }),
          h('select', { class: 'select', id: 'ws-space', onchange: e => { state.ws.space = e.target.value; render(); document.getElementById('ws-space')?.focus(); } },
            ...[['standard', 'Standard'], ['extra', 'Extra'], ['none', 'None']].map(([value, text]) => h('option', { value, text, selected: value === state.ws.space })))),
        h('button', { class: 'btn ghost', type: 'button', text: 'New set of questions', onclick: () => { state.ws.selectionVersion = 2; set('seed', state.ws.seed + 1); } }),
        h('span', { class: 'sp' }),
        h('button', { class: 'btn ghost', type: 'button', text: 'Copy link to this worksheet', onclick: e => copy(scopeLink({ ws: serializeWs(state.ws) }), e.target) }),
        h('button', { class: 'btn', type: 'button', text: 'Print or save as PDF', disabled: !state.sheet.items.length, onclick: () => window.print() }))),
      state.sheet.items.length ? sheetDoc() : null];
  }

  // ── start ────────────────────────────────────────────────────────────────
  // A course's generators arrive after the page (practice-load.js). wanted: the last course asked for.
  let wanted = null;
  function loadingNote() { const n = document.createElement('div'); n.className = 'loading'; n.setAttribute('role', 'status'); n.textContent = 'Loading practice…'; return n; }
  function withCourse(id, then) {
    wanted = id;
    if (LOAD.ready(id)) return then();
    closeFilters(false);
    practiceContent.replaceChildren(loadingNote());
    LOAD.load(id).then(() => { if (wanted === id) then(); }, () => {
      if (wanted !== id) return;
      practiceContent.replaceChildren(h('main', { class: 'prac' }, h('section', { class: 'block qcard practice-empty practice-welcome', role: 'alert' },
        h('h2', { text: 'Practice could not load' }),
        h('p', { class: 'muted', text: 'Check your internet connection, then try again. Your progress is safe.' }),
        h('button', { class: 'btn', type: 'button', text: 'Try again', onclick: () => withCourse(id, then) }))));
    });
  }
  let started = false;
  function openCourse(id) {
    if (started && id !== C.id) { useCourse(id, null); saveScope(); }
    if (!started) {
      started = true;
      useCourse(id, params);
      if (!explainerPane) setLuckyEnabled = window.QBLucky?.register({ pick: pickLucky });
      window.QB_PRACTICE = { state, get learner() { return C.learner; }, get course() { return C.id; } };   // for tests and debugging
      mobileFilters.addEventListener('change', () => closeFilters(false));
    }
    render();
  }
  // The course switch in the top bar: the same page, the other course's scope and progress.
  if (window.QB_COURSE && !explainerPane) window.QB_COURSE.onChange(id => { if (id !== wanted) withCourse(id, () => openCourse(id)); });
  const firstCourse = validCourse(window.QB_COURSE ? window.QB_COURSE.get() : params.get('course') || HOME);
  withCourse(firstCourse, () => openCourse(firstCourse));
})();
