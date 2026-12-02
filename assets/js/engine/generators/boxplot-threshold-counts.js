/* Identical box plots can hide a different count crossing a non-quartile threshold. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const M=x=>"$"+fmt.num(x)+"$";
  register({
    type:"t4-box-plot",unknown:"same-box-different-count",representation:"table",format:"value",
    home:"aa-sl",levels:[3],calculator:false,syllabus:["4.2","4.3"],
    skills:["SL4.2.box-plot","SL4.2.compare-distributions"],
    title:"Identical box plots, different waits above a target",
    build({rng}){
      const base=rng.int(11,28), unit=rng.int(1,3), p=rng.int(1,3), q=rng.int(4,5), m=rng.int(8,10), s=rng.int(4,7);
      const offsets=[0,p,q,q+1,m,m+1,m+s+2,m+s+4,m+s+7];
      const toWait=x=>base+x*unit;
      const A=offsets.map(toWait), B=A.slice();B[5]=toWait(m+s+1);
      const target=toWait(m+s), q1=(A[1]+A[2])/2, q3=(A[6]+A[7])/2, iqr=q3-q1;
      const counts=[A,B].map(xs=>xs.filter(x=>x>target).length), swap=rng.bool();
      const sets=swap?[B,A]:[A,B], nA=counts[swap?1:0],nB=counts[swap?0:1];
      return {params:{sets,target},stem:"Nine people joined each of two queues. Their waiting times are listed in order, in seconds. To calculate the quartiles, take the median of each half after excluding the middle observation.",
        table:{head:["Rank","Queue A","Queue B"],rows:sets[0].map((v,i)=>[M(i+1),M(v),M(sets[1][i])])},
        parts:[
          P("Find the interquartile range for queue A, in seconds.",2,ans.dec(iqr),
            `The lower quartile averages the second and third observations: $Q_1=${fmt.num(q1)}$. The upper quartile averages the seventh and eighth: $Q_3=${fmt.num(q3)}$.`,
            `Thus $Q_3-Q_1=${fmt.num(iqr)}$ seconds.`),
          P(`How many people in queue A waited more than $${target}$ seconds?`,1,ans.int(nA),
            `Count the values strictly greater than $${target}$ in the first queue. There are $${nA}$.`),
          P(`How many people in queue B waited more than $${target}$ seconds?`,1,ans.int(nB),
            `Count the values strictly greater than $${target}$ in the second queue. There are $${nB}$.`),
          P("Would the two box plots alone show which queue had more people above that target?",2,ans.choice(rng,
            O("same","No. Both plots have the same five-number summary."),
            [O("different","Yes. The two upper quartiles must be different.","The value that changed is the sixth observation; the upper quartile uses the seventh and eighth."),
             O("total","Yes. Each plot would show all nine individual waits.","A box plot summarizes the distribution; it does not display all points."),
             O("median","Yes. The median always tells you the count above any given target.","The target is not the median. A count above this particular target needs finer information.")]),
            "Only the sixth ordered observation differs. The minimum, both quartiles, median and maximum are the same.",
            "The target is between the median and the upper quartile. The changed observation crosses that target without changing the box plot.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
