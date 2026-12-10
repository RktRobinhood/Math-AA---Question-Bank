/* Independently count the outcomes of a finite uniform cube model. */
const key="t4-v09-deduction-clue-cards/";
const base=(q,T,l)=>{T.require(q.course==="aa-hl"&&q.syllabus.join()==="4.13"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.table.rows.length===4&&q.table.rows.every(r=>r.length===2),"shared compact two-column evidence card");};
function counts({p,a,b,c},d){
 const cases=[0,0,0,0,0,0];
 for(let i=0;i<20;i++)for(let j=0;j<20;j++)for(let k=0;k<20;k++){
  const A=i<p,first=j<(A?a:b),second=k<(A?c:d);
  if(first)cases[A?0:1]++;
  else cases[A?2:3]++;
  if(first&&second)cases[A?4:5]++;
 }
 return cases;
}
const post=(r,a,b)=>r[a]/(r[a]+r[b]);
export default {
  [key+"find-one-first-clue-path/table"]:(q,T)=>{base(q,T,1);const r=counts(q.params,q.params.d);return {a:r[0]/8000};},
  [key+"combine-both-first-clue-paths/table"]:(q,T)=>{base(q,T,2);const r=counts(q.params,q.params.d);return {a:r[1]/8000,b:(r[0]+r[1])/8000};},
  [key+"compare-knowing-the-clue-is-present-or-absent/table"]:(q,T)=>{base(q,T,3);const r=counts(q.params,q.params.d);return {a:post(r,0,1),b:post(r,2,3)};},
  [key+"measure-the-reversal-after-two-clues/table"]:(q,T)=>{base(q,T,4);const r=counts(q.params,q.params.d),a=post(r,0,1),b=post(r,4,5);T.require(a>.5&&b<.5,"actual reversal of most likely source");return {a,b};},
  [key+"set-a-threshold-for-an-alternative-clue/table"]:(q,T)=>{base(q,T,5);const r=counts(q.params,q.params.d),s=counts(q.params,q.params.alt);const a=post(r,4,5),c=post(s,4,5);
    let lo=0,hi=1;for(let i=0;i<55;i++){const m=(lo+hi)/2;if(r[4]/(r[4]+r[5]*20*m/q.params.d)>=.6)lo=m;else hi=m;}
    T.require(a<.5&&c>.6&&lo>q.params.alt/20&&lo<q.params.d/20,"real diagnostic threshold with opposite alternatives");return {a,b:lo,c};}
};
