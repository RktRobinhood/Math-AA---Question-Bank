// Independent algebra, interval checking and trigonometry for the first two Wave 3 families.
export default {
  "fn-wave3-composite-calibration/distinguish-reflected-affine-rules/equation": (q, T) => {
    const {mode, k, c, v, runLow, runHigh, bandLow, bandHigh, response} = q.params;
    const legal = (m, x) => {
      const reading = m * x + (c - m * v);
      return runLow <= x && x <= runHigh && bandLow <= reading && reading <= bandHigh;
    };
    const roots = (r) => {
      // Solve the expanded quadratic using its discriminant, not the generator's distance formula.
      const a = k*k, b = -2*a*v, c0 = a*v*v-r, den = 2*a, sd = Math.sqrt(b*b-4*a*c0);
      return [...new Set([(-b-sd)/den, (-b+sd)/den])];
    };
    T.require(q.marks === 13 && q.calculator === false && bandHigh > bandLow, "AA non-calculator scope and marks");
    const span = T.range(runLow, runHigh, 0.25);
    const pos = span.filter(x => legal(k, x)), neg = span.filter(x => legal(-k, x));
    if (mode === "cross") {
      T.require(pos.length > 0 && pos.length < span.length && neg.length > 0 && neg.length < span.length, "each rule works only on part of the window");
      const deviations = span.map(x => Math.abs(k*x-k*v)), radius = Math.max(...deviations);
      T.require(deviations.some(x => x > radius - 1), "any smaller tolerance fails");
      const contribution = pos.length && neg.length ? "cross" : "none";
      return {a:k,b:c,c:T.optionWhere(q,"c",value=>value===contribution),d:radius,e:Math.max(...deviations.map(x=>x*x))};
    }
    T.require((pos.length > 0) !== (neg.length > 0), "exactly one calibration works somewhere");
    const allowed = pos.length ? pos : neg, m = pos.length ? k : -k;
    const min = allowed.at(0), max = allowed.at(-1), allowedRoots = roots(response).filter(x=>legal(m,x));
    T.require(legal(m,min) && legal(m,max) && !legal(m,min-0.125) && !legal(m,max+0.125), "closed operating region with tight endpoints");
    const aOut = ((k*min)-(k*v))**2, bOut = ((k*max)-(k*v))**2;
    const outMin = Math.min(aOut, bOut), outMax = Math.max(aOut, bOut);
    let expected;
    if (mode === "closed" || mode === "interior") {
      T.require(allowedRoots.length === 1, "unique operating preimage");
      T.require(mode === "closed" ? allowedRoots[0] === min || allowedRoots[0] === max
        : allowedRoots[0] > min && allowedRoots[0] < max, "requested boundary or interior branch");
      expected = allowedRoots[0];
    } else {
      T.require(allowedRoots.length === 0, "target not attainable by selected rule");
      const outcome = response < outMin ? "below" : response > outMax ? "above" : "yes";
      T.require(outcome === mode, "failure generated on the intended side");
      expected = T.optionWhere(q,"f",value=>value===outcome);
    }
    return {a:k,b:c,c:T.optionWhere(q,"c",v=>v===(pos.length ? "plus" : "minus")),d:min,e:max,f:expected};
  },
  "t3-wave3-hinged-prism-cover/recover-and-test-two-folded-profiles/diagram": (q, T) => {
    const {panel, L, volume, scenario, angleA, wMax, hMax, minHead, lowWidth} = q.params;
    const area = (1/2) * (2*volume/L);
    const D = panel**4 - 4*area**2;
    T.require(D > 0 && q.marks === 13 && q.calculator, "two distinct positive profiles and AI calculator scope");
    // In x^2, solve the quadratic obtained by substituting h = area/x.
    const profiles = [-1, 1].map(s => {
      const x = Math.sqrt((panel**2 + s*Math.sqrt(D))/2), height = Math.sqrt(panel**2-x**2);
      T.require(T.close(x*height*L,volume) && x>0 && height>0, "both branches independently reconstruct the volume");
      return {width:2*x,height,angle:Math.asin(height/panel)*180/Math.PI};
    });
    let outcome;
    if (scenario === "cap") {
      T.require(profiles.every(o=>o.width <= lowWidth), "either floor width is legal before reducing the cap");
      const max = Math.ceil(profiles[0].height);
      outcome = T.range(0,max).filter(cap=>profiles.filter(o=>o.height <= cap).length === 1).at(-1);
    } else if (scenario === "footprint") {
      T.require(profiles.every(o=>o.height>=minHead), "headroom allows both profiles at the exact minimum width");
      outcome = Math.max(...profiles.map(o=>o.width));
    } else {
      const [a,b] = profiles.map(o=>o.width <= wMax && o.height <= hMax);
      const result = a ? b ? "both" : "a" : b ? "b" : "neither";
      T.require(result === scenario, "generator samples the labelled branch with inclusive limits");
      outcome = T.optionWhere(q,"e",value=>value===result);
    }
    return {a:area,b:profiles[0].width,c:profiles[1].height,d:profiles[angleA?0:1].angle,e:outcome};
  },
};
