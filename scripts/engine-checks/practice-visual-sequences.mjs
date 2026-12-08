/* Independent grid counting and incremental series checks for the visual pilot. */
const sum=items=>items.reduce((x,y)=>x+y,0);
const stage=(s,n)=>Array.from({length:s+2*(n-1)},()=>Array(s+2*(n-1)).fill(1)).flat().length;
const sizes=(s,n)=>Array.from({length:n},(_,i)=>stage(s,i+1));
const amounts=(a,n)=>Array.from({length:n},(_,i)=>Math.trunc(a * (0.5**i)));
const check=(q,T,count,marks)=>{
  T.require(q.course==="aa-sl"&&q.level===3&&!q.calculator&&q.marks===marks,"exact AA SL Exam-level route");
  T.require(q.graph.alt.length>10&&q.graph.shapes.length>=count,"stimulus and accessible information present");
};
export default {
  "t1-visual-dot-rings/first-stage-past-dot-target/graph":(q,T)=>{
    const {s,target}=q.params, ds=sizes(s,16), n=ds.findIndex(v=>v>=target)+1;
    check(q,T,sum(ds.slice(0,3)),6);
    T.require(q.graph.shapes.filter(x=>x.type==="circle").length===sum(ds.slice(0,3)),"every observed dot is drawn");
    return {a:ds[2]-2*ds[1]+ds[0],b:n};
  },
  "t1-visual-dot-rings/recover-stage-from-outer-ring/graph":(q,T)=>{
    const {s,r}=q.params, ds=sizes(s,16), n=ds.findIndex((v,i)=>i>0&&v-ds[i-1]===r)+1;
    check(q,T,sum(ds.slice(0,3)),6);
    T.require(n>2&&q.syllabus.join()==="1.2","unique ring count in scope");
    return {a:n,b:ds[n-1]};
  },
  "t1-visual-tile-allocation/tile-stage-and-first-target/graph":(q,T)=>{
    const {a,target}=q.params, rows=amounts(a,6), n=rows.findIndex((_,i)=>sum(rows.slice(0,i+1))>=target)+1;
    check(q,T,12,7);
    T.require(n>=4&&q.syllabus.join()==="1.3","first threshold is beyond displayed stages");
    const bars=q.graph.shapes.filter(p=>p.type==="polygon");
    T.require(bars.map(x=>Math.max(...x.points.map(y=>y[1]))).join()==="4,2,1","bar heights encode all three displayed amounts");
    return {a:rows[1]/rows[0],b:rows[5],c:n};
  },
  "t1-visual-tile-allocation/equal-total-arithmetic-difference/graph":(q,T)=>{
    const {a,n,x}=q.params, needed=sum(amounts(a,n));
    const valid=Array.from({length:26},(_,d)=>d).filter(d=>sum(Array.from({length:n},(_,i)=>x+i*d))===needed);
    check(q,T,12,7);
    T.require(valid.length===1&&valid[0]>0&&q.syllabus.join()==="1.3,1.2","unique positive common difference and exact scope");
    return {a:needed,b:valid[0]};
  }
};
