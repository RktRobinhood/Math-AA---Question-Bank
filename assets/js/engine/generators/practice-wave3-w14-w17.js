/* Original current-syllabus AI SL Challenge design W3-14, Practice ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const N=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const select=(rng,pool,k)=>ans.choice(rng,pool.find(o=>o.value===k),pool.filter(o=>o.value!==k),pool.length);
  const runs=(size,pass,awardA,awardB,cost)=>{
    const d=size*(size-1),a=pass*(pass-1),b=2*pass*(size-pass);
    return {size,pass,d,a,b,z:[awardA*a-cost*d,awardB*b-cost*d]};
  };
  const mask=(rows,inclusive)=>rows.reduce((m,r,i)=>m+(r.z.every(v=>inclusive?v>=0:v>0)?2**i:0),0);
  const lists=sizes=> Array.from({length:2**sizes.length},(_,i)=>i);
  let cases;
  function collect(){
    const bins={none:[],one:[],several:[],all:[],boundary:[],reverse:[]};
    for(const [a,d] of [[2,5],[3,5],[3,7],[4,7],[5,8],[5,9],[7,10]])
    for(let k=2;k<=7;k++)
    for(const gap of [1,2])
    for(let va=7;va<=24;va++)
    for(let vb=6;vb<=19;vb++)
    for(let c=2;c<=8;c++){
      const rows=Array.from({length:4},(_,i)=>runs(d*(k+i*gap),a*(k+i*gap),va,vb,c));
      const strict=mask(rows,false), inc=mask(rows,true);
      const n=rows.filter(r=>r.z.every(z=>z>0)).length;
      const v=[a,d,k,gap,va,vb,c];
      const category=["none","one","several","several","all"][n];
      if((va+vb+c+k)%4===0)bins[category].push(v);
      if(inc!==strict)bins.boundary.push(v);
      if(n===1&&(va+vb)%3===0)bins.reverse.push(v);
    }
    return bins;
  }
  E.register({
    type:"t4-wave3-opposing-batch-payoffs",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus:["4.7","4.6"],
    skills:["SL4.7.expected-value","SL4.6.tree"],unknown:"compare-competing-payoffs",representation:"words",
    format:"value",levels:[5],calculator:true,title:"Choose a batch size for two competing payout rules",
    build({rng}){
      cases??=collect();
      const mode=rng.pick(Object.keys(cases)),[a,d,k,gap,va,vb,c]=rng.pick(cases[mode]);
      const rows=Array.from({length:4},(_,i)=>runs(d*(k+i*gap),a*(k+i*gap),va,vb,c));
      const sizes=rows.map(r=>r.size),idx=rng.int(0,3),row=rows[idx];
      const m=mask(rows,mode==="boundary"),grossA=va*row.a,grossB=vb*row.b;
      const text=m=>m===0?"None of the offered sizes":sizes.filter((_,i)=>m&(1<<i)).map(N).join(", ");
      const alternatives=lists(sizes).filter(i=>i!==m);
      const wrong=[];
      for(const q of [mask(rows,false),mask(rows,true),0,15,m^1,m^8,...alternatives])if(q!==m&&!wrong.includes(q))wrong.push(q);
      const alternativesForQuestion=[m,...wrong.slice(0,3)].map(v=>O(String(v),text(v),"For each offered size, compare the two expected payouts independently with the trial cost."));
      const work=rows.map(r=>T`For ${N(r.size)} items, the two expected net gains are ${"$"+fmt.sf(r.z[0]/r.d,3)+"$"} and ${"$"+fmt.sf(r.z[1]/r.d,3)+"$"} credits to three significant figures. Use the exact values to test the rule.`);
      let last=P(mode==="boundary"?"Which offered sizes give a non-negative expected net gain under both rules? Consider the zero boundary carefully.":"Which offered sizes give a strictly positive expected net gain under both rules?",4,
        select(rng,alternativesForQuestion,String(m)),...work,mode==="boundary"?"A zero expected net gain passes a non-negative requirement.":"A zero expected net gain is not a profit.");
      if(mode==="reverse"){
        const max=Math.floor(Math.min(grossA,grossB)/row.d);
        last=P(T`The designer can change the cost. For a batch of ${N(row.size)} items, find the greatest whole number of credits that can be charged while leaving both expected net gains non-negative.`,4,ans.int(max),
          T`At this size, the gross expectations are $\dfrac{${fmt.num(grossA)}}{${fmt.num(row.d)}}$ and $\dfrac{${fmt.num(grossB)}}{${fmt.num(row.d)}}$ credits.`,
          T`A common charge cannot exceed the smaller expectation. Round that value down, giving ${N(max)} credits.`);
      }
      return {params:{mode,a,d,k,gap,va,vb,c,idx},
        stem:T`A quality-control demonstration uses batches of ${sizes.map(N).join(", ")} items. In every batch the fraction that pass inspection is $${fmt.frac(a,d)}$. Two items are selected at random without replacement. Each trial costs ${N(c)} credits. The organiser is comparing two different payout rules: A pays ${N(va)} credits if both items pass, and B pays ${N(vb)} credits if exactly one passes. Otherwise the rule pays nothing. The payout does not include a refund of the cost.`,
        parts:[
          P(T`For a batch of ${N(row.size)} items, find the probability that both selected items pass. Give the exact value.`,2,ans.frac(row.a,row.d),T`Multiply $\dfrac{${row.pass}}{${row.size}}$ by $\dfrac{${row.pass-1}}{${row.size-1}}$; the first passing item is not replaced.`),
          P(T`For that batch, find the exact probability that exactly one selected item passes.`,3,ans.frac(row.b,row.d),T`Count pass–fail and fail–pass. There are $2\times${row.pass}\times(${row.size}-${row.pass})$ successful ordered draws out of $${row.size}\times(${row.size}-1)$.`),
          P("For that batch, find the expected net gain under rule A. Give three significant figures.",2,ans.sf(row.z[0]/row.d,3),T`Multiply the probability of two passes by ${N(va)}, then subtract the trial cost ${N(c)}.`),
          P("For that batch, find the expected net gain under rule B. Give three significant figures.",2,ans.sf(row.z[1]/row.d,3),T`Multiply the probability of exactly one pass by ${N(vb)}, then subtract the same cost.`),
          last,
        ]};
    }
  });
  // Planar envelope of a segment on one side of a horizontal chord.
  const profile=(half,r,major)=>{
    const offset=Math.sqrt(r*r-half*half),minorAngle=2*Math.asin(half/r),
      minorArea=r*r*minorAngle/2-half*offset;
    return {r,major,width:major?2*r:2*half,height:major?r+offset:r-offset,
      area:major?Math.PI*r*r-minorArea:minorArea,arc:r*(major?2*Math.PI-minorAngle:minorAngle),offset};
  };
  const layouts=(half,radii)=>radii.flatMap(r=>[profile(half,r,false),profile(half,r,true)]);
  const fits=(p,H,W,A)=>p.width<=W+1e-10&&p.height<=H+1e-10&&p.area>=A-1e-10;
  let panels;
  function collectPanels(){
    const bins={none:[],minor:[],major:[],several:[],audit:[],reverse:[]};
    for(let half=4;half<=10;half++)
    for(const deltas of [[1,3,5],[2,4,7],[1,4,8],[3,5,8]]){
      const radii=deltas.map(d=>half+d),p=layouts(half,radii);
      for(let H=2;H<=2*radii[2];H++)
      for(let W=2*half;W<=2*radii[2];W+=2)
      for(const A of [half*half/2,half*half,2*half*half,3*half*half,4*half*half]){
        if(p.some(t=>Math.abs(t.area-A)<.08||Math.abs(t.height-H)<.035))continue;
        const eligible=p.filter(t=>fits(t,H,W,A));
        const v={half,radii,H,W,A};
        bins[eligible.length===0?"none":eligible.length>1?"several":eligible[0].major?"major":"minor"].push(v);
        if(eligible.some(t=>t.major)&&p.some(t=>t.major&&t.width>W&&t.height<H&&t.area>A))bins.audit.push(v);
      }
      for(const h of [half-1,half-2,half+1,half+3,half+5])bins.reverse.push({half,radii,h});
    }
    return bins;
  }
  E.register({
    type:"t3-wave3-segment-panel-envelope",home:"aa-sl",notFor:["ai-sl","ai-hl"],syllabus:["3.4","3.2"],
    skills:["SL3.4.sector-area","SL3.4.arc-length","SL3.2.right-side"],unknown:"compare-circular-panel-fit",representation:"words",
    format:"value",levels:[5],calculator:true,title:"Choose a circular panel that fits its frame",
    build({rng}){
      panels??=collectPanels();
      const mode=rng.pick(Object.keys(panels)),{half,radii,H,W,A,h}=rng.pick(panels[mode]);
      const profiles=layouts(half,radii),index=rng.int(0,5),item=profiles[index],kind=item.major?"major":"minor";
      const S=n=>"$"+fmt.sf(n,3)+"$";
      const shape=v=>`${v.major?"Major":"Minor"} panel at radius ${N(v.r)} cm`;
      const chosen=profiles.filter(x=>fits(x,H,W,A));
      const cap=chosen.length?chosen.reduce((b,x)=>x.arc<b.arc?x:b):null;
      const key=x=>x ? String(profiles.indexOf(x)) : "none";
      let last;
      if(mode==="reverse"){
        const rr=(half*half+h*h)/(2*h);
        last=P(T`A separate panel uses the same chord. Its height from the chord to its highest point is ${N(h)} cm. Find its circle's radius to three significant figures.`,4,ans.sf(rr,3),
          T`Write the distance from the centre to the chord as $|r-${h}|$. Pythagoras gives $r^2=${half}^2+(r-${h})^2$ whether the panel is minor or major.`,
          T`Rearrange to $r=\dfrac{${half}^2+${h}^2}{2\times${h}}$, giving ${S(rr)} cm.`);
      }else if(mode==="audit"){
        const fail=profiles.find(t=>t.major&&t.width>W&&t.height<H&&t.area>A);
        last=P(T`A supplier suggests the major panel of radius ${N(fail.r)} cm. Which single requirement does this panel fail?`,4,
          select(rng,[O("width","Maximum width","The major segment includes the full horizontal diameter."),O("height","Maximum height","Compare the exact panel height with the frame height."),O("area","Minimum area","Compare the unrounded panel area with the specified minimum.")],"width"),
          T`This panel is ${S(fail.width)} cm wide, ${S(fail.height)} cm high, and has area ${S(fail.area)} square centimetres. Its maximum width is the only failed requirement.`);
      }else{
        const opts=profiles.slice(0,6).map((p,i)=>O(String(i),shape(p),"Check width, height and area before comparing the curved edges.")).concat(O("none","No offered configuration","Check all three constraints for both panel types."));
        const correct=opts.find(o=>o.value===key(cap));
        const others=opts.filter(o=>o!==correct);
        const shown=[correct];
        while(shown.length<4){const o=rng.pick(others);if(!shown.includes(o))shown.push(o);}
        last=P("Of the offered configurations that fit, which uses the least curved edging? Use unrounded values to test the limits.",4,select(rng,shown,key(cap)),
          ...profiles.map(t=>T`${shape(t)}: width ${S(t.width)}, height ${S(t.height)}, area ${S(t.area)} and curved edge ${S(t.arc)}. ${fits(t,H,W,A)?"It fits.":"It does not fit."}`),
          cap?`${shape(cap)} has the shortest curved edge among the configurations that fit.`:"No offered configuration meets all three conditions.");
      }
      const theta=2*Math.asin(half/item.r);
      return {params:{mode,half,radii,H,W,A,h,index},stem:T`A sign panel is cut from a circle by a horizontal chord of length ${N(2*half)} cm. The panel may be the smaller region (minor segment) or the larger region (major segment). The offered circle radii are ${radii.map(N).join(", ")} cm. Keep the chord horizontal when measuring the panel. The panel width is the distance between its leftmost and rightmost points.`+
        (mode==="reverse"?"":T` The frame can hold a panel at most ${N(W)} cm wide and ${N(H)} cm high. The required area is at least ${N(A)} square centimetres.`),
        parts:[
          P(T`For radius ${N(item.r)} cm, find the smaller angle subtended by the chord at the centre, in radians to three significant figures.`,2,ans.sf(theta,3),T`Halve the chord and use the right triangle to find $\theta=2\arcsin\left(\dfrac{${half}}{${item.r}}\right)$.`),
          P(T`Find the height of the ${kind} segment from the chord to the farthest point of its arc, to three significant figures.`,2,ans.sf(item.height,3),T`The centre is $\sqrt{${item.r}^2-${half}^2}$ cm from the chord. ${item.major?"Add that distance to":"Subtract that distance from"} the radius.`),
          P(T`Find the area of that ${kind} segment to three significant figures.`,3,ans.sf(item.area,3),T`For the minor segment, subtract the triangle of base ${N(2*half)} from the sector: $A=\dfrac{r^2\theta}{2}-${half}\sqrt{r^2-${half}^2}$ where $r=${item.r}$.`,item.major?"Subtract the minor area from the area of the full circle.":"Use the minor area directly."),
          P("Find the length of its curved edge, not including the chord. Give three significant figures.",2,ans.sf(item.arc,3),item.major?T`Use $r(2\pi-\theta)$ with $r=${item.r}$ and the unrounded smaller angle.`:T`Use $r\theta$ with $r=${item.r}$ and the unrounded smaller angle.`),
          last,
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
