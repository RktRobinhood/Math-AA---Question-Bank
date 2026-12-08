/* Independent enumeration of ordered arrangements and report partitions. */
const A="ABCDE", words=[];
for(const a of A)for(const b of A)for(const c of A)if(a!==b&&a!==c&&b!==c)words.push(a+b+c);
function report(code,test){
 let exact=0,total=0;for(let i=0;i<3;i++){exact+=code[i]===test[i];total+=test.indexOf(code[i])!==-1;}
 return [exact,total-exact].toString();
}
const K="t1-v2-code-board/";
function base(q,T,l){
 T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.10"&&q.calculator===false&&q.level===l,"AA HL counting, no GDC");
 T.require(q.table.rows.length>0&&q.table.rows.every(r=>r.length===q.table.head.length),"visible rectangular report table");
}
const pool=s=>words.filter(w=>s.rows.every(([t,a])=>report(w,t)===a.toString()));
export default {
 [K+"read-score/table"]:(q,T)=>{base(q,T,1);const s=q.params;return {a:Number(report(s.secret,s.guess).split(",")[1])};},
 [K+"count-restricted-codes/table"]:(q,T)=>{base(q,T,2);const {letter,slot}=q.params;return {a:words.filter(w=>w.includes(letter)&&w[slot-1]!==letter).length,b:words.filter(w=>!w.includes(letter)).length};},
 [K+"count-after-one-clue/table"]:(q,T)=>{base(q,T,3);const {g,a}=q.params;return {a:words.filter(w=>report(w,g)===a.toString()).length};},
 [K+"combine-two-code-clues/table"]:(q,T)=>{base(q,T,4);return {a:pool(q.params).length};},
 [K+"choose-a-diagnostic-code-test/table"]:(q,T)=>{base(q,T,5);const s=q.params,choices=pool(s),n=choices.length;
  const counts=s.tries.map(t=>new Set(choices.map(w=>report(w,t))).size);
  const successful=s.tries.filter((_,i)=>counts[i]===n);
  T.require(n>=4, "genuine remaining pool");
  if(successful.length===2)T.require(successful.filter(t=>choices.includes(t)).length===1,"tie-break unique");
  const winner=successful.length===0?"Neither test":successful.length===1?successful[0]:successful.find(t=>choices.includes(t));
  return {a:n,b:counts[s.order[0]],c:{optionValue:winner}};
 }
};
