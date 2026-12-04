(() => {
 'use strict';
 const runs = new WeakMap();
 function mount(device, lane) {
  const node = device.ownerDocument.createElement('div');
  node.className = 'neutral-watch-calc';
  node.dataset.lane = lane;
  device.replaceChildren(node);
  const calc = window.NeutralCalculator.mount(node, {mode: 'RAD'});
  const state = {node, calc, applied: 0, replaying: false};
  if (lane === 'watch') {
   node.addEventListener('click', event => {
    if (!state.replaying) {
     event.preventDefault();
     event.stopImmediatePropagation();
    }
   }, true);
   node.addEventListener('keydown', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
   }, true);
  }
  return state;
 }
 function renderWatch(device, {beat, key, crossed}) {
  const context = runs.get(device) || {};
  runs.set(device, context);
  const lastFocused = device.ownerDocument.activeElement;
  let state = context.watch;
  if (!state || state.applied > crossed.length) {
   state?.calc.destroy();
   state = context.watch = mount(device, 'watch');
  }
  if (!device.contains(state.node)) device.replaceChildren(state.node);
  if (state.applied !== crossed.length) {
   state.replaying = true;
   try {
    for (const step of crossed.slice(state.applied)) {
     const button = state.node.querySelector('[data-hh-key="' + step.key + '"]');
     if (!button || button.disabled) throw new Error('Unrecognised derivative key: ' + step.key);
     button.click();
    }
   } finally { state.replaying = false; }
   state.applied = crossed.length;
  }
  // The Watch device is a demonstration. Try owns its own interactive state.
  for (const control of state.node.querySelectorAll('button, input, select, [tabindex]')) {
   control.tabIndex = -1;
   if (control.tagName === 'BUTTON') control.setAttribute('aria-disabled', 'true');
  }
  const highlighted = key?.beat === beat ? key.key : '';
  for (const button of state.node.querySelectorAll('.key-tour-held')) {
   if (button.dataset.hhKey !== highlighted) button.classList.remove('key-tour-held');
  }
  if (highlighted) state.node.querySelector('[data-hh-key="' + highlighted + '"]')?.classList.add('key-tour-held');
  if (state.node.contains(device.ownerDocument.activeElement)) {
   if (lastFocused?.isConnected && !state.node.contains(lastFocused) && lastFocused !== device.ownerDocument.body) {
    lastFocused.focus({preventScroll: true});
   } else device.closest('.lw-stage').focus({preventScroll: true});
  }
 }
 function enterTry(device) {
  const context = runs.get(device) || {};
  runs.set(device, context);
  if (context.trial) {
   device.replaceChildren(context.trial.node);
  } else {
   const trial = context.trial = mount(device, 'try');
   const doc = device.ownerDocument;
   const task = doc.createElement('p');
   task.className = 'neutral-watch-task';
   task.append('Find g′(1) for ');
   const formula = doc.createElement('span');
   // Static, author-written MathML keeps the quotient legible at phone width.
   formula.innerHTML = '<math aria-label="g of x equals four cosine x divided by the quantity x plus one"><mi>g</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mn>4</mn><mi>cos</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow></mfrac></math>';
   task.append(formula, '. Use radians and give the gradient to 3 significant figures.');
   trial.node.prepend(task);
   const practice = doc.createElement('form');
   practice.className = 'neutral-watch-task derivative-check';
   practice.innerHTML = '<label>Gradient <input inputmode="decimal" autocomplete="off" placeholder="Your gradient"></label> <button type="submit">Check</button><output role="status"></output><details><summary>Hint</summary><p>Keep the denominator together: (x + 1). The point goes in the same command after the comma: x = 1.</p></details>';
   const field = practice.querySelector('input');
   const status = practice.querySelector('output');
   practice.addEventListener('submit', event => {
    event.preventDefault();
    const text = field.value.trim().replaceAll('−', '-');
    if (!text || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
     status.textContent = 'Enter a numerical gradient.';
     return;
    }
    const exact = -2 * Math.sin(1) - Math.cos(1);
    // Accept the 3 s.f. answer and more accurate values, not the next rounded value.
    if (Number(Number(text).toPrecision(3)) === Number(exact.toPrecision(3))) {
     status.textContent = 'Correct: −2.22 to 3 significant figures. The tangent falls from left to right.';
    } else {
     status.textContent = 'Not quite. Check RAD, the denominator brackets and x = 1.';
    }
   });
   trial.node.append(practice);
  }
  context.trial.calc.focus();
 }
 window.CalculatorLessonAdapter = Object.freeze({
  initialMode: new URLSearchParams(location.search).get('mode') === 'try' ? 'try' : 'watch',
  renderWatch, enterTry
 });
})();
