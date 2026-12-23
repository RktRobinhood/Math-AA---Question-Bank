/* Original AI HL Practice design W3-01, from inventory #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=x=>"$"+fmt.num(x)+"$";
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,items,k)=>ans.choice(rng,items.find(i=>i.value===k),items.filter(i=>i.value!==k),items.length);
  const cdf=(m,k)=>{let p=Math.exp(-m),s=k<0?0:p;for(let i=1;i<=k;i++){p*=m/i;s+=p;}return s;};
  const row=(t,l0,l1,cap)=>{
    let k=1;while(1-cdf(t*l0,k-1)>cap+1e-12)k++;
    return {t,k,alpha:1-cdf(t*l0,k-1),beta:cdf(t*l1,k-1)};
  };
  const makePool=()=>{
    const buckets={none:[],last:[],middle:[],first:[],reverse:[],audit:[]};
    for(const times of [[6,9,12],[8,12,16],[9,12,18],[10,15,20],[12,16,24]])
    for(const a of [9,11,13,16,18,21])
    for(const offset of [6,8,10,12,14,16])
    for(const sig of [3,5,8,10])
    for(const miss of [15,20,25,30]){
      const rs=times.map(t=>row(t,a/10,(a+offset)/10,sig/100));
      if(rs.some(({beta})=>Math.abs(beta-miss/100)<.006))continue;
      const idx=rs.findIndex(({beta})=>beta<=miss/100);
      buckets[idx<0?"none":idx===0?"first":idx===1?"middle":"last"].push([times,a,offset,sig,miss]);
      if(idx===1) buckets.reverse.push([times,a,offset,sig,miss]);
      if(idx===2) buckets.audit.push([times,a,offset,sig,miss]);
    }
    return buckets;
  };
  let pool;
  E.register({
    type:"t4-wave3-poisson-exposure-design",unknown:"compare-two-error-budgets",representation:"words",
    format:"value",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["4.18","4.17"],
    skills:["AI-AHL4.18.poisson-test","AI-AHL4.18.critical-region","AI-AHL4.18.error-probability","AI-AHL4.17.rescale-mean"],
    levels:[5],calculator:true,title:"Choose an observation period using two Poisson error probabilities",
    build({rng}){
      pool??=makePool();const mode=rng.pick(Object.keys(pool));
      const [times,a,offset,sig,miss]=rng.pick(pool[mode]),l0=a/10,l1=(a+offset)/10;
      const rs=times.map(t=>row(t,l0,l1,sig/100)),qualifies=rs.find(x=>x.beta<=miss/100);
      const focus=rng.int(0,2),x=rs[focus], t=x.t;
      const math=(z)=>fmt.sf(z,3), actions=times.map((t,i)=>O(String(t),N(t)+" hours","Check both conditions for this period, and check whether a shorter period also satisfies them.")).concat(O("none","None of these periods","For each period, find the smallest possible probability of a missed alarm."));
      const work=rs.map(({t,k,alpha,beta})=>T`For ${N(t)} hours, the smallest possible value of $k$ is $${k}$. The probability of a false alarm is $${math(alpha)}$ and the probability of a missed alarm is $${math(beta)}$.`);
      let final=P("Which is the shortest of the three periods for which both conditions can be satisfied?",3,choose(rng,actions,qualifies?String(qualifies.t):"none"),...work,
        "A larger value of $k$ makes a missed alarm more likely, so it cannot help a period that does not satisfy the second condition.");
      if(mode==="reverse"){
        const y=rs[0],lowest=Math.ceil(100*y.beta-1e-10);
        final=P(T`The limit for a missed alarm is changed to $p\%$, where $p$ is a whole number. The limit for a false alarm does not change. Find the smallest value of $p$ for which a period of ${N(y.t)} hours can be used.`,3,ans.int(lowest),
          T`For ${N(y.t)} hours the smallest possible probability of a missed alarm is $\mathrm{P}(X<${y.k})\approx ${math(100*y.beta)}\%$.`,
          T`Round up, so that this probability is within the limit: $p=${lowest}$.`);
      }else if(mode==="audit"){
        const y=rs[1];
        final=P(T`For a period of ${N(y.t)} hours, is there another value of $k$ for which both conditions are satisfied?`,3,
          choose(rng,[O("no","No. With a smaller $k$ a false alarm is too likely, and with a larger $k$ a missed alarm is more likely.","Consider how each probability changes when $k$ changes."),O("raise","Yes, a larger value of $k$.","A larger $k$ makes an alarm less likely for both rates, so a missed alarm is more likely."),O("lower","Yes, a smaller value of $k$, because this does not change the probability of a false alarm.","A smaller $k$ increases the probability of a false alarm.")],"no"),
          T`The value $k=${y.k}$ is the smallest for which the condition for a false alarm is satisfied. The probability of a missed alarm is then $${math(y.beta)}$, which is greater than $${miss/100}$.`,
          "A smaller $k$ makes a false alarm too likely, and a larger $k$ makes a missed alarm more likely.");
      }
      return {params:{mode,times,l0,l1,sig,miss,focus},
        stem:T`The faults in a machine follow a Poisson distribution. The mean is normally ${N(l0)} faults per hour, but when the machine needs repair it is ${N(l1)} faults per hour. The faults are counted for a period of ${times.slice(0,2).map(N).join(", ")} or ${N(times[2])} hours, and an alarm sounds if there are $k$ or more faults, where $k$ is an integer. A false alarm is an alarm when the mean is ${N(l0)} faults per hour; its probability must be at most $${sig}\%$. A missed alarm is no alarm when the mean is ${N(l1)} faults per hour; its probability must be at most $${miss}\%$.`,
        parts:[
          P(T`The machine is working normally. Find the mean number of faults in ${N(t)} hours.`,1,ans.dec(t*l0),T`Multiply the mean per hour by the number of hours: $${l0}\times${t}=${fmt.num(t*l0)}$.`),
          P(T`For a period of ${N(t)} hours, find the smallest value of $k$ for which the probability of a false alarm is at most $${sig}\%$.`,3,ans.int(x.k),T`Find the first $k$ for which $1-\mathrm{P}(X\le k-1)\le${sig/100}$. When $k=${x.k}$ this probability is $${math(x.alpha)}$; when $k=${x.k-1}$ it is $${math(1-cdf(t*l0,x.k-2))}$, which is too large.`),
          P("For this value of $k$, find the probability of a false alarm. Give your answer to three significant figures.",2,ans.sf(x.alpha,3),T`With the normal mean, $\mathrm{P}(X\ge${x.k})=1-\mathrm{P}(X\le${x.k-1})\approx${math(x.alpha)}$.`),
          P("For the same period and the same value of $k$, find the probability of a missed alarm. Give your answer to three significant figures.",3,ans.sf(x.beta,3),T`The mean now is $${t}\times${l1}=${fmt.num(t*l1)}$. There is no alarm if $X<${x.k}$, so use $\mathrm{P}(X\le${x.k-1})\approx${math(x.beta)}$.`),
          final,
        ],
      };
    },
  });
  // Define the panels in three dimensions, including true zero-distance witnesses.
  const dot=(u,v)=>u.reduce((s,n,i)=>s+n*v[i],0);
  const xprod=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const simple=u=>{const d=u.reduce((a,b)=>gcd(a,Math.abs(b)),0);return u.map(x=>x/d);};
  const vtex=u=>T`\left(${u.join(",")}\right)`;
  const V=u=>"$"+vtex(u)+"$";
  const form=u=>u.map((n,i)=>n===0?"":(n>0?"+":"-")+(Math.abs(n)===1?"":Math.abs(n))+"xyz"[i]).join("").replace(/^\+/,"");
  const points=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++)if(x||y||z)points.push([x,y,z]);
  const witnessPool=new Map();
  function witnesses(a,b,mode,rng){
    const nA=simple([2*a,b,b]),nB=[0,1,-1],id=[a,b,mode].join("/");
    if(!witnessPool.has(id)){
      const rows=points.map(v=>[v,dot(v,nA),dot(v,nB)]), out=[];
      for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
        const [u,a1,b1]=rows[i],[v,a2,b2]=rows[j], A=a1*a2,B=b1*b2;
        const pass=mode==="a"?A<0&&B>0:mode==="b"?B<0&&A>0:mode==="both"?A<0&&B<0:
          mode==="neither"?A>0&&B>0:mode==="boundary-a"?A===0&&(a1||a2)&&B<0:B===0&&(b1||b2)&&A<0;
        if(pass)out.push([u,v]);
      }
      witnessPool.set(id,out);
    }
    return rng.pick(witnessPool.get(id));
  }
  E.register({
    type:"t3-wave3-equal-angle-hinge-panel",unknown:"compare-two-hinge-planes-with-witnesses",representation:"equation",
    format:"value",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.17","3.18","3.16"],
    skills:["AHL3.17.plane-equation","AHL3.17.point-in-plane","AHL3.18.angle-two-planes","AHL3.16.vector-product"],
    levels:[5],calculator:false,title:"Find planes that make equal angles with two walls",
    build({rng}){
      const mode=rng.pick(["a","b","both","neither","boundary-a","boundary-b"]);
      const [a,b]=rng.pick([[3,4],[4,3],[5,12],[12,5],[8,15],[15,8]]);
      const perm=rng.pick([[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]);
      const signs=[rng.sign(),rng.sign(),rng.sign()],orient=u=>perm.map((p,i)=>u[p]*signs[i]);
      const n1=orient([a,b,0]),n2=orient([a,0,b]),h=simple(xprod(n1,n2));
      const A=orient(simple([2*a,b,b])),B=orient([0,1,-1]),point=Array.from({length:3},()=>rng.int(-5,5));
      const offsets=witnesses(a,b,mode,rng),[Q,R]=offsets.map(v=>orient(v).map((x,i)=>x+point[i]));
      const K=dot(A,point),L=dot(B,point), Aform=form(A),Bform=form(B),
        vals=[dot(A,Q)-K,dot(A,R)-K,dot(B,Q)-L,dot(B,R)-L];
      const accepted=vals[0]*vals[1]<0?(vals[2]*vals[3]<0?"both":"a"):(vals[2]*vals[3]<0?"b":"neither");
      const vecOptions=[O("hinge",V(h),"The vector product is perpendicular to the normals of both walls."),
        O("wall",V(n1),"This is a normal to one of the walls, so it is not parallel to the hinge."),
        O("sum",V(A),"This is a normal to panel A, so it is not parallel to the hinge."),
        O("difference",V(B),"This is a normal to panel B, so it is not parallel to the hinge.")];
      const opts=[O("a","Panel A only","For each panel, compare the signs given by Q and R."),
        O("b","Panel B only","For each panel, compare the signs given by Q and R."),
        O("both","Both panels","For both panels, the values given by Q and R must have opposite signs."),
        O("neither","Neither panel","For at least one panel, the values given by Q and R have opposite signs.")];
      const num=dot(A,n1)**2,den=dot(A,A)*dot(n1,n1);
      return {params:{mode,a,b,n1,n2,point,Q,R,A,B},stem:T`Two walls in a gallery lie in the planes $${form(n1)}=${dot(n1,point)}$ and $${form(n2)}=${dot(n2,point)}$. The walls meet along a line, called the hinge, which contains the point $H${vtex(point)}$. A flat panel must contain the hinge and make equal acute angles with the two walls. There are two possible panels: panel A lies in the plane $${Aform}=k_A$ and panel B lies in the plane $${Bform}=k_B$.`,
      parts:[
        P("Which vector is parallel to the hinge?",2,choose(rng,vecOptions,"hinge"),T`Find the vector product of the normals of the two walls, then divide by any common factor. This gives ${V(h)}.`),
        P(T`Find the value of $k_A$.`,2,ans.int(K),T`Substitute the coordinates of $H${vtex(point)}$ into $${Aform}$ to get $k_A=${K}$.`),
        P(T`Find the value of $k_B$.`,2,ans.int(L),T`Substitute the coordinates of $H$ into $${Bform}$ to get $k_B=${L}$.`),
        P(T`The acute angle between panel A and the first wall is $\theta$. Find the exact value of $\cos^2\theta$.`,3,ans.frac(num,den),
          T`Use the normals ${V(A)} and ${V(n1)}. Square the absolute dot product and divide by the product of their squared lengths, giving $\cos^2\theta=${fmt.frac(num,den)}$.`,
          "The normals of the two walls have the same length, so panel A makes the same angle with the second wall."),
        P(T`The points $Q${vtex(Q)}$ and $R${vtex(R)}$ must be on opposite sides of the panel, and neither point may be on the panel. Which panels satisfy this condition?`,4,choose(rng,opts,accepted),
          T`For Q and then R, substitute the coordinates into the left side of the equation of each plane and subtract the constant. Panel A gives $${vals[0]}$ and $${vals[1]}$. Panel B gives $${vals[2]}$ and $${vals[3]}$.`,
          "The points are on opposite sides if the two values have opposite signs. A value of zero means that the point is on the panel.",opts.find(o=>o.value===accepted).text),
      ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
