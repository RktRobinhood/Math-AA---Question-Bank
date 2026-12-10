/* Original practice family inspired by Wingspan (2019): scores in two toy card collections. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const total=a=>a.reduce((s,x)=>s+x,0), med=a=>{const s=a.slice().sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
  const type="t4-games-2019-bird-card-centres";
  const core={type,home:"ai-sl",syllabus:["4.3"],skills:["SL4.3.mean-median-mode","SL4.3.mean-totals","SL4.3.choose-measure"],representation:"table",format:"value",situationKey:"games-2019-bird-card-centres",calculator:true};
  const names=["Woodland","Wetland","Tie"];
  const cmp=(a,b)=>a>b?0:a<b?1:2;
  const choose=(r,items,right)=>ans.choice(r,{text:items[right],value:right},items.flatMap((text,i)=>i===right?[]:[{text,value:i}]));
  function sample(r){
    const n=r.pick([3,5,7]), k=r.pick([4,6,8]), m=r.int(6,15), gap=r.pick([0,2,3,4]), centre=m+gap, half=(n-1)/2;
    const low=Array.from({length:half},()=>m-r.int(2,5));
    const a=low.concat(Array(half).fill(m));
    const delta=r.pick([-3,-2,-1,0,1,2,3,4]);
    a.push(n*centre+delta-total(a));
    const offsets=Array.from({length:k/2},()=>r.int(0,4)); if(!offsets.some(Boolean)) offsets[0]=1;
    const b=offsets.flatMap(d=>[centre-d,centre+d]);
    const lists=(r.bool()?[a,b]:[b,a]).map(x=>r.shuffle(x));
    return {lists};
  }
  function display(s){
    const {lists}=s;
    return {stem:"In an original bird-card scoring activity, each card earns the listed points. Each row is a habitat collection. Every card counts once.",
      table:{head:["Habitat","Card points"],rows:lists.map((a,i)=>[names[i],a.map(v=>M(String(v))).join(", ")])},params:s};
  }
  const meanWork=(list,i)=>"Add the "+names[i].toLowerCase()+" scores to get "+F(total(list))+". Divide by its "+F(list.length)+" cards: "+M(fmt.frac(total(list),list.length))+".";
  const medWork=(list,i)=>{const a=list.slice().sort((x,y)=>x-y),k=Math.floor(a.length/2);
    return "Put the "+names[i].toLowerCase()+" scores in order: "+M(a.join(", "))+". "+(a.length%2?"Use the middle score, "+F(a[k])+".":"Average the two middle scores, "+F(a[k-1])+" and "+F(a[k])+", to get "+F(med(a))+".");};
  register({...core,unknown:"read-card-mean-and-median",title:"Bird cards: find one mean and one median",levels:[2],build({rng:r}){
    const s=sample(r),[a,b]=s.lists;
    return {...display(s),parts:[
      P("Find the mean points per Woodland card.",2,ans.frac(total(a),a.length),meanWork(a,0)),
      P("Find the median points per Wetland card.",2,ans.dec(med(b)),medWork(b,1))
    ]};
  }});
  register({...core,unknown:"compare-centres-and-pool",title:"Bird cards: compare by mean and median",levels:[4],build({rng:r}){
    const s=sample(r),[a,b]=s.lists, A=total(a),B=total(b), pooled=A+B,n=a.length+b.length;
    const same=A*b.length===B*a.length;
    return {...display(s),parts:[
      P("Which habitat has the higher mean points per card?",2,choose(r,names,cmp(A*b.length,B*a.length)),meanWork(a,0),meanWork(b,1)),
      P("Which habitat has the higher median points per card?",2,choose(r,names,cmp(med(a),med(b))),medWork(a,0),medWork(b,1)),
      P("Find the mean points per card if all cards form one collection.",2,ans.frac(pooled,n),"The combined collection has "+F(pooled)+" points from "+F(n)+" cards.",M(fmt.frac(pooled,n))+" points per card."),
      P("A player gives equal weight to the two habitat means. Does that give the combined mean?",1,choose(r,["Yes, the two habitat means are equal.","Yes, the two habitats contain the same number of cards.","No, the habitats have different sizes and different means."],same?0:2),
        "The combined mean gives each card equal weight, not each habitat.",same?"The habitat means coincide, so any weighted average gives that same value.":"The habitats have different card counts and different means, so an equal average of their means is not the card-level mean.")
    ]};
  }});
})(typeof window==="undefined"?globalThis:window);
