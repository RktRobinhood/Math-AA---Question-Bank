/* Menu keys and fields match the existing Calculator Skills PDF/CDF lessons.
   The numerical result uses their shared BinomialTest distribution engine. */
(() => {
 'use strict';
 const menu=[
  ['2: Number','3: Algebra','4: Calculus','5: Probability','6: Statistics'],
  ['1: Factorial','2: Permutations','3: Combinations','4: Random','5: Distributions'],
  ['D: Binomial Pdf','E: Binomial Cdf','F: Inverse Binomial']
 ];
 const fields=cdf=>['Num Trials','Probability of Success',...(cdf?['Lower Bound','Upper Bound']:['X Value'])];
 const initial=cfg=>({page:'idle',cdf:cfg.cdf,menu:0,field:0,values:Array(cfg.cdf?4:3).fill('')});
 function step(old,key){
  const s={...old,values:old.values.slice()};
  if(key==='menu')return {...s,page:'menu',menu:0};
  if(s.page==='menu'){
   if(s.menu<2&&key==='5')return {...s,menu:s.menu+1};
   if(s.menu===2&&key===(s.cdf?'e':'d'))return {...s,page:'wizard',field:0};
   return s;
  }
  if(s.page==='wizard'){
   if(key==='tab')return {...s,field:Math.min(s.field+1,s.values.length-1)};
   if(/^\d$/.test(key)||key==='dot'){s.values[s.field]+=key==='dot'?'.':key;return s;}
   if(key==='enter'){
    const [n,p,lo,end]=s.values.map(Number),hi=s.cdf?end:lo;
    if(s.values.some(x=>x===''||x==='.')||!Number.isInteger(hi))return s;
    const value=window.BinomialTest.mass(n,p,lo,hi);
    const command=(s.cdf?'binomCdf':'binomPdf')+'('+s.values.join(',')+')';
    return {...s,page:'entry',value,command};
   }
  }
  if(s.page==='entry'&&key==='enter')return {...s,page:'result'};
  return s;
 }
 window.ExplainerDistributionReplay=Object.freeze({menu,fields,initial,step});
})();
