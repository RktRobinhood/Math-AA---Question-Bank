export default {
  "t1-ahl-partial-fractions/transport-decomposition-through-affine-input/equation": (q, T) => {
    const { m,n,p,q:p2,a,b } = q.params;
    const G = x => a / (m*x+n-p) + b / (m*x+n-p2);
    const ends = [(p-n)/m,(p2-n)/m].sort((a,b)=>a-b);
    const [r,s] = ends;
    // Solve the recombined numerator at two safe inputs instead of using the
    // authored coefficient scaling rule to obtain the answers.
    const common = x => G(x) * (x-r) * (x-s);
    const total = common(41)-common(40);
    const alpha = (common(40)-total*(40-r))/(r-s), beta = total-alpha;
    T.require(r<s && m!==1 && m!==-1 && T.close(alpha/(25-r)+beta/(25-s),G(25)));
    return { a:r, b:s, c:alpha, d:beta, e:T.optionWhere(q,"e",v=>v==="scale") };
  },
  "t5-ahl-substitution/quadratic-substitution-to-linear-partial-fractions/equation": (q, T) => {
    const { r,s,lo,hi } = q.params;
    const A=r+s, B=r*s, root=Math.sqrt(A*A-4*B);
    const a=(A-root)/2, b=(A+root)/2;
    const c=1/(b-a);
    const original=x=>2*x/(x**4+A*x*x+B);
    const integral=T.integrate(original,lo,hi,256);
    T.require(a>0 && a<b && integral>0);
    return { a:lo*lo, b:hi*hi, c:a, d:b, e:c, f:Math.exp(integral/c) };
  },
};
