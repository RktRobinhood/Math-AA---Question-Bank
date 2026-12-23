/* Original Practice Wave 4: first successful method, geometric repetition, and a deadline. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine,Q=fmt.Q,R=fmt.rat,one=Q(1);
  const F=n=>"$"+fmt.num(n)+"$";
  const V=q=>"$"+fmt.frac(q.n,q.d)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const C=(rng,options,key)=>ans.choice(rng,options.find(x=>x.value===key),options.filter(x=>x.value!==key),options.length);
  const seq=[{n:5,m:2,k:1},{n:4,m:3,k:2},{n:4,m:1,k:1},{n:5,m:3,k:2},{n:5,m:1,k:1},{n:6,m:3,k:1},{n:4,m:2,k:1},{n:6,m:2,k:0},{n:5,m:2,k:0}];
  const choose=(n,k)=>k===0?1:k===1?n:k===2?n*(n-1)/2:0;
  const chance=({n,m,k})=>Q(choose(m,k)*choose(n-m,2-k),choose(n,2));
  const probabilityAnswer=q=>ans.frac(q.n,q.d);
  const wording=({n,m,k},policy)=>"Pack "+policy+" contains "+F(n)+" cards, of which "+F(m)+(m===1?" is":" are")+" red. Method "+policy+" succeeds if "+
    (k===0?"neither of the two cards is red.":k===1?"exactly one of the two cards is red.":"both cards are red.");
  const fail=q=>R.sub(one,q);
  const pow=(q,n)=>Q(q.n**n,q.d**n);
  register({
    type:"t4-cw4-first-success-attribution",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.6","1.3","1.8"],skills:["SL4.6.tree","SL4.6.conditional-diagram","SL4.6.independent","SL1.3.sum","SL1.3.find-n","SL1.8.sum-to-infinity"],
    unknown:"design-the-first-success-share-under-a-round-cap",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Which method is credited with the first success?",
    build({rng}){
      const A=rng.pick(seq),a=chance(A);
      const B=rng.pick(seq.filter(deck=>{const b=chance(deck),r=R.mul(fail(a),fail(b));return r.n/r.d<=.42&&a.n/a.d!==b.n/b.d;})),b=chance(B);
      const r=R.mul(fail(a),fail(b)),resolved=fail(r),repeat=R.div(one,resolved);
      const given=rng.pick([Q(1,4),Q(1,2),Q(3,4)]);
      const pA=l=>R.mul(a,R.add(l,R.mul(fail(l),fail(b))));
      const eventual=l=>R.mul(pA(l),repeat),start=pA(given),end=eventual(given);
      const lower=eventual(Q(0)),upper=eventual(one);
      const mode=rng.pick(["interior","minimum","maximum","below","above"]);
      const desiredMix=mode==="interior"?rng.pick([Q(1,4),Q(1,2),Q(3,4)]):mode==="minimum"?Q(0):mode==="maximum"?one:null;
      const desired=desiredMix?eventual(desiredMix):mode==="below"?R.mul(lower,Q(1,2)):R.mul(R.add(upper,one),Q(1,2));
      const goalMode=rng.pick(["exact-boundary","above-boundary","fixed"]);
      const threshold=goalMode==="exact-boundary"?fail(pow(r,2)):goalMode==="above-boundary"?R.add(fail(pow(r,2)),R.mul(pow(r,2),Q(1,10))):rng.pick([Q(9,10),Q(19,20),Q(99,100)]);
      let cap=1;while(R.sub(fail(pow(r,cap)),threshold).n<0)cap++;
      const mixPart=desiredMix?
        P("The game continues until a method succeeds, with no limit on the number of rounds. Find the value of $\\lambda$ for which the probability that method A wins the game is "+V(desired)+".",4,
          probabilityAnswer(desiredMix),
          "Let $p_A$ be the probability that A wins in a given round and let $r$ be the probability that both methods fail in a round. The probability that A wins the game is $p_A+p_A r+p_A r^2+\\cdots$. Here $0<r<1$, so divide $p_A$ by $1-r$.",
          "For these two packs, $p_A="+fmt.frac(a.n,a.d)+"\\left(\\lambda+(1-\\lambda)"+fmt.frac(fail(b).n,fail(b).d)+"\\right)$. Equate the infinite sum to "+V(desired)+" and solve to obtain $\\lambda="+fmt.frac(desiredMix.n,desiredMix.d)+"$"+"."):
        P("The game continues until a method succeeds, with no limit on the number of rounds. Is there a value of $\\lambda$ for which the probability that method A wins the game is "+V(desired)+"?",4,
          C(rng,[O("impossible","No. This is outside the range of possible values of the probability.","Find the probability for $\\lambda=0$ and for $\\lambda=1$."),
            O("zero","Yes. The value is $\\lambda=0$.","Find the smallest possible probability that A wins."),
            O("one","Yes. The value is $\\lambda=1$.","Find the greatest possible probability that A wins.")],"impossible"),
          "Let $r$ be the probability that both methods fail in a round. Add the probabilities that A wins in each round. They form a geometric series with ratio $r$, so the sum is the probability that A wins in the first round divided by $1-r$. It increases as $\\lambda$ increases from zero to one.",
          "The range is "+V(lower)+" to "+V(upper)+", inclusive. The value "+V(desired)+" is outside this range.");
      const capGoal=threshold.d>9999?F(threshold.n/threshold.d):V(threshold);
      return {params:{A,B,given,mode,goalMode,desiredMix,desired,threshold},stem:"A game uses two packs of cards, A and B. In method A, two cards are drawn without replacement from pack A. In method B, two cards are drawn without replacement from pack B. "+wording(A,"A")+" "+wording(B,"B")+
        " In each round, method A is tried first with probability $\\lambda$; otherwise method B is tried first. The other method is tried only if the first one fails. The game ends when a method succeeds, and that method wins the game. If both methods fail, the cards are returned, the packs are shuffled and a new round begins. All attempts are independent.",
        parts:[
          P("Find the probability that method A succeeds when it is tried.",1,probabilityAnswer(a),"Divide the number of successful pairs of cards by the total number of pairs of cards. The probability is "+V(a)+"."),
          P("Find the probability that method B succeeds when it is tried.",1,probabilityAnswer(b),"Using the same method for pack B gives "+V(b)+"."),
          P("In this part, $\\lambda="+fmt.frac(given.n,given.d)+"$. Find the probability that method A wins in the first round.",2,probabilityAnswer(start),
            "There are two ways for this to happen. A is tried first and succeeds, or B is tried first and fails before A succeeds. Add the probabilities of these two ways to get "+V(start)+"."),
          P("Find the probability that both methods fail in a round. In your working, explain whether this probability depends on $\\lambda$.",2,probabilityAnswer(r),
            "Multiply the probabilities that each method fails to get "+V(r)+". The product is the same in either order, so the probability does not depend on $\\lambda$."),
          mixPart,
          P("Let $r$ be the probability that both methods fail in a round. Which expression gives the probability that the game ends within $n$ rounds?",1,C(rng,[
            O("cap","$1-r^n$","The game does not end within $n$ rounds only if both methods fail in every one of them."),
            O("restart","$r^n$","This is the probability that the game has not ended after $n$ rounds."),
            O("independent-shares","$(1-r)^n$","The game ends after only one success.")],"cap"),
            "The finite sum is $(1-r)(1+r+\\cdots+r^{n-1})=1-r^n$. It is also one minus the probability that both methods fail in all $n$ rounds."),
          P("Find the smallest value of $n$ for which the probability that the game ends within $n$ rounds is at least "+capGoal+".",2,ans.int(cap),
            "Compare successive powers of "+V(r)+" in $1-r^n$. The first value of $n$ that is large enough is "+F(cap)+"."),
          P("In this part, $\\lambda="+fmt.frac(given.n,given.d)+"$ again. Given that the game ends within the number of rounds found in part (g), find the probability that method A wins.",1,probabilityAnswer(end),
            "The probability that A wins within $n$ rounds and the probability that the game ends within $n$ rounds are both geometric series with the same ratio and number of terms, so the common factor cancels. Divide "+V(start)+" by "+V(resolved)+" to get "+V(end)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
