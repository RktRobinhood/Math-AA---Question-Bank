/* practice-load.js — fetches the generators of one course for the Practice page.

   The build joins the files of engine/generators/ into the few files of practice-bundle/, by the
   courses that use them, and lists each course's files on this script's own tag (data-aa-sl="...").
   This script comes before the engine, so the download starts at once; the generators are
   registered when everything has arrived, in the same order as the files in generators/, so a
   worksheet link gives the same sheet whichever courses were opened first. */
(function () {
  'use strict';
  const tag = document.currentScript;
  const parts = window.QB_PRACTICE_PARTS = window.QB_PRACTICE_PARTS || [];   // [[place, function], ...] not yet run
  const files = new Map();   // address -> promise
  const done = new Set();    // courses whose generators are registered
  const place = new Map();   // generator id -> place of its file
  const listed = course => (tag.getAttribute('data-' + course) || '').split(' ').filter(Boolean);

  function fetchFile(src) {
    if (!files.has(src)) {
      const attempt = left => new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => { s.remove(); if (left) setTimeout(() => attempt(left - 1).then(resolve, reject), 800); else reject(new Error('could not load ' + src)); };
        document.head.append(s);
      });
      const file = attempt(2);
      file.catch(() => files.delete(src));   // so that asking again tries again
      files.set(src, file);
    }
    return files.get(src);
  }
  function register() {
    const registry = window.QBEngine.registry;
    for (const [at, run] of parts.splice(0).sort((a, b) => a[0] - b[0])) {
      const from = registry.length;
      run();
      for (const g of registry.slice(from)) place.set(g.id, at);
    }
    registry.sort((a, b) => place.get(a.id) - place.get(b.id));
  }
  const load = course => Promise.all(listed(course).map(fetchFile)).then(() => { if (!done.has(course)) { register(); done.add(course); } });

  window.QB_PRACTICE_LOAD = { load, ready: course => done.has(course) };
  const first = window.QB_COURSE && window.QB_COURSE.get();
  if (first) listed(first).forEach(src => fetchFile(src).catch(() => {}));
})();
