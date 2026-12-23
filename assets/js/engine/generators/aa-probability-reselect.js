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
    title:"Replace the token or choose the tray again?",
    build({rng}){
      const m=rng.int(5,9),a=rng.int(1,m-3),b=rng.int(a+2,m-1),w=rng.int(1,3);
      const n=w*a+(4-w)*b,s=w*a*a+(4-w)*b*b,D=4*m;
      const comparison=ans.choice(rng,{value:"only-reselect",text:"Only procedure B. The second choice of tray does not depend on the first draw."},[
        {value:"both",text:"Both procedures. Returning the token makes the two draws independent.",why:"Returning the token restores its tray, but in A the same hidden tray is used for both draws."},
        {value:"only-keep",text:"Only procedure A. Keeping the same tray keeps the draw probabilities fixed.",why:"The probabilities are fixed only if the tray is known. If it is not known, the first draw changes the chance that the tray with more gold tokens is in use."},
        {value:"neither",text:"Neither procedure. Different gold proportions make the draws dependent even if the tray is chosen again.",why:"In B the tray is chosen again and then a token is drawn from it, so the first draw cannot change the probability."}
      ]);
      return {params:{m,a,b,w},stem:"A game has two trays of gold and silver tokens. A spinner with four equally likely results decides which tray is used, as shown in the table. A token is drawn at random from that tray, its colour is noted, and it is put back. In procedure A the spinner is used once, and both tokens are drawn from the same tray. In procedure B the spinner is used again before the second draw. Give exact probabilities.",
        table:{head:["Tray","Gold tokens","All tokens","Number of spinner results"],rows:[["Left",N(a),N(m),N(w)],["Right",N(b),N(m),N(4-w)]]},
        parts:[
          P("In procedure A, find the probability that the first token is gold.",1,ans.frac(n,D),
            "Weight each tray's gold probability by its chance of being selected: "+M(w,4)+" times "+M(a,m)+" plus "+M(4-w,4)+" times "+M(b,m)+" gives "+M(n,D)+"."),
          P("In procedure A, find the probability that both tokens are gold.",2,ans.frac(s,4*m*m),
            "Given the tray, the two token draws are independent. Square each tray's gold probability before taking the weighted sum.",
            M(w,4)+" times the square of "+M(a,m)+", plus "+M(4-w,4)+" times the square of "+M(b,m)+", gives "+M(s,4*m*m)+"."),
          P("In procedure A, given that the first token is gold, find the probability that the second is gold.",2,ans.frac(s,m*n),
            "Divide the probability of both gold tokens by the probability of a gold token on the first draw: "+M(s,4*m*m)+" divided by "+M(n,D)+" gives "+M(s,m*n)+"."),
          P("In procedure B, find the probability that both tokens are gold.",1,ans.frac(n*n,D*D),
            "The tray is chosen again for the second draw, so the two draws are independent. Multiply "+M(n,D)+" by itself to get "+M(n*n,D*D)+"."),
          P("In which procedure are the events 'the first token is gold' and 'the second token is gold' independent?",1,comparison,
            "In A the probability of the second gold token rises from "+M(n,D)+" to "+M(s,m*n)+" once the first is known to be gold. A first gold is evidence for the tray with more gold tokens.",
            "In B the tray is chosen again before the second draw, so knowing the outcome of the first draw does not change it.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
