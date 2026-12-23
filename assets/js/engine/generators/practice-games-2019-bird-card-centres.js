/* Original practice family inspired by Wingspan (2019): scores in two toy card collections. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const total=a=>a.reduce((s,x)=>s+x,0), med=a=>{const s=a.slice().sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
  const type="t4-games-2019-bird-card-centres";
  const core={type,home:"ai-sl",syllabus:["4.3"],skills:["SL4.3.mean-median-mode","SL4.3.mean-totals","SL4.3.choose-measure"],representation:"table",format:"value",situationKey:"games-2019-bird-card-centres",calculator:true};
  const names=["Woodland","Wetland","They are equal"];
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
    return {stem:"In a card game, each bird card is worth a number of points. The table shows the points for each card from two habitats.",
      table:{head:["Habitat","Card points"],rows:lists.map((a,i)=>[names[i],a.map(v=>M(String(v))).join(", ")])},params:s};
  }
  const meanWork=(list,i)=>"Add the "+names[i].toLowerCase()+" scores to get "+F(total(list))+". Divide by its "+F(list.length)+" cards: "+M(fmt.frac(total(list),list.length))+".";
  const medWork=(list,i)=>{const a=list.slice().sort((x,y)=>x-y),k=Math.floor(a.length/2);
    return "Put the "+names[i].toLowerCase()+" scores in order: "+M(a.join(", "))+". "+(a.length%2?"Use the middle score, "+F(a[k])+".":"Average the two middle scores, "+F(a[k-1])+" and "+F(a[k])+", to get "+F(med(a))+".");};
  register({...core,unknown:"read-card-mean-and-median",title:"Bird cards: find one mean and one median",levels:[2],build({rng:r}){
    const s=sample(r),[a,b]=s.lists;
    return {...display(s),parts:[
      P("Find the mean number of points per card for the Woodland cards.",2,ans.frac(total(a),a.length),meanWork(a,0)),
      P("Find the median number of points for the Wetland cards.",2,ans.dec(med(b)),medWork(b,1))
    ]};
  }});
  register({...core,unknown:"compare-centres-and-pool",title:"Bird cards: compare by mean and median",levels:[4],build({rng:r}){
    const s=sample(r),[a,b]=s.lists, A=total(a),B=total(b), pooled=A+B,n=a.length+b.length;
    const same=A*b.length===B*a.length;
    return {...display(s),parts:[
      P("Which habitat has the higher mean number of points per card?",2,choose(r,names,cmp(A*b.length,B*a.length)),meanWork(a,0),meanWork(b,1)),
      P("Which habitat has the higher median number of points?",2,choose(r,names,cmp(med(a),med(b))),medWork(a,0),medWork(b,1)),
      P("Find the mean number of points per card for all the cards together.",2,ans.frac(pooled,n),"There are "+F(pooled)+" points in total on "+F(n)+" cards.",M(fmt.frac(pooled,n))+" points per card."),
      P("A player finds the mean of the two habitat means. Is this equal to the mean for all the cards together?",1,choose(r,["Yes, the two habitat means are equal.","Yes, the two habitats contain the same number of cards.","No, the habitats have different numbers of cards and different means."],same?0:2),
        "The mean for all the cards gives each card equal weight, not each habitat.",same?"The two habitat means are equal, so the mean for all the cards has the same value.":"The habitats have different numbers of cards and different means, so the mean of the two means is not the mean for all the cards.")
    ]};
  }});
})(typeof window==="undefined"?globalThis:window);
