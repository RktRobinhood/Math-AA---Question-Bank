/* Check equal squared distances independently of the generator's bisector form. */
const key="t3-v06-fair-exchange-street/";
const dist=(x,y,u,v)=>(x-u)**2+(y-v)**2;
const diff=(x,y,u,v)=>dist(x,y,0,0)-dist(x,y,u,v);
const roots=(px,py,u)=>[py-Math.sqrt(dist(px,py,0,0)-(px-u)**2),py+Math.sqrt(dist(px,py,0,0)-(px-u)**2)];
const base=(q,T,l)=>{T.require(q.course==="ai-sl"&&q.syllabus.join()===(l>=4?"3.5,1.8":"3.5")&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.graph.alt.includes("equal-distance line is not drawn"),"map leaves solution to student");};
export default {
  [key+"read-midpoint-of-fixed-kiosks/graph"]:(q,T)=>{base(q,T,1);const {m,h}=q.params;return {a:(2*m)/2,b:(2*h)/2};},
  [key+"find-slope-and-edge-crossing/graph"]:(q,T)=>{base(q,T,2);const {m,h}=q.params;const sy=(x)=>-diff(x,0,2*m,2*h)/(diff(x,1,2*m,2*h)-diff(x,0,2*m,2*h));return {a:sy(1)-sy(0),b:sy(0)};},
  [key+"reach-the-fair-point-on-a-street/graph"]:(q,T)=>{base(q,T,3);const {m,h,road,start,end}=q.params;const equal=Array.from({length:end-start+1},(_,i)=>start+i).filter(x=>diff(x,road,2*m,2*h)===0);T.require(equal.length===1,"one fair point on the finite street");return {a:equal[0],b:Math.abs(equal[0]-start)};},
  [key+"recover-the-single-possible-kiosk/graph"]:(q,T)=>{base(q,T,4);const {m,k}=q.params;const valid=roots(m+1,k,2*m).filter(b=>b>0);T.require(valid.length===1&&Math.abs(diff(m+1,k,2*m,valid[0]))<1e-8,"exactly one acceptable kiosk");return {a:valid[0],b:-2*m/valid[0]};},
  [key+"compare-two-fair-kiosk-positions/graph"]:(q,T)=>{base(q,T,5);const {m,y,limit}=q.params;const valid=roots(m-1,y,2*m);const walks=valid.map(b=>Math.abs(b-(y+2)));T.require(valid.every(b=>b>0&&Math.abs(diff(m-1,y,2*m,b))<1e-8),"two independently verified positive roots");const ok=walks.filter(d=>d<=limit);T.require(ok.length===1,"only one root meets the street limit");return {a:valid[0],b:valid[1],c:limit-ok[0]};}
};
