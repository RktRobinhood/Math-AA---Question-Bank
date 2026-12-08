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
  const intro="Two beacons fade as a game progresses. The table shows each starting reading and the factor it is multiplied by at the end of every turn. The starting readings are at turn zero.";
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
  const exIntro="Use "+M("n")+" for the number of completed turns.";
  const ratioText=s=>M("\\dfrac{\\text{reading of B}}{\\text{reading of A}}="+fmt.frac(s.b,s.a)+"\\left(\\dfrac{3}{2}\\right)^{n}");
  const firstWork=s=>[
    "Divide the two readings: "+ratioText(s)+".",
    "The ratio exceeds "+M(1)+" when "+M("n>\\dfrac{\\ln\\left("+fmt.frac(s.a,s.b)+"\\right)}{\\ln(1.5)}")+".",
    "The first integer satisfying this is "+M(s.first)+". The ratio increases, so no earlier turn can qualify."
  ];
  register({...core,unknown:"normalize-an-opening-reading",title:"Fading game beacons: normalize a reading",levels:[1],calculator:false,
    build({rng}){const {s,table,params}=setup(rng),[m,k]=couple(aAt(s,0));return {table,params,stem:intro+" The starting reading of A is written as "+M("m\\times10^{k}")+", where "+M("1\\le m<10")+" and "+M("k")+" is an integer.",parts:[
      P("Write down the value of "+M("m")+".",1,ans.dec(m),"Move the decimal point until the coefficient is at least one and less than ten."),
      P("Write down the value of "+M("k")+".",1,ans.int(k),"The starting reading is less than one, so the power of ten is negative: "+amps(aAt(s,0))+".")
    ]};}});
  register({...core,unknown:"compare-two-turn-readings",title:"Fading game beacons: compare readings after two turns",levels:[2],calculator:false,
    skills:[...core.skills,"SL1.1.multiply-divide"],
    build({rng}){const {s,table,params}=setup(rng);const at=aAt(s,2),bt=bAt(s,2);return {table,params,stem:intro,parts:[
      P("Find the reading of A after two turns. Give your answer in standard form.",2,boxed(at),"Multiply the starting reading by one half twice, then write the result as "+amps(at)+"."),
      P("Find the reading of B after two turns. Give your answer in standard form.",2,boxed(bt),"Multiply the starting reading by three quarters twice, then write the result as "+amps(bt)+".")
    ]};}});
  register({...core,unknown:"recover-the-elapsed-turns",title:"Fading game beacons: work backward from a reading",levels:[3],calculator:false,
    syllabus:["1.1","1.5"],skills:[...core.skills,"SL1.1.multiply-divide","SL1.5.integer-exponent-laws"],
    build({rng}){const {s,table,params}=setup(rng);const at=aAt(s,s.back),bt=bAt(s,s.back);return {table,params,stem:intro+" At the end of a turn, the reading of A is "+amps(at)+".",parts:[
      P("Find how many turns have been completed.",3,ans.int(s.back),"Divide the starting reading of A by the observed reading. The starting reading is "+M(2**s.back)+" times the observed reading.",M("2^{n}="+(2**s.back))+", giving "+M("n="+s.back)+"."),
      P("Find the exact reading of B at that turn. Give your answer in standard form.",3,boxed(bt),
        "Apply the other beacon's factor for the same number of turns: "+M(notation(bAt(s,0))+"\\left(\\dfrac{3}{4}\\right)^{"+s.back+"}")+".",
        "In standard form the exact reading is "+amps(bt)+".")
    ]};}});
  const crossing={...core,syllabus:["1.1","1.7","2.9"],skills:[...core.skills,"SL1.1.multiply-divide","SL1.7.solve-with-logs","SL2.9.exp-model"],calculator:true};
  register({...crossing,unknown:"first-turn-with-reversed-order",title:"Fading game beacons: find when the lead changes",levels:[4],
    build({rng}){const {s,table,params}=setup(rng),a=aAt(s,s.first),b=bAt(s,s.first);return {table,params,stem:intro+" "+exIntro,parts:[
      P("Find the first turn at which the reading of B is strictly higher than that of A.",4,ans.int(s.first),...firstWork(s)),
      P("Find the reading of B at that turn. Give your answer to three significant figures in standard form.",2,sci(b,3),
        "Use the number of turns in B's model. As a check, A is about "+amps(Number(a.toPrecision(3)))+" and B is about "+amps(Number(b.toPrecision(3)))+".")
    ]};}});
  register({...crossing,unknown:"overlap-the-detection-window",title:"Fading game beacons: find the playable detection window",levels:[5],
    build({rng}){const {s,cut,table,params}=setup(rng);
      return {table,params,stem:intro+" A beacon is readable only while its reading is at least "+amps(cut)+". "+exIntro,parts:[
        P("Ignoring the readability limit, find the first turn at which B is strictly higher than A.",3,ans.int(s.first),...firstWork(s)),
        P("Find the last turn at which A is still readable.",3,ans.int(s.last),
          "The reading of A decreases every turn. Compare its model against the limit, remembering that a logarithm with base one half reverses the inequality.",
          "At turn "+M(s.last)+" A is "+amps(aAt(s,s.last))+". At the next turn it is "+amps(aAt(s,s.last+1))+", which is below the limit."),
        P("How many completed turns have both beacons readable and B strictly higher than A?",2,ans.int(s.last-s.first+1),
          "Once B is higher than A, it remains higher, so B is also readable whenever A is readable.",
          "Count all integers from "+M(s.first)+" to "+M(s.last)+", including both endpoints.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
