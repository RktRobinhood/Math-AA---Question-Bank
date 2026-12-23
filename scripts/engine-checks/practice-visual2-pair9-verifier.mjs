const integral=(z,a,b)=>{
 const n=480,w=(b-a)/n, f=x=>z.k/(z.s+x);
 let sum=f(a)+f(b);
 for(let i=1;i<n;i++)sum+=(i%2?4:2)*f(a+i*w);
 return sum*w/3;
};
const equal=(x,y)=>Math.abs(x-y)<0.0005;
const cutChecks={
 "cut-read-interval":z=>[z.end-z.left],
 "cut-left-area":z=>[integral(z,0,z.u)],
 "cut-compare-width-area":z=>{const l=integral(z,0,z.u), r=integral(z,z.u,z.end);return [l,r,l>r?1:2];},
 "cut-find-balance":z=>{const x=Array.from({length:z.end-1},(_,i)=>i+1).find(x=>equal(integral(z,0,x),integral(z,x,z.end)));return [integral(z,0,z.end),x];},
 "cut-recover-right-edge":z=>{const l=integral(z,0,z.u),x=Array.from({length:110},(_,i)=>i+z.u+1).find(x=>equal(l,integral(z,z.u,x)));return [l,x,integral(z,z.u,z.limit)-l];},
 "cut-infer-curve-shift":z=>{const s=Array.from({length:14},(_,i)=>i+1).find(s=>equal(integral({...z,s},0,z.cut),integral({...z,s},z.cut,z.end)));return [s,integral({...z,s},0,z.u)-integral({...z,s},z.u,z.end)];},
};

const rad=Math.PI/180, s=x=>Math.sin(rad*x), reading=(t,a)=>2*s(t)*Math.cos(rad*a);
const dialChecks={
 "dial-reflected-angle":z=>[-z.a],
 "dial-cancel-readings":z=>[s(z.start+z.side*z.a),s(z.start-z.side*z.a),0],
 "dial-nonzero-centre":z=>[reading(z.t,z.a),reading(z.t+z.offset,z.a)],
 "dial-zero-retest":z=>[reading(z.start+90,z.a),0,z.turns.indexOf(90)+1],
 "dial-detection-threshold":(z,T)=>{const a=z.q.map(t=>Math.abs(reading(t,z.a)-reading(t,z.b))); T.require(a.filter(x=>x>=z.limit).length===1,"exactly one distinct test");return [...a,a.findIndex(x=>x>=z.limit)+1];},
 "dial-infer-two-settings":(z,T)=>{
  const x=Number(z.x.toFixed(5)),y=Number(z.y.toFixed(5)),matches=[];
  for(const p of [15,25,30,40,50,60,65,75])for(const a of [15,25,35,45,55,65,75])if(Math.abs(reading(p,a)-x)<.00001&&Math.abs(reading(p+90,a)-y)<.00001)matches.push([p,a]);
  T.require(matches.length===1,"rounded display determines both settings");return matches[0];}
};
const wrap=(prefix,defs,course)=>Object.fromEntries(Object.entries(defs).map(([id,f])=>[prefix+"/"+id+"/graph",(q,T)=>{
 T.require(q.course===course&&q.graph.alt.length>12,"correct course and meaningful diagram alternative");
 return Object.fromEntries(f(q.params,T).map((value,index)=>["abcd"[index],Math.abs(value)<1e-12?0:value]));
}]));
export default {...wrap("t5-v2-balance-cut",cutChecks,"ai-hl"),...wrap("t3-v2-optical-dial",dialChecks,"aa-hl")};
