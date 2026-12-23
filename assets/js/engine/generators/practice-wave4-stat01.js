/* Original Practice Wave 4: a missing cumulative reading (ledger #319). */
(function (root) {
  "use strict";
  const E=root.QBEngine, {ans}=E, T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const F=(n,d=1)=>ans.frac(n,d).display.replace(/\d{4,}/g,x=>x.replace(/\B(?=(\d{3})+(?!\d))/g,"\\,"));
  const v=(n,d=1)=>F(n,d).slice(1,-1);

  E.register({
    type:"t4-cw4-missing-ogive-median",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.2"],skills:["SL4.2.cumfreq-build","SL4.2.cumfreq-quartiles"],
    unknown:"estimate-median-with-missing-count",representation:"table",format:"value",levels:[5],calculator:true,
    title:"Bound the median estimate when one cumulative count is missing",
    build({rng}){
      const ranks=rng.int(24,36), N=2*ranks, A=rng.int(7,13), B=ranks+8;
      const a=rng.int(6,12), b=a+rng.int(6,12), c=b+rng.pick([10,15,20,25]), d=c+rng.pick([7,9,13]);
      const edges=[0,a,b,c,d], cumulative=[0,A,null,B,N];
      const mode=rng.pick(["same-class","cross-class","split-middle"]);
      const exact=mode==="split-middle" || rng.int(0,1)===1;
      const lo=ranks-rng.int(4,7), hi=mode==="same-class" ? ranks-1 : ranks+rng.int(3,5);
      const nThreshold=mode==="split-middle" ? 4*b : 4*(b+(c-b)/5)+(exact?0:1);
      const threshold=nThreshold/4;
      function estimate(m) {
        if(m>=ranks) return [a*(m-A)+(b-a)*(ranks-A),m-A];
        return [b*(B-m)+(c-b)*(ranks-m),B-m];
      }
      const cmp=m=>{const [num,den]=estimate(m);return 4*num-nThreshold*den;};
      const eligible=Array.from({length:hi-lo+1},(_,i)=>lo+i);
      const weak=eligible.find(m=>cmp(m)<=0), strict=eligible.find(m=>cmp(m)<0), witness=weak;
      const min=estimate(hi), max=estimate(lo), frequencies=[A,witness-A,B-witness,N-B];
      const rawLow=[a,mode==="split-middle"?a+1:b,b+1,d];
      const rawHigh=[a,b,c,d];
      const rawTransition=T`The actual median is the mean of sorted observations at positions ${F(ranks)} and ${F(ranks+1)}. For $m=${v(witness)}$ these are ${mode==="split-middle"?"in the two middle classes.":"both in the third class."}`;
      const rawDisplay=list=>list.map((x,i)=>T`${F(frequencies[i])} times ${F(x)}`).join("; ");
      const middle=list=>T`$(${v(list[1])},\,${v(list[2])})$`;
      const both=T`Below: ${middle(rawLow)}. Above: ${middle(rawHigh)}.`;
      const after=T`When $m<${v(ranks)}$ the crossing is after ${F(b)}; at $m=${v(ranks)}$ it is at ${F(b)}; for $m>${v(ranks)}$ it is before ${F(b)}. Use only these cases when they occur in the stated interval.`;
      return{
        params:{edges,cumulative,lo,hi,threshold,nThreshold,witness,mode,exact,weak,strict,frequencies,rawLow,rawHigh},
        stem:T`Journey times in minutes were grouped into four adjoining classes. Each class excludes its lower boundary and includes its upper boundary. The cumulative count at ${F(b)} minutes is an integer $m$ with $${v(lo)}\le m\le${v(hi)}$. Join successive points of the cumulative frequency graph with straight segments to estimate the median, reading from cumulative count ${F(ranks)}.`,
        table:{head:["Upper bound (min)","Cumulative count"],rows:edges.map((x,i)=>[F(x),[F(0),F(A),"$m$",F(B),F(N)][i]])},
        parts:[
          P("Which list gives the four class frequencies in order?",3,choice(rng,[
            O("difference",T`$\left(${v(A)},\, m-${v(A)},\, ${v(B)}-m,\, ${v(N-B)}\right)$`,"Each frequency is the change between consecutive cumulative counts."),
            O("cumulative",T`$\left(${v(A)},\, m,\, ${v(B)},\, ${v(N)}\right)$`,"These are cumulative readings, not individual class counts."),
            O("last",T`$\left(${v(A)},\, m-${v(A)},\, ${v(B)}-m,\, ${v(N)}-m\right)$`,"For the last class, subtract the cumulative count at the preceding boundary.")
          ],"difference"),"Subtract each preceding cumulative count from the next.",after),
          P("Find the least possible estimated median, in minutes.",2,ans.frac(...min),
            "Increasing the missing count raises the adjoining line segments without moving the other points. The unique median crossing moves to the left.",
            T`At the greatest allowed count, $m=${v(hi)}$, interpolation gives ${F(...min)} minutes.`),
          P("Find the greatest possible estimated median, in minutes.",2,ans.frac(...max),
            T`At the least allowed count, $m=${v(lo)}$, interpolation gives ${F(...max)} minutes.`),
          P(T`Find the smallest count $m$ for which the estimated median is at most ${F(nThreshold,4)} minutes.`,2,ans.int(weak),
            T`An estimate at most ${F(nThreshold,4)} means the cumulative count read at this time is at least ${F(ranks)}. The first allowed integer that works is $m=${v(weak)}$.`),
          P(T`Find the smallest count $m$ for which the estimated median is strictly less than ${F(nThreshold,4)} minutes.`,2,ans.int(strict),
            T`Now the cumulative count at the time must exceed ${F(ranks)}. The first allowed integer that works is $m=${v(strict)}$.`),
          P(T`Take $m=${v(witness)}$. In each class put all the observations at one time. Keep that time fixed for the first and last classes. Each pair below is (time in the second class, time in the third class). Which pairs give a true median below and above ${F(nThreshold,4)} minutes?`,2,choice(rng,[
            O("both",both,"Keep the class frequencies fixed while moving times inside the corresponding classes."),
            O("same",T`Below: ${middle(rawLow)}. Above: ${middle(rawLow)}.`,"Identical raw records cannot show different medians."),
            O("reverse",T`Below: ${middle(rawHigh)}. Above: ${middle(rawLow)}.`,"Check the direction of the inequalities for the sorted central pair.")
          ],"both"),rawTransition,
          T`For a median below the threshold, one full record is: ${rawDisplay(rawLow)}. For a median above it, one is: ${rawDisplay(rawHigh)}.`,
          "The grouped counts fix how many times lie in each class, but do not determine their positions inside that class. The graph gives an estimate only.")
        ]
      };
    }
  });
})(typeof window==="undefined"?globalThis:window);
