export default {
  "t5-kinematics-distance/relative-velocity-gap-and-first-meeting/equation": (q, T) => {
    const { a, u, b, gap } = q.params;
    const relative = (t) => a * t + u - b;
    // Independently integrate the rate and locate both events by bisection.
    const signedGap = (t) => T.integrate(relative, 0, t, 32) - gap;
    const equal = T.bisect(relative, 0, 30);
    const meet = T.bisect(signedGap, equal, 30);
    T.require(relative(0) < 0 && relative(30) > 0 && signedGap(equal) < 0 && signedGap(30) > 0);
    T.require(equal > 0 && meet > equal);
    T.require(T.range(0, 20).every(i => signedGap(i*meet/20) + 1e-8 >= signedGap(equal)));
    T.require(T.close(signedGap(meet),0));
    return { a: equal, b: -signedGap(equal), c: meet, d: T.optionWhere(q, "d", v => v === "gap-stationary") };
  },
  "t5-kinematics-distance/distance-only-while-speed-increases/graph": (q, T) => {
    const { pts } = q.params;
    const picked = [];
    let distance = 0, delta = 0;
    for (let i=0; i<pts.length-1; i++) {
      const [x0,v0] = pts[i], [x1,v1] = pts[i+1];
      const slope = (v1-v0)/(x1-x0), v = t => v0+slope*(t-x0);
      T.require(x1>x0 && v0*v1>=0);
      // Speed derivative away from a zero: sign(v) multiplied by the velocity derivative.
      if (Math.sign(v((x0+x1)/2))*slope > 0) {
        picked.push(i);
        distance += T.integrate(t=>Math.abs(v(t)),x0,x1,16);
        delta += T.integrate(v,x0,x1,16);
      }
    }
    const key = {"0,2":"outer","1":"middle","0":"first","2":"last"}[picked.join()];
    T.require(Boolean(key) && distance>0 && !T.close(distance,delta));
    return { a: T.optionWhere(q,"a",v=>v===key), b: distance, c: delta };
  },
};
