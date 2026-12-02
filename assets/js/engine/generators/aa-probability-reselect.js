/* Replacement inside a tray does not remove a shared, hidden choice of tray. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+n+"$";
  const M=(n,d)=>"$"+fmt.frac(n,d)+"$";
  E.register({
    type:"t4-independence",unknown:"keep-or-reselect-tray",representation:"table",format:"value",
    home:"aa-sl",notFor:["ai-sl","ai-hl"],levels:[3],calculator:false,syllabus:["4.11","4.6"],
    skills:["SL4.6.tree","SL4.6.independent","SL4.11.conditional-formula","SL4.11.test-independence"],
    title:"Replace the token or reselect the tray?",
    build({rng}){
      const m=rng.int(5,9),a=rng.int(1,m-3),b=rng.int(a+2,m-1),w=rng.int(1,3);
      const n=w*a+(4-w)*b,s=w*a*a+(4-w)*b*b,D=4*m;
      const comparison=ans.choice(rng,{value:"only-reselect",text:"Only procedure B. Selecting the tray afresh removes the dependence on the first tray choice."},[
        {value:"both",text:"Both procedures. Returning the token makes the two draws independent.",why:"Returning the token restores its tray, but in A the same hidden tray is used for both draws."},
        {value:"only-keep",text:"Only procedure A. Keeping the same tray keeps the draw probabilities fixed.",why:"The probabilities are fixed if the tray is known. Without that information, the first draw changes the chance that the higher-gold tray is in use."},
        {value:"neither",text:"Neither procedure. Different gold proportions make the draws dependent even with a fresh tray choice.",why:"In B the tray and token for the second draw are selected afresh, so the first draw cannot change the probability."}
      ]);
      return {params:{m,a,b,w},stem:"A game uses two trays of gold and silver tokens and a random selector with four equally likely results. Draws within a tray are random, and every token is returned after its colour is recorded. In procedure A the selector is used once, and both draws use that tray. In procedure B the selector is used independently before each draw. Give exact probabilities.",
        table:{head:["Tray","Gold tokens","All tokens","Selector results"],rows:[["Left",N(a),N(m),N(w)],["Right",N(b),N(m),N(4-w)]]},
        parts:[
          P("In procedure A, find the probability that the first token is gold.",1,ans.frac(n,D),
            "Weight each tray's gold probability by its chance of being selected: "+M(w,4)+" times "+M(a,m)+" plus "+M(4-w,4)+" times "+M(b,m)+" gives "+M(n,D)+"."),
          P("In procedure A, find the probability that both tokens are gold.",2,ans.frac(s,4*m*m),
            "Given the tray, the two token draws are independent. Square each tray's gold probability before taking the weighted sum.",
            M(w,4)+" times the square of "+M(a,m)+", plus "+M(4-w,4)+" times the square of "+M(b,m)+", gives "+M(s,4*m*m)+"."),
          P("In procedure A, given that the first token is gold, find the probability that the second is gold.",2,ans.frac(s,m*n),
            "Divide the probability of both gold tokens by the probability of a gold token on the first draw: "+M(s,4*m*m)+" divided by "+M(n,D)+" gives "+M(s,m*n)+"."),
          P("In procedure B, find the probability that both tokens are gold.",1,ans.frac(n*n,D*D),
            "The two tray choices and token draws are fresh, so multiply "+M(n,D)+" by itself to get "+M(n*n,D*D)+"."),
          P("In which procedure are the two gold events independent?",1,comparison,
            "In A the probability of the second gold token rises from "+M(n,D)+" to "+M(s,m*n)+" once the first is known to be gold. A first gold is evidence for the tray with more gold tokens.",
            "In B the second draw starts with a fresh tray choice, so knowing the outcome of the first draw does not change it.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
