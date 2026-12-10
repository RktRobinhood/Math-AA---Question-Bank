/* Menu keys and fields match the existing Calculator Skills PDF/CDF lessons.
   The numerical result uses their shared BinomialTest distribution engine. */
(() => {
 'use strict';
 const menu=[
  ['2: Number','3: Algebra','4: Calculus','5: Probability','6: Statistics'],
  ['1: Factorial','2: Permutations','3: Combinations','4: Random','5: Distributions'],
  ['D: Binomial Pdf','E: Binomial Cdf','F: Inverse Binomial']
 ];
 const isNormal=s=>s.kind==='normal-distribution';
 const fields=s=>isNormal(s)
   ? s.inverse?['Area','μ','σ']:['Lower Bound','Upper Bound','μ','σ']
   : ['Num Trials','Probability of Success',...(s.cdf?['Lower Bound','Upper Bound']:['X Value'])];
 const title=s=>isNormal(s)?s.inverse?'Inverse Normal':'Normal Cdf':s.cdf?'Binomial Cdf':'Binomial Pdf';
 const shelves=s=>s.menu===2&&isNormal(s)?['1: Normal Pdf','2: Normal Cdf','3: Inverse Normal','4: t Pdf','5: t Cdf']:menu[s.menu];
 const chosen=s=>s.menu===0?3:s.menu===1?4:isNormal(s)?s.inverse?2:1:s.cdf?1:0;
 const initial=cfg=>{
  const s={page:'idle',kind:cfg.kind,cdf:cfg.cdf,inverse:cfg.inverse,menu:0,field:0};
  return {...s,values:Array(fields(s).length).fill('')};
 };
 function step(old,key){
  const s={...old,values:old.values.slice()};
  if(key==='menu')return {...s,page:'menu',menu:0};
  if(s.page==='menu'){
   if(s.menu<2&&key==='5')return {...s,menu:s.menu+1};
   if(s.menu===2&&key===(isNormal(s)?s.inverse?'3':'2':s.cdf?'e':'d'))return {...s,page:'wizard',field:0};
   return s;
  }
  if(s.page==='wizard'){
   if(key==='tab')return {...s,field:Math.min(s.field+1,s.values.length-1)};
   if(/^\d$/.test(key)||key==='dot'){s.values[s.field]+=key==='dot'?'.':key;return s;}
   if(key==='enter'){
    if(s.values.some(x=>x===''||x==='.'))return s;
    if(isNormal(s)){
     const [a,b,c,d]=s.values.map(Number);
     const value=s.inverse?window.NspireInverseNormal.cutoff({area:a,mean:b,sd:c})
       :window.NspireNormal.normalMass({lower:a,upper:b,mean:c,sd:d});
     const command=(s.inverse?'invNorm':'normCdf')+'('+s.values.join(',')+')';
     return {...s,page:'entry',value,command};
    }
    const [n,p,lo,end]=s.values.map(Number),hi=s.cdf?end:lo;
    if(!Number.isInteger(hi))return s;
    const value=window.BinomialTest.mass(n,p,lo,hi);
    const command=(s.cdf?'binomCdf':'binomPdf')+'('+s.values.join(',')+')';
    return {...s,page:'entry',value,command};
   }
  }
  if(s.page==='entry'&&key==='enter')return {...s,page:'result'};
  return s;
 }
 window.ExplainerDistributionReplay=Object.freeze({shelves,chosen,title,fields,initial,step});
})();
