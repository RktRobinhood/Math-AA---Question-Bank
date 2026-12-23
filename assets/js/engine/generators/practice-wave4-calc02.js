/* Original Practice Wave 4: finite tangent contacts (ledger #319). */
(function (root) {
  "use strict";
  const E = root.QBEngine, {ans} = E;
  const T = String.raw;
  const P = (prompt, marks, answer, ...working) => ({prompt, marks, answer, working});
  const O = (value, text, why) => ({value, text, why});
  const choice = (rng, opts, key) => ans.choice(rng, opts.find(o => o.value === key), opts.filter(o => o.value !== key), opts.length);
  const F = (n, d = 1) => ans.frac(n, d).display.replace(/\d{4,}/g, x => x.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,"));
  const v = (n, d = 1) => F(n, d).slice(1, -1);
  const c = n => n === 1 ? "" : v(n);
  const sum = (n, term) => n === 0 ? "" : n < 0 ? "-" + c(-n) + term : c(n) + term;

  // Illustrative geometry only: the values are deliberately not the ones in the generated tasks.
  const example = {
    alt: "Example setup. P lies on the curve. The tangent at P meets the dashed vertical line, x equals b, at M. The y-coordinate of M is h.",
    shapes: [
      ...Array.from({length:24},(_,i)=>({type:"line",from:[i/8,(i/8)**2],to:[(i+1)/8,((i+1)/8)**2]})),
      {type:"line",from:[0.5,-3],to:[0.5,6.5],dashed:true,label:"Marker line"},
      {type:"line",from:[0.5,-2],to:[3,8],label:"Tangent"},
      {type:"point",at:[2,4],label:"P",dir:[-1,1]},
      {type:"point",at:[0.5,-2],label:"M",dir:[1,-1]},
      {type:"point",at:[2.78,7.73],label:"Curve",dot:false,dir:[-1,1]}
    ]
  };
  E.register({
    type:"t5-cw4-finite-rail-tangents", home:"ai-sl", notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["5.4","2.2"], skills:["SL5.4.tangent-equation","SL2.2.domain","SL2.2.range"],
    unknown:"count-contacts-under-height-range", representation:"words", format:"value", levels:[5], calculator:true,
    title:"Count tangents that can be fitted on a finite rail",
    build({rng}) {
      const m = rng.int(2, 5), L = 2 * m, a = 2 * rng.int(1, 3), k = a / 2;
      const position = rng.pick(["left-outside","right-outside","left-end","right-end","balanced","unbalanced"]);
      const b = position === "left-outside" ? -rng.int(1, 3) : position === "right-outside" ? L + rng.int(1, 3)
        : position === "left-end" ? 0 : position === "right-end" ? L
        : position === "balanced" ? m : rng.pick([m - 1, m + 1]);
      const h = u => a * b * u - k * u * u;
      const end = h(L), outside = b <= 0 || b >= L, low = Math.min(0, end);
      const highEnd = Math.max(0, end), peak = outside ? highEnd : h(b);
      const count = y => y < low || y > peak ? 0 : outside || y < highEnd || y === peak ? 1 : 2;
      const points = [low - 1, low, highEnd, peak, peak + 1].filter((x, i, xs) => xs.indexOf(x) === i);
      const tested = rng.pick(points);
      const mode = outside ? "none" : rng.pick(["none","all","straddle","touch","peak-touch"]);
      const window2 = mode === "all" ? [2 * highEnd, peak + highEnd]
        : mode === "straddle" && low < highEnd ? [2 * highEnd - 1, 2 * highEnd + 1]
        : mode === "straddle" || mode === "peak-touch" ? [2 * peak - 1, 2 * peak + 1]
        : mode === "touch" ? [2 * highEnd - 1, 2 * highEnd]
        : rng.pick([[2 * peak, 2 * peak + 2], [2 * low - 4, 2 * low - 2]]);
      const window = window2.map(x => x / 2);
      const [wl, wh] = window;
      const decision = outside || wh < highEnd || wl >= peak ? "none"
        : wl >= highEnd && wh < peak ? "all" : "some";
      const expression = sum(a * b, "u") + "-" + c(k) + T`u^{2}`;
      const reverse = sum(a * b, "u") + (b === 0 ? "" : "+") + c(k) + T`u^{2}`;
      const wrong = sum(a * b, "u^{2}") + "-" + c(k) + "u";
      const classify = outside
        ? T`The value of $h$ changes in one direction on the stated interval, from ${F(0)} to ${F(end)}. There is one tangent for $h\in[\,${v(low)},\,${v(peak)}\,]$ and none elsewhere.`
        : T`The height rises to ${F(peak)} at $u=${v(b)}$ and then falls. Two distinct contacts occur exactly for $${v(highEnd)}\le h<${v(peak)}$; the right-hand inequality is strict because at the peak the contacts coincide.`;
      const one = low === highEnd ? T`When $h=${v(peak)}$ exactly one contact is possible. Outside $[${v(low)},\,${v(peak)}]$ there is no contact.`
        : T`There is one tangent for $${v(low)}\le h<${v(highEnd)}$ or $h=${v(peak)}$, and none outside $[${v(low)},\,${v(peak)}]$.`;
      return {
        params:{L,b,a,position,end,low,highEnd,peak,points,tested,window,window2,decision},
        graph:example,
        stem:T`A cross-section has equation $y=${c(k)}x^{2}$. Choose a point $P$ on the curve with $x$-coordinate $u$, where $0\le u\le${v(L)}$. Draw the tangent at $P$ and extend it to meet the vertical line $x=${v(b)}$ at $M$. Let $h$ be the $y$-coordinate of $M$; it can be negative. The sketch uses one example to show how the points are related.`,
        parts:[
          P("Write the derivative as $Ax$. Find $A$.",1,ans.int(a),T`Differentiation gives $\dfrac{\mathrm{d}y}{\mathrm{d}x}=${v(a)}x$.`),
          P("Write the equation of the tangent at $P$. Which expression gives the $y$-coordinate $h$ at $M$?",3,choice(rng,[
            O("height",T`$h=${expression}$`,"Use the curve value and the derivative at the contact."),
            O("reverse",T`$h=${reverse}$`,"The tangent is shifted to pass through the curve point, not through the vertical axis."),
            O("wrong",T`$h=${wrong}$`,"The gradient is linear in the contact coordinate, not quadratic.")
          ],"height"),T`Differentiation gives $\dfrac{\mathrm{d}y}{\mathrm{d}x}=${v(a)}x$, so at $x=u$ the tangent is $y=${v(a)}u(x-u)+${c(k)}u^{2}$.`,
          T`Substituting $x=${v(b)}$ and simplifying gives $h=${expression}$.`),
          P(T`Sketch $h$ against $u$ on the stated interval. How many different values of $u$ give $h=${v(tested)}$?`,5,ans.int(count(tested)),
            T`Write the height as $h=${v(h(b))}-${c(k)}(u${b > 0 ? '-' + v(b) : b < 0 ? '+' + v(-b) : ''})^{2}$. Only contact coordinates on $0\le u\le${v(L)}$ count.`,
            classify,...(outside?[]:[one]),T`At the stated height there are ${F(count(tested))} distinct tangents.`),
          P(T`The value of $h$ lies in the closed interval $[${v(window2[0],2)},\,${v(window2[1],2)}]$. For every, some but not all, or none of the values of $h$ in this interval, are there exactly two possible positions for $P$?`,4,choice(rng,[
            O("all","Every value.","Every height in the interval would need to admit two distinct contacts."),
            O("some","Some values, but not all.","Some, but not all, heights in the interval would need to admit two distinct contacts."),
            O("none","No values.","No allowed height in the interval would admit two distinct contacts.")
          ],decision),classify,decision === "all" ? "The whole measured interval is in the two-contact range."
            : decision === "some" ? "The measured interval overlaps the two-contact range but also includes a height outside it."
            : "No height in the measured interval gives two distinct contacts.")
        ]
      };
    }
  });
})(typeof window === "undefined" ? globalThis : window);
