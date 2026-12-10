/* Independently simulate every turn, do not use the generator's crossover formula. */
function rows({a,b,e}){
  let x=Number(a+"e-"+e),y=Number(b+"e-"+e);
  return Array.from({length:24},()=>{const r=[x,y];x/=2;y-=y/4;return r;});
}
function base(q,T,l){
  T.require(q.course==="aa-sl"&&q.level===l&&q.calculator===(l>=4),"exact AA SL level and calculator policy");
  T.require(q.table.head.length===2&&q.table.rows.length===4&&q.table.rows.every(r=>r.length===2),"readable paired model table");
  T.require(q.syllabus.join()===(l<=2?"1.1":l===3?"1.1,1.5":"1.1,1.7,2.9"),"exact taught syllabus sections");
}
const key="t1-v02-fading-beacons/";
export default {
  [key+"normalize-an-opening-reading/table"]:(q,T)=>{base(q,T,1);const [[a]]=rows(q.params),[m,k]=a.toExponential().split("e").map(Number);return {a:m,b:k};},
  [key+"compare-two-turn-readings/table"]:(q,T)=>{base(q,T,2);const [a,b]=rows(q.params)[2];return {a,b};},
  [key+"recover-the-elapsed-turns/table"]:(q,T)=>{base(q,T,3);const rr=rows(q.params),seen=q.params.back;T.require(rr[seen][0]<rr[seen-1][0],"unique earlier reading");return {a:seen,b:rr[seen][1]};},
  [key+"first-turn-with-reversed-order/table"]:(q,T)=>{base(q,T,4);const rr=rows(q.params),i=rr.findIndex(([a,b])=>b>a+1e-14);T.require(i>=3&&i<=10,"crossover is beyond observed start and reachable");return {a:i,b:rr[i][1]};},
  [key+"overlap-the-detection-window/table"]:(q,T)=>{base(q,T,5);const rr=rows(q.params),cut=q.params.cut;
    const first=rr.findIndex(([a,b])=>b>a+1e-14),last=rr.findLastIndex(([a])=>a>=cut);
    const both=rr.filter(([a,b])=>a>=cut&&b>=cut&&b>a+1e-14).length;
    T.require(both===q.params.duration&&last>=first,"window has intended nonzero duration");
    return {a:first,b:last,c:both};
  }
};
