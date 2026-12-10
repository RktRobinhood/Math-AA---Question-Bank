/* Check the scoreboard by repeated substitution, separately from the closed form. */
const seq=({s,c})=>{let v=s;return Array.from({length:18},()=>{const out=v;v=v+v+c;return out;});};
const key="t1-v03-peg-score-proof/";
const base=(q,T,l)=>{T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.15"&&q.level===l&&q.calculator===(l===4),"course, proof scope and calculator policy");T.require(q.graph.alt.includes("Three pegs")&&q.graph.shapes.length===10,"one shared three-peg figure");};
const reason=(q,T,part)=>{
  const {s,c}=q.params, a=seq(q.params);
  T.require(q.parts[part].answer.kind==="self"&&q.parts[part].working.length===5&&q.parts[part].working.at(-1).includes("induction"),"complete model induction proof");
  T.require(a.every((v,i)=>v+c===(s+c)*2**i),"recursion preserves the asserted formula");
};
export default {
  [key+"identify-the-start-and-next-case/graph"]:(q,T)=>{base(q,T,1);const a=seq(q.params);return {a:a[0],b:a[1]};},
  [key+"reverse-the-recursive-step/graph"]:(q,T)=>{base(q,T,2);const a=seq(q.params);return {a:a[2],b:a[0]};},
  [key+"prove-the-total-score/graph"]:(q,T)=>{base(q,T,3);reason(q,T,1);
    const wrong=q.parts[0].prompt.match(/W_\{n\}=(\d+)\\times2\^\{n\}-(\d+)/);
    const actual=q.parts[1].prompt.match(/T_\{n\}=(\d+)\\times2\^\{n-1\}-(\d+)/);
    T.require(wrong&&actual&&wrong[1]===actual[1]&&wrong[2]===actual[2],"both displayed rules use the same coefficients and distinct exponents");
    const a=Number(wrong[1]), c=Number(wrong[2]), predicted=2*a-c;
    T.require(a-c===seq(q.params)[0]&&predicted!==seq(q.params)[0]&&predicted!==a,"copied rule fails the actual base case");
    return {a:predicted};},
  [key+"calibrate-prove-and-budget/graph"]:(q,T)=>{base(q,T,4);reason(q,T,1);const a=seq(q.params),k=a.findLastIndex(v=>v<=q.params.budget)+1;T.require(k===q.params.n&&a[k]>q.params.budget,"budget has unique maximal stack");return {a:a[1]-2*a[0],c:k};}
};
