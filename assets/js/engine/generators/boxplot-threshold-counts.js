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
    title:"Identical box plots, different numbers of long waits",
    build({rng}){
      const base=rng.int(11,28), unit=rng.int(1,3), p=rng.int(1,3), q=rng.int(4,5), m=rng.int(8,10), s=rng.int(4,7);
      const offsets=[0,p,q,q+1,m,m+1,m+s+2,m+s+4,m+s+7];
      const toWait=x=>base+x*unit;
      const A=offsets.map(toWait), B=A.slice();B[5]=toWait(m+s+1);
      const target=toWait(m+s), q1=(A[1]+A[2])/2, q3=(A[6]+A[7])/2, iqr=q3-q1;
      const counts=[A,B].map(xs=>xs.filter(x=>x>target).length), swap=rng.bool();
      const sets=swap?[B,A]:[A,B], nA=counts[swap?1:0],nB=counts[swap?0:1];
      return {params:{sets,target},stem:"Nine people waited in queue A and nine people waited in queue B. The table shows their waiting times, in seconds, in order. To find the quartiles, leave out the middle value and take the median of each half.",
        table:{head:["Rank","Queue A","Queue B"],rows:sets[0].map((v,i)=>[M(i+1),M(v),M(sets[1][i])])},
        parts:[
          P("Find the interquartile range for queue A, in seconds.",2,ans.dec(iqr),
            `The lower quartile is the mean of the second and third values: $Q_1=${fmt.num(q1)}$. The upper quartile is the mean of the seventh and eighth values: $Q_3=${fmt.num(q3)}$.`,
            `Thus $Q_3-Q_1=${fmt.num(iqr)}$ seconds.`),
          P(`How many people in queue A waited more than $${target}$ seconds?`,1,ans.int(nA),
            `Count the values strictly greater than $${target}$ in the first queue. There are $${nA}$.`),
          P(`How many people in queue B waited more than $${target}$ seconds?`,1,ans.int(nB),
            `Count the values strictly greater than $${target}$ in the second queue. There are $${nB}$.`),
          P(`A box plot is drawn for each queue. Would the two box plots alone show which queue had more people waiting more than $${target}$ seconds?`,2,ans.choice(rng,
            O("same","No. Both plots have the same five-number summary."),
            [O("different","Yes. The two upper quartiles must be different.","Only the sixth observation is different, and the upper quartile uses the seventh and eighth."),
             O("total","Yes. Each box plot shows all nine waiting times.","A box plot summarises the data. It does not show every value."),
             O("median","Yes. The median always shows how many people waited more than any given time.","This time is not the median. To count the people who waited longer, more detail is needed than a box plot gives.")]),
            "Only the sixth value in order is different. The minimum, both quartiles, median and maximum are the same.",
            `The value $${target}$ is between the median and the upper quartile. The sixth value is below it in one queue and above it in the other, but this does not change the box plot.`)
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
