/* Original practice family inspired by Among Us (2020): comparing observational success rates. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-games-2020-team-log-rates";
  const core={type,home:"ai-sl",syllabus:["4.1","4.6"],skills:["SL4.1.bias-reliability","SL4.6.conditional-diagram"],representation:"table",format:"value",situationKey:"games-2020-team-log-rates",calculator:true};
  const options=["Voice","Text","Tie"], cmp=(a,b)=>a>b?0:a<b?1:2;
  const choose=(r,items,right)=>ans.choice(r,{text:items[right],value:right},items.flatMap((text,i)=>i===right?[]:[{text,value:i}]));
  // Each char-room group has 10 q rounds and p q successes, where p is a rate in tenths.
  // Cache only allocations satisfying the requested within-map and pooled order.
  const pools=[[],[],[]];
  for(let low=1;low<=4;low++)for(let high=low+3;high<=8;high++)for(let g=1;g<=2;g++)
  for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++)for(let d=1;d<=5;d++){
    const P=((high+g)*a+(low+g)*b)*(c+d), Q=(high*c+low*d)*(a+b);
    if(a*d===b*c || high+g===10) continue;
    pools[cmp(P,Q)].push([a,b,c,d,high,low,g]);
  }
  function sample(r){
    const [a,b,c,d,high,low,g]=r.pick(pools[r.int(0,2)]);
    const groups=[[[a*(high+g),a*10],[b*(low+g),b*10]],[[c*high,c*10],[d*low,d*10]]];
    if(r.bool()) groups.reverse();
    const map=r.int(0,1),method=r.int(0,1);
    return {groups,map,method};
  }
  const loc=["small maps","large maps"];
  function display(s){
    const {groups}=s;
    return {stem:"A club logs rounds in a team game. A round is successful if the team finishes all its tasks before time runs out. The teams chose whether to use voice or text chat; no method was assigned. Each entry shows successful rounds out of total rounds.",
      table:{head:["Map size","Voice","Text"],rows:loc.map((name,i)=>[i===0?"Small":"Large",...groups.map(g=>M(g[i][0])+" of "+M(g[i][1]))])},params:s};
  }
  const pair=(group)=>group.reduce(([p,n],[a,b])=>[p+a,n+b],[0,0]);
  const rate=(g)=>M(fmt.frac(g[0],g[1]));
  const rateWork=(name,g)=>name+": divide "+F(g[0])+" successful rounds by "+F(g[1])+" rounds: "+rate(g)+".";
  register({...core,syllabus:["4.6"],skills:["SL4.6.conditional-diagram"],unknown:"rate-for-one-group-versus-all-maps",title:"Team log: find a map rate and a pooled rate",levels:[2],build({rng:r}){
    const s=sample(r),g=s.groups[s.method],one=g[s.map],pooled=pair(g),name=options[s.method];
    return {...display(s),parts:[
      P("A recorded "+name.toLowerCase()+" round on "+loc[s.map]+" is picked at random. Find the probability it was successful.",2,ans.frac(...one),rateWork(name+" on "+loc[s.map],one)),
      P("A recorded "+name.toLowerCase()+" round on a map of either size is picked at random. Find the probability it was successful.",2,ans.frac(...pooled),
        "Across both map sizes, add the numbers of successful rounds and add the numbers of rounds separately.",rateWork(name+" across both sizes",pooled))
    ]};
  }});
  register({...core,unknown:"audit-within-map-and-pooled-rates",title:"Team log: explain a change of ranking",levels:[5],build({rng:r}){
    const s=sample(r),[v,t]=s.groups, vP=pair(v),tP=pair(t), compare=(a,b)=>cmp(a[0]*b[1],b[0]*a[1]);
    const within=compare(v[0],t[0]), overall=compare(vP,tP), target=s.method?s.groups[1]:s.groups[0], [a,b]=target;
    const equalNumer=a[0]*b[1]+b[0]*a[1],equalDenom=2*a[1]*b[1];
    return {...display(s),parts:[
      P("Which chat method, if either, has the higher recorded success rate in both map sizes when compared separately?",2,choose(r,["Voice","Text","Neither"],within),
        rateWork("Voice, small",v[0]),rateWork("Text, small",t[0]),rateWork("Voice, large",v[1]),rateWork("Text, large",t[1]),options[within]+" leads within each map size."),
      P("Which has the higher success rate when all recorded rounds for each method are pooled?",3,choose(r,options,overall),
        "Pool successes and totals separately for each chat method.",rateWork("Voice",vP),rateWork("Text",tP), overall===2?"The pooled rates tie.":options[overall]+" leads after pooling.",
        "A method's pooled rate weights each map size by the number of its rounds on that size.","Other factors could differ between teams or rounds. Teams chose their own method, so the records do not establish a causal effect."),
      P("For "+options[s.method].toLowerCase()+" chat, find the estimated success probability in a model that chooses each map size with probability one half and uses that size's recorded rate.",3,ans.frac(equalNumer,equalDenom),
        "Weight the rates by the model probabilities, not by the number of rounds in the records.",M("\\tfrac12\\left("+fmt.frac(...a)+"+"+fmt.frac(...b)+"\\right)="+fmt.frac(equalNumer,equalDenom))+".")
    ]};
  }});
})(typeof window==="undefined"?globalThis:window);
