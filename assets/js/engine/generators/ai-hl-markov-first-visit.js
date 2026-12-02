/* AI HL: distinguish occupying a state from having visited it. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine,{num,sf}=fmt;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const matrix=rows=>"\\begin{pmatrix}"+rows.map(row=>row.map(num).join("&")).join("\\\\")+"\\end{pmatrix}";
  const e="\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}";
  function simulate(M,n) {
    let v=[1,0,0],old;
    for(let i=0;i<n;i++){old=v;v=M.map(row=>row.reduce((s,p,j)=>s+p*v[j],0));}
    return [v[2],old[2]];
  }
  register({
    type:"t4-ai-markov",unknown:"first-visit-versus-location",representation:"equation",format:"value",
    home:"ai-hl",levels:[4],calculator:true,syllabus:["4.19"],
    skills:["AI-AHL4.19.transition-matrix","AI-AHL4.19.n-step","AI-AHL4.19.interpret-model"],
    title:"Distinguish visiting a state from ending there in a Markov chain",
    build({rng}){
      const cols=Array.from({length:3},()=>{const a=rng.int(2,5),b=rng.int(1,7-a);return[a,b,10-a-b];});
      const M=cols[0].map((_,i)=>cols.map(c=>c[i]/10));
      const n=rng.int(3,5);
      const H=M.map((row,i)=>[row[0],row[1],+(i===2)]);
      const [end]=simulate(M,n),[ever,earlier]=simulate(H,n),first=ever-earlier;
      return {
        params:{cols,n},
        stem:"A library book moves between branches A, B and C. At the end of each day its branch is recorded. The next branch depends only on the current branch. "+
          "The transition matrix is $M="+matrix(M)+"$. The columns give the current branch and the rows the next branch, both in the order A, B, C. The book starts at A before day one.",
        parts:[
          P("Find the probability that the book is at C at the end of day $"+n+"$.",2,ans.sf(end),
            "Use the third entry of $M^{"+n+"}"+e+"$, giving $"+sf(end)+"$. This says where the book ends, not where it has been."),
          P("A second model records whether the book has ever reached C by the end of a day. Which change correctly makes C mean ‘has reached C’?",1,
            ans.choice(rng,O("lock-C","Replace the C column so that once the record reaches C, it stays there."),
              [O("unchanged","Keep all columns unchanged.","The original chain can leave C after a visit, losing that visit history."),
               O("zero-row","Set the C row to zero.","That would stop the record from reaching C at all."),
               O("lock-A","Replace the A column so the record stays at A.","The record must follow real transfers before a first visit to C.")]),
            "Transitions before the first visit do not change. After that visit the record stays in C, even if the book moves again."),
          P("Find the probability that the book has reached C at least once by the end of day $"+n+"$.",2,ans.sf(ever,3,{
            misconceptions:[{value:end,text:"This tracks the branch at the end of the last day, not the earlier visits."}]}),
            "The modified matrix is $H="+matrix(H)+"$. Take the third entry of $H^{"+n+"}"+e+"$: $"+sf(ever)+"$."),
          P("Find the probability that the book reaches C for the first time on day $"+n+"$.",2,ans.sf(first,3,{
            misconceptions:[{value:ever,text:"Subtract the probability that the book had already visited C by the end of the previous day."}]}),
            "A first visit on that day is included in ‘by day $"+n+"$’ but not in ‘by day $"+(n-1)+"$’.",
            "Subtract the third entry of $H^{"+(n-1)+"}"+e+"$ from the third entry of $H^{"+n+"}"+e+"$. Keeping unrounded values gives $"+sf(first)+"$.")
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
