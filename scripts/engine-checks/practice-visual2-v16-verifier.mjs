const K="t3-v2-bead-delivery/";
function check(q,T,n){
  const s=q.params; T.require(q.course==="ai-hl"&&q.syllabus.join()===(n>=3?"3.10,3.1":"3.10")&&q.level===n&&q.calculator===(n>=4),"course, syllabus and calculator");
  const a={}, b={};
  for(const shape of q.graph.shapes.filter(x=>x.type==="point")){
    const m=/^([A-Z/]+) \((\d+), (\d+)\)$/.exec(shape.label);
    T.require(!!m,"diagram shows separate ordered readings");
    for(const k of m[1].split("/"))(shape.at[0]<14?a:b)[k]=[+m[2],+m[3]];
  }
  const p={};for(const k of Object.keys(a)){
    T.require(!!b[k]&&a[k][1]===b[k][1],"each waypoint has matching heights");
    p[k]=[a[k][0],b[k][0],b[k][1]];
    T.require(p[k].every((x,i)=>x===s.pts[k][i]),"rendered coordinates equal route data");
  }
  return {s,p};
}
const d=(p,k,l)=>p[l].map((x,i)=>x-p[k][i]),quad=v=>v.reduce((h,x)=>h+x*x,0);
const route=(p,rr)=>rr.slice(1).map((k,i)=>Math.sqrt(quad(d(p,rr[i],k)))).reduce((sum,x)=>sum+x,0);
export default {
  [K+"read-a-projected-coordinate/graph"]:(q,T)=>{const {s,p}=check(q,T,1);return {a:p[s.k][s.j]};},
  [K+"recover-directed-component/graph"]:(q,T)=>{const {s,p}=check(q,T,2),v=d(p,s.k,s.l);return {a:v[s.j],b:v[s.z]};},
  [K+"compare-move-length-and-component/graph"]:(q,T)=>{const {s,p}=check(q,T,3),v=d(p,s.k,s.l);return {a:v[s.j],b:quad(v)};},
  [K+"separate-spool-from-displacement/graph"]:(q,T)=>{const {s,p}=check(q,T,4),n=route(p,s.routes[s.i]),l=Math.sqrt(quad(d(p,"O","T")));T.require(n>l,"nonstraight route");return {a:n,b:n-l};},
  [K+"choose-route-under-constraints/graph"]:(q,T)=>{
    const {s,p}=check(q,T,5), lengths=s.routes.map(r=>route(p,r));
    if(s.mode==="budget"){
      const fit=lengths.map((v,i)=>v<=s.cap?i:-1).filter(i=>i>=0);
      T.require(fit.length===1,"exactly one route within the budget");
      return {a:d(p,"O","T")[s.j],b:Math.abs(lengths[0]-lengths[1]),c:{optionValue:fit[0]}};
    }
    const blocked=["Q","P","R","S"].filter(k=>p[k][2]===s.bottom&&p[k][0]>0&&p[k][0]<s.limit&&p[k][1]===p.Q[1]);
    T.require(blocked.length===1&&blocked[0]==="Q","unique forbidden bead visible in both views");
    const allowed=s.routes.findIndex(x=>!x.includes(blocked[0]));
    T.require(allowed>=0&&lengths[allowed]>s.cap,"stock must increase after enforcing region");
    const extra=Array.from({length:25},(_,i)=>i).find(i=>s.cap+i>=lengths[allowed]);
    return {a:{optionValue:0},b:lengths[allowed],c:extra};
  }
};
