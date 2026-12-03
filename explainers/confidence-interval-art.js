/* Each row is an interval from a separate sample; the fixed population mean does not move. */
(() => {
 'use strict';
 const margin=40, intervals=[111,85,119,145,98,165,103,116].map(c=>[c-margin,c+margin]);
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='ci-repeated-sampling')return null;
   image.setAttribute('viewBox','0 0 220 119');
   const meanX=115, add=(tag,attrs,text)=>{const n=svg(tag,attrs);if(text)n.textContent=text;image.append(n);return n;};
   const mean=add('path',{d:`M${meanX} 18V116`,class:'exp-orbit-loop'});
   const label=add('text',{x:meanX,y:13,class:'exp-scale-label'},'μ');
   const specs=intervals.map(([low,high],i)=>{
     const y=25+i*12.5, center=(low+high)/2, miss=low>meanX||high<meanX;
     const marker=miss?'#b85023':'#397286', stroke=`stroke:${marker};stroke-width:${miss?2.45:1.55};stroke-linecap:round`;
     const span=add('path',{d:`M${low} ${y}H${high}`,class:'exp-scale-axis',style:stroke});
     const ends=add('path',{d:`M${low} ${y-2.6}v5.2m${high-low} -5.2v5.2`,class:'exp-scale-axis',style:stroke});
     const dot=add('circle',{cx:center,cy:y,r:2.55,fill:marker});
     return {span:trace([span]), ends, dot, i};
   });
   return s=>{
     const animate=!reduced(), fraction=(a,b)=>animate?clamp((s-a)/b):1, fade=(n,p)=>{n.style.opacity=String(p)};
     const highlight=fraction(1,2.4);fade(mean,highlight);fade(label,highlight);
     for(const {span,ends,dot,i} of specs){
       const at=i<5?2.7+i*2.15:14+(i-5)*1.12;
       span.draw(fraction(at,1.3));fade(ends,fraction(at+1.15,.42));fade(dot,fraction(at+.65,.38));
     }
   };
 }
 window.ExplainerConfidenceIntervalArt=Object.freeze({draw});
})();
