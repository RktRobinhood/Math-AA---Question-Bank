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
    levels:[5],calculator:true,title:"Choose a Poisson observation period under two error limits",
    build({rng}){
      pool??=makePool();const mode=rng.pick(Object.keys(pool));
      const [times,a,offset,sig,miss]=rng.pick(pool[mode]),l0=a/10,l1=(a+offset)/10;
      const rs=times.map(t=>row(t,l0,l1,sig/100)),qualifies=rs.find(x=>x.beta<=miss/100);
      const focus=rng.int(0,2),x=rs[focus], t=x.t;
      const math=(z)=>fmt.sf(z,3), actions=times.map((t,i)=>O(String(t),N(t)+" hours","Check both error limits for this duration, and exclude any shorter feasible option.")).concat(O("none","None of these periods","Check the lowest achievable miss probability at each duration."));
      const work=rs.map(({t,k,alpha,beta})=>T`At ${N(t)} hours the smallest allowed cutoff is $${k}$, giving false-alarm probability $${math(alpha)}$ and miss probability $${math(beta)}$.`);
      let final=P("Which is the shortest offered period that meets both limits?",3,choose(rng,actions,qualifies?String(qualifies.t):"none"),...work,
        "Using a higher cutoff could reduce false alarms, but would increase misses. So a failing period cannot be rescued by increasing its cutoff.");
      if(mode==="reverse"){
        const y=rs[0],lowest=Math.ceil(100*y.beta-1e-10);
        final=P(T`For the ${N(y.t)}-hour period, what is the smallest whole-number percentage the miss limit would have to allow, keeping the false-alarm cap unchanged? Give only the percentage number.`,3,ans.int(lowest),
          T`At ${N(y.t)} hours the minimum miss rate compatible with the false-alarm cap is $\mathrm{P}(X<${y.k})\approx ${math(100*y.beta)}\%$.`,
          T`Round up to $${lowest}\%$ so the stated cap really permits that miss rate.`);
      }else if(mode==="audit"){
        const y=rs[1];
        final=P(T`Could a different cutoff in the ${N(y.t)}-hour trial meet both limits?`,3,
          choose(rng,[O("no","No. Lowering the cutoff breaks the false-alarm cap, and raising it increases misses.","Compare both errors when shifting the boundary."),O("raise","Yes, by raising the cutoff.","A higher cutoff makes an alarm less likely for either rate."),O("lower","Yes, by lowering the cutoff without affecting the false-alarm rate.","Lower cutoffs increase the false-alarm probability.")],"no"),
          T`The cutoff $${y.k}$ is already the smallest allowed by the false-alarm cap, and its miss probability is $${math(y.beta)}$, above $${miss/100}$.`,
          "Lowering the cutoff makes too many false alarms; raising it creates more misses.");
      }
      return {params:{mode,times,l0,l1,sig,miss,focus},
        stem:T`At an exhibit, a counter records independent equipment faults at a constant rate. The reference rate is ${N(l0)} faults per hour. A specified higher rate of ${N(l1)} faults per hour is what the operator wants to detect. The offered observation periods are ${times.map(N).join(", ")} hours. Sound an alarm if the total reaches an integer cutoff $k$. A false alarm must have probability at most $${sig}\%$ at the reference rate; a missed alarm must have probability at most $${miss}\%$ at the specified higher rate.`,
        parts:[
          P(T`Find the Poisson mean at the reference rate over ${N(t)} hours.`,1,ans.dec(t*l0),T`Multiply the reference hourly rate by duration: $${l0}\times${t}=${fmt.num(t*l0)}$.`),
          P(T`Find the smallest cutoff $k$ allowed by the false-alarm limit for ${N(t)} hours.`,3,ans.int(x.k),T`Find the first $k$ for which $1-\mathrm{P}(X\le k-1)\le${sig/100}$. At $k=${x.k}$ the tail is $${math(x.alpha)}$; at $k=${x.k-1}$ it is $${math(1-cdf(t*l0,x.k-2))}$, too large.`),
          P("For that cutoff, find the actual false-alarm probability. Give three significant figures.",2,ans.sf(x.alpha,3),T`Under the reference rate use $\mathrm{P}(X\ge${x.k})=1-\mathrm{P}(X\le${x.k-1})\approx${math(x.alpha)}$.`),
          P("At the specified higher rate, find the probability of missing the alarm for the same cutoff. Give three significant figures.",3,ans.sf(x.beta,3),T`The mean now is $${t}\times${l1}=${fmt.num(t*l1)}$. A miss means $X<${x.k}$, so use $\mathrm{P}(X\le${x.k-1})\approx${math(x.beta)}$.`),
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
    levels:[5],calculator:false,title:"Find a plane through a hinge with equal angles and a side constraint",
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
      const vecOptions=[O("hinge",V(h),"A cross product is perpendicular to both reference normals."),
        O("wall",V(n1),"A reference normal does not run along the hinge."),
        O("sum",V(A),"This points perpendicular to one candidate panel, rather than along the hinge."),
        O("difference",V(B),"This also points perpendicular to a candidate panel, rather than along the hinge.")];
      const opts=[O("a","Panel A only","Use the signed value on each panel for both witnesses."),
        O("b","Panel B only","Use the signed value on each panel for both witnesses."),
        O("both","Both panels","Both sign products must be strictly negative."),
        O("neither","Neither panel","A sign product of zero does not meet the strict requirement.")];
      const num=dot(A,n1)**2,den=dot(A,A)*dot(n1,n1);
      return {params:{mode,a,b,n1,n2,point,Q,R,A,B},stem:T`Two rigid walls in a gallery have equations $${form(n1)}=${dot(n1,point)}$ and $${form(n2)}=${dot(n2,point)}$. They meet along a hinge containing $H=${vtex(point)}$. A flat panel must contain the hinge and make equal acute angles with the two walls. The two candidate panels are A: $${Aform}=k_A$ and B: $${Bform}=k_B$.`,
      parts:[
        P("Which vector could give the direction of the hinge?",2,choose(rng,vecOptions,"hinge"),T`Take the cross product of the wall normals, then divide out any common factor. One direction is ${V(h)}.`),
        P(T`Find $k_A$.`,2,ans.int(K),T`Substitute the shared point $H=${vtex(point)}$ into $${Aform}$ to get $k_A=${K}$.`),
        P(T`Find $k_B$.`,2,ans.int(L),T`The same hinge point gives $k_B=${L}$ in the second plane.`),
        P(T`For the acute angle $\theta$ between panel A and the first wall, find the exact value of $\cos^2\theta$.`,3,ans.frac(num,den),
          T`Use the normals ${V(A)} and ${V(n1)}. Square the absolute dot product and divide by the product of their squared lengths, giving $\cos^2\theta=${fmt.frac(num,den)}$.`,
          "The two wall normals have the same length. Their sum and difference each have equal absolute dot products with the two walls, which is why the two candidate orientations work."),
        P(T`Witness points $Q=${vtex(Q)}$ and $R=${vtex(R)}$ must be strictly on opposite sides of the panel. Which candidate panels meet this extra requirement?`,4,choose(rng,opts,accepted),
          T`Subtract the plane constant after substitution. For A the signed results are $${vals[0]}$ and $${vals[1]}$. For B they are $${vals[2]}$ and $${vals[3]}$.`,
          "Opposite nonzero signs mean the points are on opposite sides. Zero puts a point on the panel, so it does not count.",opts.find(o=>o.value===accepted).text),
      ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
