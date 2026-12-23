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
        stem:"A library book moves between branches A, B and C. Its branch is recorded at the end of each day. The branch at the end of the next day depends only on the current branch. "+
          "The transition matrix is $M="+matrix(M)+"$. The columns give the current branch and the rows give the next branch, both in the order A, B, C. The book is at A at the start of day $1$.",
        parts:[
          P("Find the probability that the book is at C at the end of day $"+n+"$.",2,ans.sf(end),
            "Use the third entry of $M^{"+n+"}"+e+"$, giving $"+sf(end)+"$. This says where the book ends, not where it has been."),
          P("In a second model, state C means that the book has been at C at the end of at least one day. How should $M$ be changed for this model?",1,
            ans.choice(rng,O("lock-C","Change the C column so that the book stays in state C once it gets there."),
              [O("unchanged","Keep all columns unchanged.","In the original model the book can leave C, so the earlier visit is forgotten."),
               O("zero-row","Change every entry in the C row to zero.","Then state C could never be reached."),
               O("lock-A","Change the A column so that the book stays in state A.","Before the first visit to C, the book must move as in the original model.")]),
            "Transitions before the first visit do not change. After that visit the second model stays in state C, even if the book moves again."),
          P("Find the probability that the book has been at C at the end of at least one of the first $"+n+"$ days.",2,ans.sf(ever,3,{
            misconceptions:[{value:end,text:"This tracks the branch at the end of the last day, not the earlier visits."}]}),
            "The modified matrix is $H="+matrix(H)+"$. Take the third entry of $H^{"+n+"}"+e+"$: $"+sf(ever)+"$."),
          P("Find the probability that the book is at C for the first time at the end of day $"+n+"$.",2,ans.sf(first,3,{
            misconceptions:[{value:ever,text:"Subtract the probability that the book had already visited C by the end of the previous day."}]}),
            "A first visit on that day is included in ‘by day $"+n+"$’ but not in ‘by day $"+(n-1)+"$’.",
            "Subtract the third entry of $H^{"+(n-1)+"}"+e+"$ from the third entry of $H^{"+n+"}"+e+"$. Keeping unrounded values gives $"+sf(first)+"$.")
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
