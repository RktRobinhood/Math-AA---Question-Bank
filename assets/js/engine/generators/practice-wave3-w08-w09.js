/* Original Practice Challenges W3-08 and W3-09; inventory #319. */
(function (root) {
  "use strict";
  const E=root.QBEngine, {ans,fmt}=E, T=String.raw;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const C=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);

  const limits={same:[],left:[],right:[]};
  for(let d=3;d<=16;d++) for(let l=1;l<d;l++) for(let u=d+1;u<=Math.min(d*d,4*d);u++) {
    const p=d*d;
    if(p%l || p%u) continue;
    const a=l+p/l, b=u+p/u;
    if(Math.min(a,b)<2*d+2 || Math.max(a,b)>70) continue;
    limits[a===b?"same":a<b?"left":"right"].push({d,l,u});
  }

  E.register({
    type:"n1-wave3-log-product-bounds", unknown:"classify-bounded-quadratic-settings", representation:"equation",
    format:"value", home:"aa-sl", notFor:["ai-sl","ai-hl"], syllabus:["1.7","2.7"],
    skills:["SL1.7.log-laws","SL2.7.solve-equation","SL2.7.discriminant","SL2.7.inequality"],
    levels:[5], calculator:false, title:"Use logarithms to find a product, then study the possible sums",
    build({rng}) {
      const mode=rng.pick(["none","one","two","boundary","tied","reverse"]);
      const profile=rng.pick(mode==="one"?["left","right"]:["left","right","same"]);
      const {d,l,u}=rng.pick(limits[profile]), p=d*d, base=rng.pick([2,3,5,7]);
      const tL=l+p/l,tU=u+p/u,min=Math.min(tL,tU),max=Math.max(tL,tU);
      const s=mode==="none"?max+rng.int(1,3):mode==="one"?(min+max)/2:mode==="boundary"?min:
        mode==="tied"?2*d:mode==="reverse"?max:rng.int(2*d+1,min-1);
      const count=s===2*d?1:s<=min?2:s<=max?1:0;
      const edge=tL<=tU?l:u, twoRootGap=Math.min(p/l-l,u-p/u);
      const policy=rng.pick(["range","point","impossible","maximum"]);
      const delta=policy==="range"?twoRootGap-rng.int(1,Math.min(4,twoRootGap-1)):policy==="point"?twoRootGap:twoRootGap+rng.int(1,3);
      const cap=delta**2+4*p, bound=fmt.surd(cap), gapOps=[
        O("range",policy==="range"?T`The interval $${bound}\le s\le ${min}$.`:"An interval with more than one value.","Compare the smallest value of $s$ allowed by the difference with the greatest value of $s$ for which there are two values of $a$."),
        O("point",T`Only $s=${min}$.`,"A value of $a$ at an end of its interval is allowed."),
        O("impossible","No value of $s$.","Check whether one value of $s$ can satisfy both conditions."),
      ];
      const twoWorking=[
        T`For two different values of $a$, $s>${2*d}$ and $s\le ${min}$. The first inequality excludes the repeated root. The second keeps both roots in the interval $${l}\le a\le ${u}$.`,
        T`The square of the difference between the two roots is $s^{2}-4ab=s^{2}-${4*p}$. So the difference is at least $${delta}$ exactly when $s\ge ${bound}$.`,
      ];
      const last=policy==="maximum"?P("Two different values of $a$ give the same value of $s$. Find the greatest possible difference between these two values of $a$.",4,ans.int(twoRootGap),
        T`For two different values of $a$, $${2*d}<s\le ${min}$. The square of their difference is $s^{2}-${4*p}$, which increases as $s$ increases.`,
        T`When $s=${min}$, one root is $a=${edge}$, at an end of the interval, and the other is $${p/edge}$. Their difference is $${twoRootGap}$.`)
        : P(T`For which values of $s$ are there two different possible values of $a$ that differ by at least $${delta}$?`,4,C(rng,gapOps,policy),...twoWorking,
          policy==="range"?T`Since $${bound}<${min}$, every value of $s$ from $${bound}$ to $${min}$ is possible.`:
          policy==="point"?T`Since $${bound}=${min}$, the only possible value is $s=${min}$.`:
          T`Since $${bound}>${min}$, no value of $s$ satisfies both conditions.`);
      const rationale=s===2*d?T`At $s=${2*d}$ the equation has the repeated root $a=${d}$, so there is one value of $a$.`:
        T`As $s$ increases above $${2*d}$, the smaller root decreases from $${d}$ and the larger root increases from $${d}$. The smaller root is at least $${l}$ when $s\le ${tL}$, and the larger root is at most $${u}$ when $s\le ${tU}$. For $s=${fmt.num(s)}$, the number of possible values of $a$ is $${count}$.`;
      return { params:{mode,policy,d,l,u,s,delta}, stem:T`The positive real numbers $a$ and $b$ satisfy $\log_{${base}}a+\log_{${base}}b=\log_{${base}}${p}$, where $${l}\le a\le ${u}$. Let $s=a+b$.`,
        parts:[
          P("Find the value of $ab$.",2,ans.int(p),T`Combine the logarithms as $\log_{${base}}(ab)$. The two logarithms have the same base, so $ab=${p}$.`),
          P(T`Find the value of $s$ when $a=${l}$.`,2,ans.int(tL),T`Here $b=${p/l}$, so $s=${l}+${p/l}=${tL}$.`),
          P(T`Find the value of $s$ when $a=${u}$.`,2,ans.int(tU),T`Here $b=${p/u}$, so $s=${u}+${p/u}=${tU}$.`),
          P(T`Find the number of possible values of $a$ when $s=${fmt.num(s)}$.`,3,ans.int(count),
            T`Eliminate $b$ using $b=s-a$: $a^{2}-sa+${p}=0$. The roots meet at $a=${d}$ when the discriminant is zero.`,rationale),
          last,
        ]};
    }
  });

  // Short, independently audited core profiles. Additional scale and row-order variants are seeded below.
  const profiles={
    both: [[[5,12,7,15,10,10,18],[3,10],[10,27],0.35],[[8,13,9,12,12,17,16],[2,15],[7,12],0.35],[[9,10,8,17,17,17,22],[2,14],[7,27],0.35],[[2,13,10,10,20,18,19],[1,15],[7,31],0.35],[[6,12,12,16,17,14,24],[3,2],[8,7],0.35],[[3,3,11,8,19,21,20],[4,9],[10,16],0.35],[[10,5,13,13,17,17,19],[2,11],[10,25],0.35],[[10,9,12,14,18,18,19],[4,26],[9,29],0.35],[[5,6,10,8,13,13,18],[4,12],[6,29],0.35],[[2,6,14,14,12,16,18],[3,2],[9,33],0.35],[[3,4,14,8,17,17,24],[0,3],[6,6],0.35],[[3,4,12,16,15,19,19],[1,23],[7,19],0.35],[[8,8,6,18,13,18,24],[2,2],[8,21],0.35],[[5,5,14,15,13,21,14],[3,4],[10,29],0.35],[[6,13,6,17,17,22,19],[0,19],[9,28],0.35],[[6,8,8,17,15,21,22],[4,2],[10,16],0.35],[[10,7,14,17,16,16,21],[0,10],[8,28],0.35],[[3,10,6,8,13,19,19],[2,16],[7,15],0.35],[[8,8,15,9,16,14,20],[0,7],[9,18],0.35],[[3,3,12,9,10,22,17],[2,17],[9,24],0.35],[[5,4,14,18,18,20,21],[4,34],[9,32],0.35],[[12,12,12,12,16,20,20],[2,20],[6,28],0.35],[[5,5,16,16,20,17,16],[0,0],[6,20],0.35],[[5,10,8,13,18,18,21],[0,16],[6,16],0.35]],
    one: [[[8,4,6,11,15,13,13],[2,24],[6,13],0.35],[[5,14,14,10,12,14,22],[0,24],[6,20],0.35],[[3,12,12,11,12,19,20],[3,16],[10,6],0.45],[[7,7,7,12,16,21,19],[3,28],[10,27],0.75],[[6,10,7,16,15,15,17],[2,5],[9,13],0.75],[[7,5,5,16,13,21,23],[1,17],[9,14],0.65],[[12,8,11,17,19,19,18],[1,11],[6,0],0.35],[[10,5,5,9,12,21,21],[3,33],[6,11],0.45],[[4,6,11,10,12,14,14],[4,11],[7,3],0.45],[[2,9,6,8,11,14,14],[4,9],[8,1],0.35],[[2,9,12,17,18,17,17],[2,25],[9,31],0.55],[[6,9,9,17,19,14,24],[3,29],[10,23],0.65],[[12,6,10,18,10,21,21],[1,28],[7,34],0.35],[[11,9,6,6,19,14,24],[2,32],[10,20],0.35],[[3,10,8,13,16,18,18],[0,28],[7,20],0.35],[[7,7,14,15,14,13,17],[0,32],[10,31],0.35],[[12,12,15,14,10,17,20],[4,2],[10,18],0.55],[[5,5,9,18,16,17,22],[0,17],[7,4],0.45],[[6,14,10,9,14,13,13],[3,3],[9,32],0.45],[[12,12,6,11,14,15,22],[2,23],[6,32],0.35],[[2,6,15,13,13,14,23],[3,4],[9,18],0.8],[[3,14,11,9,19,19,17],[4,13],[8,12],0.65],[[7,11,14,17,17,16,18],[2,32],[8,26],0.35],[[3,8,15,10,20,20,24],[0,30],[8,25],0.35]],
    neither: [[[5,7,14,18,11,11,14],[4,18],[10,13],0.55],[[10,10,10,9,12,22,21],[3,10],[9,16],0.75],[[12,10,12,17,10,14,14],[4,13],[7,15],0.55],[[7,14,8,8,11,12,22],[4,6],[10,12],0.55],[[12,10,6,6,12,21,17],[4,2],[8,20],0.75],[[11,8,8,14,12,17,14],[0,9],[7,6],0.8],[[7,7,15,15,15,12,15],[1,13],[9,9],0.65],[[7,14,14,9,14,13,16],[4,33],[7,16],0.75],[[2,14,14,9,19,19,15],[4,2],[10,19],0.75],[[5,13,13,13,19,20,14],[4,29],[9,13],0.55],[[5,10,7,7,11,18,14],[3,13],[7,28],0.8],[[7,14,11,11,20,14,21],[3,22],[7,9],0.55],[[4,8,14,14,16,17,16],[3,30],[10,11],0.55],[[12,7,7,18,15,15,14],[4,8],[6,20],0.65],[[10,14,7,13,12,12,19],[2,34],[10,33],0.75],[[3,3,13,17,18,17,24],[2,23],[10,7],0.75],[[12,9,15,14,10,13,13],[4,28],[6,33],0.45],[[4,13,7,10,13,12,12],[2,7],[10,21],0.65],[[8,14,14,18,11,15,18],[1,7],[10,30],0.8],[[12,13,6,6,12,22,19],[3,31],[6,7],0.45],[[11,12,6,11,18,18,14],[3,12],[7,31],0.8],[[12,7,7,14,15,12,24],[0,11],[9,11],0.75],[[3,14,12,12,10,17,22],[0,6],[8,23],0.8],[[10,9,16,17,10,10,22],[3,22],[9,17],0.65]],
    positive: [[[12,10,11,8,8,15,21],[1,31],[10,30],0],[[12,12,10,17,20,12,12],[0,33],[10,34],0],[[12,12,7,16,13,12,12],[2,29],[8,32],0],[[12,11,8,10,10,15,14],[1,25],[10,24],0],[[11,11,15,15,11,11,14],[2,16],[6,30],0],[[5,14,16,16,10,16,14],[0,30],[9,30],0],[[10,12,15,18,15,12,12],[0,1],[10,8],0],[[12,12,11,18,18,12,15],[1,2],[9,7],0],[[5,11,15,18,10,10,15],[0,22],[8,29],0],[[10,14,16,16,19,12,12],[0,18],[7,29],0],[[12,14,14,17,15,13,15],[0,20],[9,27],0],[[10,14,13,11,10,10,18],[2,33],[6,33],0]],
    direction: [[[7,7,14,15,14,13,17],[0,32],[10,31],0],[[10,14,7,13,12,12,19],[2,34],[10,33],0],[[8,9,6,6,17,15,17],[1,34],[7,29],0],[[8,12,7,18,12,16,16],[1,29],[9,25],0],[[7,13,8,8,11,13,15],[1,32],[8,27],0],[[10,10,10,9,9,19,24],[0,6],[9,8],0],[[11,11,10,11,19,13,17],[1,32],[7,31],0],[[9,12,12,11,15,13,13],[2,32],[10,27],0],[[4,9,14,11,11,12,17],[0,30],[8,24],0],[[10,12,11,11,15,12,17],[1,25],[10,22],0],[[4,12,12,12,13,13,16],[1,30],[10,27],0],[[10,10,14,13,11,12,17],[2,33],[10,28],0],[[12,12,13,12,13,19,18],[0,5],[10,7],0],[[2,13,12,11,11,18,17],[0,31],[7,25],0],[[10,10,9,8,13,12,15],[2,32],[9,24],0],[[11,5,12,11,16,12,12],[1,23],[9,32],0],[[7,11,16,16,17,17,19],[1,0],[10,2],0],[[2,12,10,14,19,19,17],[0,34],[8,33],0],[[3,14,14,8,20,13,20],[1,0],[10,1],0],[[6,13,13,11,19,13,15],[1,34],[9,25],0],[[4,4,4,11,14,12,14],[1,32],[9,30],0],[[11,9,14,16,16,12,18],[1,31],[8,29],0],[[3,10,6,14,16,15,15],[0,32],[8,31],0],[[7,9,13,14,14,14,15],[1,27],[7,24],0]],
    reverse: [[[5,12,7,15,10,10,18],[3,10],[10,27],0],[[8,13,9,12,12,17,16],[2,15],[7,12],0],[[9,10,8,17,17,17,22],[2,14],[7,27],0],[[2,13,10,10,20,18,19],[1,15],[7,31],0],[[6,12,12,16,17,14,24],[3,2],[8,7],0],[[10,5,13,13,17,17,19],[2,11],[10,25],0],[[10,9,12,14,18,18,19],[4,26],[9,29],0],[[5,6,10,8,13,13,18],[4,12],[6,29],0],[[2,6,14,14,12,16,18],[3,2],[9,33],0],[[3,4,14,8,17,17,24],[0,3],[6,6],0],[[3,4,12,16,15,19,19],[1,23],[7,19],0],[[8,8,6,18,13,18,24],[2,2],[8,21],0],[[6,13,6,17,17,22,19],[0,19],[9,28],0],[[6,8,8,17,15,21,22],[4,2],[10,16],0],[[10,7,14,17,16,16,21],[0,10],[8,28],0],[[8,8,15,9,16,14,20],[0,7],[9,18],0],[[3,12,12,11,12,19,20],[3,16],[10,6],0],[[3,3,12,9,10,22,17],[2,17],[9,24],0],[[5,4,14,18,18,20,21],[4,34],[9,32],0],[[5,10,8,13,18,18,21],[0,16],[6,16],0],[[6,10,7,16,15,15,17],[2,5],[9,13],0],[[7,5,5,16,13,21,23],[1,17],[9,14],0],[[5,7,14,18,11,11,14],[4,18],[10,13],0],[[10,5,5,9,12,21,21],[3,33],[6,11],0]],
  };
  const labels=["A","B","C","D","E","F","G","P","Q"];
  function ranks(values) {
    const order=values.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v), out=[];
    for(let i=0;i<order.length;) {
      let j=i+1;
      while(j<order.length && order[j].v===order[i].v) j++;
      for(let k=i;k<j;k++) out[order[k].i]=(i+j+1)/2;
      i=j;
    }
    return out;
  }
  function correlation(x,y) {
    const n=x.length, sum=a=>a.reduce((s,v)=>s+v,0), xm=sum(x)/n, ym=sum(y)/n;
    const a=x.map(v=>v-xm), b=y.map(v=>v-ym);
    return sum(a.map((v,i)=>v*b[i]))/Math.sqrt(sum(a.map(v=>v*v))*sum(b.map(v=>v*v)));
  }
  function evaluate(rows) {
    const x=rows.map(r=>r[1]), y=rows.map(r=>r[2]), xr=ranks(x), yr=ranks(y);
    return {r:correlation(x,y),rs:correlation(xr,yr)};
  }
  E.register({
    type:"t4-wave3-paired-correlation-audit", unknown:"audit-pearson-and-spearman-across-corrections", representation:"table",
    format:"value", home:"ai-sl", notFor:["aa-sl","aa-hl"], syllabus:["4.10","4.4"],
    skills:["AI-SL4.10.rank-data","AI-SL4.10.calculate-rs","AI-SL4.10.compare-with-r","SL4.4.pearson-r"],
    levels:[5], calculator:true, title:"Compare Pearson and Spearman coefficients after removing a data row",
    build({rng}) {
      const mode=rng.pick(["both","one","neither","positive","direction","reverse"]);
      const [core,p,q,cut]=rng.pick(profiles[mode]), sx=rng.int(1,4),sy=rng.int(1,4),bx=rng.int(1,20),by=rng.int(1,15);
      const extras=rng.bool()?[["P",...p],["Q",...q]]:[["Q",...p],["P",...q]];
      const rows=rng.shuffle(core.map((v,i)=>[labels[i],i+1,v]).concat(extras).map(([id,x,y])=>[id,bx+sx*x,by+sy*y]));
      const full=evaluate(rows), delP=evaluate(rows.filter(r=>r[0]!=="P")), delQ=evaluate(rows.filter(r=>r[0]!=="Q"));
      const fmtR=v=>fmt.sf(v,3);
      const first=(pearson,obj,i)=>{
        const which=i===0?"all the data":i===1?"the data without row $\\mathrm{P}$":"the data without row $\\mathrm{Q}$";
        const symbol=pearson?"r":"r_s", name=pearson?"Pearson's product-moment correlation coefficient":"Spearman's rank correlation coefficient", value=pearson?obj.r:obj.rs;
        return P(T`Find ${name}, $${symbol}$, for ${which}. Give your answer to three significant figures.`,pearson?1:2,ans.sf(value,3),
          pearson?T`Enter the two lists of scores in your calculator. This gives $r\approx ${fmtR(value)}$.`:
            T`Rank the scores in each column from smallest to largest, giving equal scores the mean of their ranks. The value of $r$ for the ranks is $r_s\approx ${fmtR(value)}$.`);
      };
      const measureOptions=[
        O("pearson","$r$ only.","Check the three values of $r_s$ again."),
        O("spearman","$r_s$ only.","Check the three values of $r$ again."),
        O("both","Both $r$ and $r_s$.","Each coefficient must be positive for all three sets of data."),
        O("neither","Neither $r$ nor $r_s$.","At least one coefficient is positive for all three sets of data."),
      ];
      const fileOptions=[
        O("p",T`Only the data without row $\mathrm{P}$.`,"Check both coefficients for each set of data."),
        O("q",T`Only the data without row $\mathrm{Q}$.`,"Check both coefficients for each set of data, and check which row was removed."),
        O("both","Both sets of data.","Check the smaller of the two coefficients for each set of data."),
        O("neither","Neither set of data.","Check the smaller of the two coefficients for each set of data."),
      ];
      const minP=Math.min(delP.r,delP.rs),minQ=Math.min(delQ.r,delQ.rs), statusP=minP>=cut,statusQ=minQ>=cut;
      const type=(a,b)=>a?(b?"both":"p"):(b?"q":"neither");
      const show=T`The smaller coefficient is about $${fmtR(minP)}$ without row $\mathrm{P}$ and $${fmtR(minQ)}$ without row $\mathrm{Q}$.`;
      const stable=[["r","pearson"],["rs","spearman"]].filter(([key])=>[full,delP,delQ].every(r=>r[key]>0)).map(x=>x[1]);
      let final;
      if(mode==="positive" || mode==="direction") {
        const key=stable.length===2?"both":stable[0]??"neither";
        final=P("Which of the coefficients are positive for all three sets of data: all the rows, without row $\\mathrm{P}$, and without row $\\mathrm{Q}$?",3,C(rng,measureOptions,key),
          T`The three $r$ values are about $${[full,delP,delQ].map(x=>fmtR(x.r)).join(",\ ")}$, and the three $r_s$ values are about $${[full,delP,delQ].map(x=>fmtR(x.rs)).join(",\ ")}$.`,
          key==="neither"?"For each coefficient, at least one of the three values is not positive.":key==="both"?"All six values are positive.":"Only one of the coefficients is positive for all three sets of data.");
      } else if(mode==="reverse") {
        const greatest=Math.floor(100*Math.min(minP,minQ));
        final=P("The values of $r$ and $r_s$ without row $\\mathrm{P}$, and the values of $r$ and $r_s$ without row $\\mathrm{Q}$, are all at least $c$, where $c$ has two decimal places. Use unrounded coefficients to find the greatest possible value of $c$.",3,ans.frac(greatest,100),
          show,T`The value of $c$ cannot be greater than the smallest of the four unrounded coefficients. Round this coefficient down to two decimal places, giving $${(greatest/100).toFixed(2)}$.`);
      } else {
        const key=type(statusP,statusQ);
        final=P(T`One of the rows $\mathrm{P}$ and $\mathrm{Q}$ is removed. For which of the two sets of data that can remain are both $r$ and $r_s$ at least $${cut.toFixed(2)}$? Use unrounded coefficients.`,3,C(rng,fileOptions,key),
          show, T`Both coefficients are at least $${cut.toFixed(2)}$ only if the smaller one is.`,fileOptions.find(o=>o.value===key).text);
      }
      return {params:{mode,rows,cut},stem:T`The table shows two scores, $x$ and $y$, from each of nine experiments. One of the rows $\mathrm{P}$ and $\mathrm{Q}$ contains an error and must be removed, but it is not known which one.`,
        table:{head:["Row","Score $x$","Score $y$"],rows:rows.map(([id,x,y])=>[id,N(x),N(y)])},
        parts:[first(true,full,0),first(false,full,0),first(true,delP,1),first(false,delP,1),
          first(true,delQ,2),first(false,delQ,2),final]};
    }
  });
})(globalThis);
