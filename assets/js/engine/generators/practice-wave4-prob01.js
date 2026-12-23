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
  const wording=({n,m,k},policy)=>"Deck "+policy+" contains "+F(n)+" cards, "+F(m)+" marked. Success means "+
    (k===0?"neither drawn card is marked.":k===1?"exactly one drawn card is marked.":"both drawn cards are marked.");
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
        P("The organisers want method A to account for "+V(desired)+" of all recorded successes when there is no round limit. Find the required probability $\\lambda$ of trying A first.",4,
          probabilityAnswer(desiredMix),
          "If $p_A$ is the chance of recording A in one round, the total over all rounds is $p_A+p_A r+p_A r^2+\\cdots$, where $r$ is the restart probability. Here $0<r<1$, so divide $p_A$ by $1-r$.",
          "For this pair of decks, $p_A="+fmt.frac(a.n,a.d)+"\\left(\\lambda+(1-\\lambda)"+fmt.frac(fail(b).n,fail(b).d)+"\\right)$. Equate the infinite sum to "+V(desired)+" and solve to obtain $\\lambda="+fmt.frac(desiredMix.n,desiredMix.d)+"$"+"."):
        P("The organisers want method A to account for "+V(desired)+" of all recorded successes when there is no round limit. Can any probability $\\lambda$ of trying A first achieve it?",4,
          C(rng,[O("impossible","No. The target lies outside the range of possible shares.","Use the endpoints of the linear expression for the eventual share."),
            O("zero","Yes. Always try B first.","Check the minimum possible proportion."),
            O("one","Yes. Always try A first.","Check the maximum possible proportion.")],"impossible"),
          "Add the geometric series of successive A records, with ratio $r$. The sum is the single-round A share divided by $1-r$. It increases linearly as the probability of trying A first goes from zero to one.",
          "The range is "+V(lower)+" to "+V(upper)+", inclusive. The requested share "+V(desired)+" is outside that interval.");
      const capGoal=threshold.d>9999?F(threshold.n/threshold.d):V(threshold);
      return {params:{A,B,given,mode,goalMode,desiredMix,desired,threshold},stem:"A demonstration uses two separate decks. In either method, draw two cards without replacement. "+wording(A,"A")+" "+wording(B,"B")+
        " At the start of each round try A first with probability $\\lambda$, otherwise try B first. Only try the other method if the first fails. Stop at the first successful method and record it; start a fresh round if both fail. The attempts on different decks and all new rounds use fresh independent shuffles. Initially use $\\lambda="+fmt.frac(given.n,given.d)+"$.",
        parts:[
          P("Find the success probability of one draw of two cards from deck A.",1,probabilityAnswer(a),"Count the successful unordered pairs out of all unordered pairs. The probability is "+V(a)+"."),
          P("Find the success probability of one draw of two cards from deck B.",1,probabilityAnswer(b),"Using the same counting method for deck B gives "+V(b)+"."),
          P("With the initial order probability, find the probability that a single round records method A.",2,probabilityAnswer(start),
            "There are two disjoint routes. A is tried first and succeeds, or B is tried first and fails before A succeeds. Add the products for those two paths to get "+V(start)+"."),
          P("Find the probability of restarting after one round. In your working, explain whether the order choice changes it.",2,probabilityAnswer(r),
            "A restart requires both methods to fail. The two failure probabilities multiply to "+V(r)+" in either order, so the order choice does not affect the restart probability."),
          mixPart,
          P("Let $r$ be the restart probability. Which expression gives the probability of recording some success within $n$ rounds?",1,C(rng,[
            O("cap","$1-r^n$","Only failing both methods in all rounds produces no record."),
            O("restart","$r^n$","This is the probability of no record."),
            O("independent-shares","$(1-r)^n$","Success in every round is not required.")],"cap"),
            "The finite sum is $(1-r)(1+r+\\cdots+r^{n-1})=1-r^n$. It is also one minus the probability of restarting all $n$ times."),
          P("Find the smallest number of rounds $n$ for which the probability of recording a success is at least "+capGoal+".",2,ans.int(cap),
            "Compare successive powers of "+V(r)+" in $1-r^n$. The first value of $n$ meeting or exceeding the target is "+F(cap)+"."),
          P("With the initial order probability restored, find the proportion of records credited to A among trials that succeed within this number of rounds.",1,probabilityAnswer(end),
            "A records get the same finite geometric multiplier as all records, so the multiplier cancels in the conditional proportion. Divide "+V(start)+" by "+V(resolved)+" to get "+V(end)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
