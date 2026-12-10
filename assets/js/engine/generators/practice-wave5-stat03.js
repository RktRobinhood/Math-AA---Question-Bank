/* AI HL Wave 5: infer a weekly transition from a two-week matrix. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=(n,d=1)=>ans.frac(n,d).display;
  const choice=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AI-AHL4.19.transition-matrix","AI-AHL4.19.steady-state","AI-AHL4.19.interpret-model","AI-AHL1.15.eigenvalues","AI-AHL1.15.eigenvectors"];
  register({type:"t4-cw5-even-week-transition",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.19","1.15"],skills,unknown:"infer-weekly-model-from-two-week-matrix",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Can two-week records reveal the weekly model?",
    build({rng}){
      const d=rng.int(3,8),mode=rng.pick(["odd-week","stationary","one-model"]),flip=rng.int(0,1);
      const n0=mode==="one-model"?1:mode==="stationary"?1:rng.pick([2,3,4]);
      const q=mode==="one-model"?d+3:mode==="stationary"?d+1:2*n0+1;
      const n=flip?q-n0:n0,D=q*d*d, R11=n*d*d+q-n,R12=n*d*d-n;
      const pos=n*d+q-n,neg=n*d-q+n;
      const table={head:["After two weeks","From A","From B"],rows:[["In A",F(R11,D),F(R12,D)],["In B",F(D-R11,D),F(D-R12,D)]]};
      const validity="The negative branch would give candidate entries "+F(neg,q*d)+" from A to A and "+F(n*d+n,q*d)+" from B to A.";
      let final, w=null;
      if(mode==="odd-week"){
        w=rng.pick([1,3]);
        const s=d**w;
        final=P("Everyone starts in A. When the weekly model uses the negative eigenvalue, find the proportion in A after "+F(w)+(w===1?" week.":" weeks."),3,ans.frac(n*s-q+n,q*s),
          "The starting column is the stationary column plus a multiple of the other eigenvector. The contribution from the second eigenvector is multiplied by the negative eigenvalue once per week. After the stated odd number of weeks the proportion in A is "+F(n*s-q+n,q*s)+".");
      }else if(mode==="stationary"){
        final=P("The group starts at the stationary proportions. Can a week-one record distinguish the two weekly models?",3,choice(rng,"no",[
          O("no","No. Both preserve the stationary proportions."),O("odd","Yes. Odd weeks always distinguish the models."),
          O("zero","Yes. A zero transition probability forces one state to disappear.")
        ]),"The starting column has no contribution from the second eigenvector. Its stationary eigenvalue is the same in both models, so the record cannot distinguish them.");
      }else{
        final=P("Everyone starts in B. Find the proportion in A after one week under the valid weekly model.",3,ans.frac(n*d-n,q*d),
          "Use the positive eigenvalue and apply the weekly model to the column for state B. This gives "+F(n*d-n,q*d)+".");
      }
      return {params:{n,q,d,mode,w},table,
        stem:"Each volunteer works on rota A or rota B. Each week the same unknown transition matrix $T$ multiplies the column of proportions in A and B. The table gives the entries of the matrix $R=T^2$. A column tells you where a volunteer is after two weeks given their starting rota. The same starting rota labels apply to the columns of $T$. Since $TR=RT$ and $R$ has two distinct eigenvalues, you may use the fact that $T$ acts by multiplication on each eigenvector of $R$.",
        parts:[
          P("Find the proportion in A in the stationary distribution for $R$.",2,ans.frac(n,q),
            "Set $Rv=v$ with entries adding to one. Solve for the first entry to obtain "+F(n,q)+"."),
          P("Find the eigenvalue of $R$ for the column with entries $1$ and $-1$.",2,ans.frac(1,d*d),
            "Multiply $R$ by the column and compare its first entry with the original first entry. The eigenvalue is "+F(1,d*d)+"."),
          P("The corresponding eigenvalue of $T$ may have either sign. Find its positive value.",2,ans.frac(1,d),
            "Squaring the eigenvalue of $T$ must give the eigenvalue of $R$. Take the positive square root."),
          P("If $T$ uses the positive eigenvalue in the preceding part, find the probability of moving from A to A in one week.",3,ans.frac(pos,q*d),
            "The weekly action on the stationary vector preserves it, because the total proportion must still be one. Split the column that starts in A into the stationary vector plus a multiple of the second eigenvector, and apply $T$. Its first entry becomes "+F(pos,q*d)+"."),
          P("How many weekly transition matrices with probabilities from zero to one, inclusive, give the observed $R$?",3,ans.int(mode==="one-model"?1:2),
            validity,mode==="one-model"?"One of these two probabilities falls outside the permitted range. Only the positive branch is valid.":"Both probabilities and their complements are in range. Both signs therefore give valid weekly models."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
