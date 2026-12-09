/* Independent direct evaluation and reconstruction from graph data. */
function rational(q,T){
  const u=q.params,{a,h,k,s,d,x}=u,f=x=>k+a/(x-h),v=X=>f(X+s)+d;
  T.require(q.course==="aa-sl"&&!q.calculator&&f(x)===u.y,"exact marked reciprocal point");
  if(q.level===1)return {a:q.graph.asymptotes[0].x,b:q.graph.asymptotes[1].y};
  if(q.level===2)return {a:f(x)};
  if(q.level===3){
    const c=u.y*(x-h)-k*(x-h);
    const zero=(-c+k*h)/k;
    T.require(Math.abs(f(zero))<1e-10,"untransformed exact zero");
    return {a:h,b:k,c,d:zero};
  }
  if(q.level===4)return {a:h,b:k};
  const H=h-s,K=k+d,X=(K*H-a)/K;
  T.require(Math.abs(v(X))<1e-10&&v(x-s)===f(x)+d,"translated zero and exact point");
  return {a:H,b:K,c:X};
}
function expo(q,T){
  const u=q.params,{A,b,k}=u;
  const f=z=>k+A*Math.pow(b,z);
  if(q.graph){
    T.require(q.graph.points.every(p=>Math.abs(p.y-f(p.x))<1e-10),"graph agrees with the model");
    const P=q.graph.points;
    if(q.level===1)return {a:q.graph.asymptotes[0].y,b:P[0].y};
    if(q.level===3)return {a:k,b:P[0].y-k,c:(P[1].y-k)/(P[0].y-k)};
    const Y=P.map(p=>p.y),det=2*Y[1]-Y[0]-Y[2],C=(Y[1]*Y[1]-Y[0]*Y[2])/det;
    const B=(Y[1]-C)/(Y[0]-C),amp=Y[0]-C;
    T.require(q.graph.asymptotes.length===0&&Math.abs(Y[2]-(C+amp*B*B))<1e-8,"hidden asymptote is independently recoverable");
    return {a:B,b:amp,c:C,d:C+amp/B};
  }
  if(q.level===2)return {a:k};
  return {a:f(-u.e),b:k};
}
export default {"fn-midterm-reciprocal-sketch/read-reciprocal-asymptotes/graph": rational,
"fn-midterm-reciprocal-sketch/sketch-a-shifted-reciprocal/equation": rational,
"fn-midterm-reciprocal-sketch/read-a-signed-reciprocal/graph": rational,
"fn-midterm-reciprocal-sketch/sketch-from-a-rational-quotient/equation": rational,
"fn-midterm-reciprocal-sketch/translate-and-sketch-a-reciprocal/graph": rational,
"fn-midterm-exponential-sketch/read-an-exponential-asymptote/graph": expo,
"fn-midterm-exponential-sketch/sketch-an-exponential-from-two-points/equation": expo,
"fn-midterm-exponential-sketch/find-the-exponential-base/graph": expo,
"fn-midterm-exponential-sketch/sketch-a-reflected-or-decaying-exponential/equation": expo,
"fn-midterm-exponential-sketch/recover-a-hidden-exponential-asymptote/graph": expo};
