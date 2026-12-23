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
      {type:"line",from:[0.5,-3],to:[0.5,6.5],dashed:true,label:"x = b"},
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
        ? T`As $u$ increases, $h$ only increases or only decreases, from ${F(0)} to ${F(end)}. There is one tangent for $h\in[\,${v(low)},\,${v(peak)}\,]$ and none elsewhere.`
        : T`The value of $h$ increases to ${F(peak)} at $u=${v(b)}$ and then decreases. There are two different positions of $P$ only for $${v(highEnd)}\le h<${v(peak)}$. At the maximum there is only one.`;
      const one = low === highEnd ? T`When $h=${v(peak)}$ there is exactly one position of $P$. Outside $[${v(low)},\,${v(peak)}]$ there is none.`
        : T`There is one tangent for $${v(low)}\le h<${v(highEnd)}$ or $h=${v(peak)}$, and none outside $[${v(low)},\,${v(peak)}]$.`;
      return {
        params:{L,b,a,position,end,low,highEnd,peak,points,tested,window,window2,decision},
        graph:example,
        stem:T`A curve has equation $y=${c(k)}x^{2}$. The point $P$ on the curve has $x$-coordinate $u$, where $0\le u\le${v(L)}$. The tangent to the curve at $P$ meets the vertical line $x=${v(b)}$ at the point $M$. Let $h$ be the $y$-coordinate of $M$. The diagram shows an example of the points $P$ and $M$ for a different curve. It is not drawn for the values in this question.`,
        parts:[
          P(T`The derivative is $\dfrac{\mathrm{d}y}{\mathrm{d}x}=Ax$. Find the value of $A$.`,1,ans.int(a),T`Differentiation gives $\dfrac{\mathrm{d}y}{\mathrm{d}x}=${v(a)}x$.`),
          P("By finding the equation of the tangent at $P$, decide which expression gives $h$ in terms of $u$.",3,choice(rng,[
            O("height",T`$h=${expression}$`,"Use the $y$-coordinate and the gradient at $P$."),
            O("reverse",T`$h=${reverse}$`,"The tangent passes through $P$. Check the sign of the last term."),
            O("wrong",T`$h=${wrong}$`,"The gradient at $P$ is a multiple of $u$, not of $u^2$.")
          ],"height"),T`Differentiation gives $\dfrac{\mathrm{d}y}{\mathrm{d}x}=${v(a)}x$, so at $x=u$ the tangent is $y=${v(a)}u(x-u)+${c(k)}u^{2}$.`,
          T`Substituting $x=${v(b)}$ and simplifying gives $h=${expression}$.`),
          P(T`Sketch the graph of $h$ against $u$ for $0\le u\le${v(L)}$. Hence find the number of different values of $u$ for which $h=${v(tested)}$.`,5,ans.int(count(tested)),
            T`Write $h$ as $h=${v(h(b))}-${c(k)}(u${b > 0 ? '-' + v(b) : b < 0 ? '+' + v(-b) : ''})^{2}$. Only values with $0\le u\le${v(L)}$ are counted.`,
            classify,...(outside?[]:[one]),T`The number of values of $u$ for this value of $h$ is ${F(count(tested))}.`),
          P(T`Consider the values of $h$ with $${v(window2[0],2)}\le h\le${v(window2[1],2)}$. For which of these values are there exactly two possible positions of $P$?`,4,choice(rng,[
            O("all","All of these values","This is correct only if every value in the interval gives two positions of $P$."),
            O("some","Some of these values, but not all","This is correct only if some values in the interval give two positions of $P$ and others do not."),
            O("none","None of these values","This is correct only if no value in the interval gives two positions of $P$.")
          ],decision),classify,decision === "all" ? "The whole interval is in the range where there are two positions of $P$."
            : decision === "some" ? "Part of the interval is in the range where there are two positions of $P$ and part of it is not."
            : "No value in the interval gives two positions of $P$.")
        ]
      };
    }
  });
})(typeof window === "undefined" ? globalThis : window);
