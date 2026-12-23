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
    levels:[5],calculator:true,title:"Find a weekly transition matrix from a two-week matrix",
    build({rng}){
      const d=rng.int(3,8),mode=rng.pick(["odd-week","stationary","one-model"]),flip=rng.int(0,1);
      const n0=mode==="one-model"?1:mode==="stationary"?1:rng.pick([2,3,4]);
      const q=mode==="one-model"?d+3:mode==="stationary"?d+1:2*n0+1;
      const n=flip?q-n0:n0,D=q*d*d, R11=n*d*d+q-n,R12=n*d*d-n;
      const pos=n*d+q-n,neg=n*d-q+n;
      const table={head:["After two weeks","From A","From B"],rows:[["In A",F(R11,D),F(R12,D)],["In B",F(D-R11,D),F(D-R12,D)]]};
      const validity="If the second eigenvalue of $T$ is negative, the probability of moving from A to A is "+F(neg,q*d)+" and the probability of moving from B to A is "+F(n*d+n,q*d)+".";
      let final, w=null;
      if(mode==="odd-week"){
        w=rng.pick([1,3]);
        const s=d**w;
        final=P("At the start, all the volunteers work on rota A. The second eigenvalue of $T$ is negative. Find the proportion of volunteers on rota A after "+F(w)+(w===1?" week.":" weeks."),3,ans.frac(n*s-q+n,q*s),
          "Write the starting vector as the stationary vector plus a multiple of the other eigenvector. This second part is multiplied by the negative eigenvalue every week. The proportion on rota A is then "+F(n*s-q+n,q*s)+".");
      }else if(mode==="stationary"){
        final=P("At the start, the proportions on each rota are the stationary proportions. Would the proportions after one week show which of the two matrices $T$ is correct?",3,choice(rng,"no",[
          O("no","No. With both matrices, the proportions do not change."),O("odd","Yes. The two matrices always give different proportions after an odd number of weeks."),
          O("zero","Yes. With one of the matrices, there are no volunteers on one of the rotas after one week.")
        ]),"The starting vector is an eigenvector with eigenvalue $1$ for both matrices, so the proportions after one week are the same for both.");
      }else{
        final=P("At the start, all the volunteers work on rota B. Find the proportion of volunteers on rota A after one week.",3,ans.frac(n*d-n,q*d),
          "Use the positive eigenvalue and multiply the starting vector for rota B by $T$. This gives "+F(n*d-n,q*d)+".");
      }
      return {params:{n,q,d,mode,w},table,
        stem:"Each week, every volunteer works on rota A or rota B. The changes from one week to the next are modelled by a transition matrix $T$, which is the same every week but is not known. The table gives the probabilities for a change over two weeks, which are the entries of the matrix $R=T^2$. In both $R$ and $T$, the columns represent the starting rota. It is given that every eigenvector of $R$ is also an eigenvector of $T$.",
        parts:[
          P("Find the proportion of volunteers on rota A in the steady state of $R$.",2,ans.frac(n,q),
            "Set $Rv=v$ with entries adding to one. Solve for the first entry to obtain "+F(n,q)+"."),
          P("One eigenvector of $R$ is $\\begin{pmatrix}1\\\\-1\\end{pmatrix}$. Find the corresponding eigenvalue of $R$.",2,ans.frac(1,d*d),
            "Multiply $R$ by this vector and compare the first entries. The eigenvalue is "+F(1,d*d)+"."),
          P("For the same eigenvector, the eigenvalue of $T$ can be positive or negative. Find its positive value.",2,ans.frac(1,d),
            "Squaring the eigenvalue of $T$ must give the eigenvalue of $R$. Take the positive square root."),
          P("For the matrix $T$ with this positive eigenvalue, find the probability that a volunteer on rota A is also on rota A one week later.",3,ans.frac(pos,q*d),
            "Multiplying the stationary vector by $T$ does not change it. Write the starting vector for rota A as the stationary vector plus a multiple of the second eigenvector, and multiply by $T$. The first entry is "+F(pos,q*d)+"."),
          P("Find the number of possible transition matrices $T$ for which $T^2=R$.",3,ans.int(mode==="one-model"?1:2),
            validity,mode==="one-model"?"One of these is not between $0$ and $1$, so only the positive eigenvalue gives a transition matrix.":"These are both between $0$ and $1$, so the positive and the negative eigenvalue both give a transition matrix."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
