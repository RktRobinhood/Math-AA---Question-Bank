const K="t3-v2-twin-dial/";
const rad=x=>x*Math.PI/180;
const near=(a,b)=>Math.abs(a-b)<1e-8;
function basic(q,T,n){
 T.require(q.course==="aa-sl"&&q.level===n&&!q.calculator,"course/level policy");
 const offset=q.params.mode?.startsWith("gate")?1:0;
 T.require(q.graph.shapes.length===(offset?10:9),"complete dial");
 for(const [a,b] of q.graph.shapes.slice(3+offset,5+offset).map(x=>x.to)) T.require(near(a*a+b*b,1),"needle end on unit circle");
 return q.params;
}
const matches=(p,relation)=>Array.from({length:181},(_,x)=>x).filter(x=>relation(2*Math.cos(rad(p.angle))*Math.sin(rad(x)),(p.reverse?-1:1)*Math.sin(2*rad(x))));
export default {
 [K+"read-a-pointer-sign/graph"]:(q,T)=>{const s=basic(q,T,1);return {a:{optionValue:Math.sign(Math.round(q.graph.shapes[s.target==="A"?3:4].to[1]*1000))}};},
 [K+"find-the-faster-reading-exactly/graph"]:(q,T)=>{const s=basic(q,T,2);return {a:Math.sin(2*Math.atan2(s.y,s.sign*s.x))};},
 [K+"compare-mirrored-dial-positions/graph"]:(q,T)=>{const s=basic(q,T,3);return {a:{optionValue:Math.sign(Math.sin(2*rad(s.angle)))},b:{optionValue:Math.sign(Math.sin(2*rad(s.axis==="vertical"?180-s.angle:-s.angle)))}};},
 [K+"recover-the-nonzero-signed-match/graph"]:(q,T)=>{const s=basic(q,T,4),xs=matches(s,near);
   T.require(xs.length===3&&xs[0]===0&&xs[2]===180,"both zero endpoints retained");
   return {a:xs[1],b:xs.length};},
 [K+"classify-distance-matches-with-side-rule/graph"]:(q,T)=>{const s=basic(q,T,5),xs=matches(s,(a,b)=>Math.abs(a)>1e-8&&near(Math.abs(a),Math.abs(b)));
   T.require(xs.length===2&&Math.sin(2*rad(xs[0]))>0&&Math.sin(2*rad(xs[1]))<0,"one positive and one negative doubled reading");
   const passed=xs.filter(x=>s.mode==="all"||(s.mode==="above"?Math.sin(2*rad(x))>0:s.mode==="opposite"?Math.sin(2*rad(x))<0:s.mode==="gate-open"?s.lo<x&&x<s.hi:s.lo<=x&&x<=s.hi));
   return {a:xs[0],b:xs[1],c:{optionValue:passed.length===2?0:passed.length===0?3:passed[0]<90?1:2}};
 }
};
