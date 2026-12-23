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
    title:"Estimate the median when one cumulative frequency is unknown",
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
      const rawTransition=T`The actual median is the mean of the ordered times in positions ${F(ranks)} and ${F(ranks+1)}. For $m=${v(witness)}$ these are ${mode==="split-middle"?"in the two middle classes.":"both in the third class."}`;
      const rawDisplay=list=>list.map((x,i)=>T`${F(frequencies[i])} times ${F(x)}`).join("; ");
      const middle=list=>T`$(${v(list[1])},\,${v(list[2])})$`;
      const both=T`Below: ${middle(rawLow)}. Above: ${middle(rawHigh)}.`;
      const after=T`The estimated median is greater than ${F(b)} if $m<${v(ranks)}$, equal to ${F(b)} if $m=${v(ranks)}$, and less than ${F(b)} if $m>${v(ranks)}$. Use only the cases that are possible for the given values of $m$.`;
      return{
        params:{edges,cumulative,lo,hi,threshold,nThreshold,witness,mode,exact,weak,strict,frequencies,rawLow,rawHigh},
        stem:T`Journey times, in minutes, are grouped into four classes. Each class excludes its lower boundary and includes its upper boundary. The cumulative frequency at ${F(b)} minutes is an unknown integer $m$, where $${v(lo)}\le m\le${v(hi)}$. The cumulative frequency graph is drawn with straight line segments between the points. The estimated median is the time at which the cumulative frequency on this graph is ${F(ranks)}.`,
        table:{head:["Upper boundary (min)","Cumulative frequency"],rows:edges.map((x,i)=>[F(x),[F(0),F(A),"$m$",F(B),F(N)][i]])},
        parts:[
          P("Which list gives the four class frequencies in order?",3,choice(rng,[
            O("difference",T`$\left(${v(A)},\, m-${v(A)},\, ${v(B)}-m,\, ${v(N-B)}\right)$`,"Each frequency is the difference between consecutive cumulative frequencies."),
            O("cumulative",T`$\left(${v(A)},\, m,\, ${v(B)},\, ${v(N)}\right)$`,"These are cumulative frequencies, not class frequencies."),
            O("last",T`$\left(${v(A)},\, m-${v(A)},\, ${v(B)}-m,\, ${v(N)}-m\right)$`,"For the last class, subtract the cumulative frequency at the previous boundary.")
          ],"difference"),"Subtract each cumulative frequency from the next one.",after),
          P("Find the least possible estimated median, in minutes.",2,ans.frac(...min),
            "When $m$ increases, one point on the graph moves up and the others do not move. The estimated median therefore decreases.",
            T`For the greatest possible value, $m=${v(hi)}$, interpolation gives ${F(...min)} minutes.`),
          P("Find the greatest possible estimated median, in minutes.",2,ans.frac(...max),
            T`For the least possible value, $m=${v(lo)}$, interpolation gives ${F(...max)} minutes.`),
          P(T`Find the smallest value of $m$ for which the estimated median is at most ${F(nThreshold,4)} minutes.`,2,ans.int(weak),
            T`If the estimate is at most ${F(nThreshold,4)}, the cumulative frequency on the graph at this time is at least ${F(ranks)}. The first integer that works is $m=${v(weak)}$.`),
          P(T`Find the smallest value of $m$ for which the estimated median is strictly less than ${F(nThreshold,4)} minutes.`,2,ans.int(strict),
            T`Now the cumulative frequency on the graph at this time must be greater than ${F(ranks)}. The first integer that works is $m=${v(strict)}$.`),
          P(T`Let $m$ take the value found in part (d). Suppose that all the journey times in the same class are equal. Each pair below gives (time in the second class, time in the third class). Which option correctly gives one pair for which the actual median is below ${F(nThreshold,4)} minutes and one pair for which it is above ${F(nThreshold,4)} minutes?`,2,choice(rng,[
            O("both",both,"The class frequencies are fixed, but the times can change within each class."),
            O("same",T`Below: ${middle(rawLow)}. Above: ${middle(rawLow)}.`,"The same data cannot have two different medians."),
            O("reverse",T`Below: ${middle(rawHigh)}. Above: ${middle(rawLow)}.`,"Check which pair gives the smaller median.")
          ],"both"),rawTransition,
          T`One full set of times with a median below ${F(nThreshold,4)} is: ${rawDisplay(rawLow)}. One with a median above it is: ${rawDisplay(rawHigh)}.`,
          "The frequencies show how many times are in each class, but not where they are within the class. The graph gives only an estimate.")
        ]
      };
    }
  });
})(typeof window==="undefined"?globalThis:window);
