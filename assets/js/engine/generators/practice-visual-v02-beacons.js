/* V02: scientific notation, inverse powers and overlapping detection windows. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", F=(a,b)=>M(fmt.frac(a,b));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-v02-fading-beacons", core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["1.1"],
    skills:["SL1.1.convert","SL1.1.context"],representation:"table",format:"value",situationKey:"paired-beacons"};
  const aAt=(s,t)=>s.a*s.unit/2**t;
  const bAt=(s,t)=>s.b*s.unit*(3/4)**t;
  const couple=(x)=>{const k=Math.floor(Math.log10(x)+1e-10);return [Number((x/10**k).toPrecision(10)),k];};
  const notation=x=>{const [m,k]=couple(x);return fmt.num(m)+"\\times10^{"+k+"}";};
  const amps=x=>M(notation(x));
  const boxed=(x)=>ans.dec(x,{display:amps(x)});
  const sci=(x,digits)=>ans.sf(x,digits,{display:amps(Number(x.toPrecision(digits)))});
  const intro="In a game, two beacons, A and B, become less bright. The table shows the starting brightness of each beacon and the factor by which its brightness is multiplied at the end of every turn.";
  function setup(rng){
    const r=rng.pick([4,6,8,10,12]),b=rng.pick([4,6,9]),a=b*r,e=rng.int(4,6),unit=10**(-e),back=rng.pick([2,3]),duration=rng.int(1,3);
    let first=0;while(a*2**first>=b*3**first)first++;
    const last=first+duration-1;
    const s={a,b,e,unit,back,first,last};
    const cut=(3/4)*aAt(s,last);
    const table={head:["Quantity","Value"],rows:[
      ["A start",M(fmt.num(a*unit))],["A factor",F(1,2)],
      ["B start",M(fmt.num(b*unit))],["B factor",F(3,4)]]};
    return {s,cut,table,params:{a,b,e,back,duration,cut}};
  }
  const exIntro="Let "+M("n")+" be the number of completed turns.";
  const ratioText=s=>M("\\dfrac{\\text{brightness of B}}{\\text{brightness of A}}="+fmt.frac(s.b,s.a)+"\\left(\\dfrac{3}{2}\\right)^{n}");
  const firstWork=s=>[
    "Divide the two values: "+ratioText(s)+".",
    "The ratio exceeds "+M(1)+" when "+M("n>\\dfrac{\\ln\\left("+fmt.frac(s.a,s.b)+"\\right)}{\\ln(1.5)}")+".",
    "The first integer satisfying this is "+M(s.first)+". The ratio increases with "+M("n")+", so no smaller value works."
  ];
  register({...core,unknown:"normalize-an-opening-reading",title:"Fading game beacons: write a value in standard form",levels:[1],calculator:false,
    build({rng}){const {s,table,params}=setup(rng),[m,k]=couple(aAt(s,0));return {table,params,stem:intro+" The starting brightness of A is written as "+M("m\\times10^{k}")+", where "+M("1\\le m<10")+" and "+M("k")+" is an integer.",parts:[
      P("Write down the value of "+M("m")+".",1,ans.dec(m),"Move the decimal point until the coefficient is at least one and less than ten."),
      P("Write down the value of "+M("k")+".",1,ans.int(k),"The starting brightness is less than one, so the power of ten is negative: "+amps(aAt(s,0))+".")
    ]};}});
  register({...core,unknown:"compare-two-turn-readings",title:"Fading game beacons: compare the brightness after two turns",levels:[2],calculator:false,
    skills:[...core.skills,"SL1.1.multiply-divide"],
    build({rng}){const {s,table,params}=setup(rng);const at=aAt(s,2),bt=bAt(s,2);return {table,params,stem:intro,parts:[
      P("Find the brightness of A after two turns. Give your answer in standard form.",2,boxed(at),"Multiply the starting brightness by one half twice, then write the result as "+amps(at)+"."),
      P("Find the brightness of B after two turns. Give your answer in standard form.",2,boxed(bt),"Multiply the starting brightness by three quarters twice, then write the result as "+amps(bt)+".")
    ]};}});
  register({...core,unknown:"recover-the-elapsed-turns",title:"Fading game beacons: find the number of turns",levels:[3],calculator:false,
    syllabus:["1.1","1.5"],skills:[...core.skills,"SL1.1.multiply-divide","SL1.5.integer-exponent-laws"],
    build({rng}){const {s,table,params}=setup(rng);const at=aAt(s,s.back),bt=bAt(s,s.back);return {table,params,stem:intro+" At the end of one of the turns, the brightness of A is "+amps(at)+".",parts:[
      P("Find the number of turns that have been completed.",3,ans.int(s.back),"Divide the starting brightness of A by the given brightness. The starting brightness is "+M(2**s.back)+" times the given brightness.",M("2^{n}="+(2**s.back))+", giving "+M("n="+s.back)+"."),
      P("Find the exact brightness of B at the same time. Give your answer in standard form.",3,boxed(bt),
        "Apply the other beacon's factor for the same number of turns: "+M(notation(bAt(s,0))+"\\left(\\dfrac{3}{4}\\right)^{"+s.back+"}")+".",
        "In standard form, the exact brightness is "+amps(bt)+".")
    ]};}});
  const crossing={...core,syllabus:["1.1","1.7","2.9"],skills:[...core.skills,"SL1.1.multiply-divide","SL1.7.solve-with-logs","SL2.9.exp-model"],calculator:true};
  register({...crossing,unknown:"first-turn-with-reversed-order",title:"Fading game beacons: find when B becomes brighter",levels:[4],
    build({rng}){const {s,table,params}=setup(rng),a=aAt(s,s.first),b=bAt(s,s.first);return {table,params,stem:intro+" "+exIntro,parts:[
      P("Find the least value of "+M("n")+" for which B is brighter than A.",4,ans.int(s.first),...firstWork(s)),
      P("Find the brightness of B for this value of "+M("n")+". Give your answer in standard form, to three significant figures.",2,sci(b,3),
        "Use this value of "+M("n")+" in the model for B. As a check, A is about "+amps(Number(a.toPrecision(3)))+" and B is about "+amps(Number(b.toPrecision(3)))+".")
    ]};}});
  register({...crossing,unknown:"overlap-the-detection-window",title:"Fading game beacons: find when both are visible",levels:[5],
    build({rng}){const {s,cut,table,params}=setup(rng);
      return {table,params,stem:intro+" A beacon is visible only when its brightness is at least "+amps(cut)+". "+exIntro,parts:[
        P("Ignoring whether the beacons are visible, find the least value of "+M("n")+" for which B is brighter than A.",3,ans.int(s.first),...firstWork(s)),
        P("Find the greatest value of "+M("n")+" for which A is visible.",3,ans.int(s.last),
          "The brightness of A decreases every turn. Set the model for A greater than or equal to the limit. Taking a logarithm with base one half reverses the inequality.",
          "When "+M("n="+s.last)+", the brightness of A is "+amps(aAt(s,s.last))+". One turn later it is "+amps(aAt(s,s.last+1))+", which is below the limit."),
        P("Find the number of values of "+M("n")+" for which both beacons are visible and B is brighter than A.",2,ans.int(s.last-s.first+1),
          "Once B is brighter than A, it remains brighter. For these values of "+M("n")+", B is visible whenever A is visible.",
          "Count all integers from "+M(s.first)+" to "+M(s.last)+", including both endpoints.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
