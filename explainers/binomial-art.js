/* Show where binomial coefficients come from before drawing Pascal rows. */
(() => {
 'use strict';
 const pen={
  1:'M1 3l3-3v11m-3 0h6',2:'M0 3q4-6 7-1q1 3-7 9h8',3:'M0 1q8-2 7 3q0 2-4 2q6-1 5 4q-3 3-8 1',
  4:'M6 0L0 7h8M6 2v10',6:'M7 1C3-3 0 2 0 7c0 6 8 7 8 2c0-4-5-4-8-1'
 };
 const ink={
  a:['M8 6.3C6 3.9 1.8 5.7 1.5 9.5C1.1 13.1 4.5 14.1 7.7 10.7','M8.3 5.4Q7.1 10.7 8.2 13.2'],
  b:['M2.5 1Q1.6 8.3 1.8 12.7','M1.9 9.5C5.8 3.3 9.6 5.3 8.5 9.9Q7.2 13.8 1.8 12.7'],
  '+':['M1.4 8.2L10.2 8.1','M5.9 3.7L5.6 12.7'],
  '(':['M5.2 1.5Q.4 8.2 4.8 15.1'],
  ')':['M1.1 1.5Q5.9 8.2 1.5 15.1'],
  2:[pen[2]]
 };
 function threeChoices(image,{svg,trace,clamp,reduced}){
   image.setAttribute('viewBox','0 0 220 119');
   image.dataset.visual='binomial-three-choices';
   const blue='#284e69',rust='#a04b22';
   const path=(parent,d,color,transform)=>{
     const p=svg('path',{d,class:'exp-scale-axis'});
     if(color)p.style.stroke=color;
     if(transform)p.setAttribute('transform',transform);
     parent.append(p);return p;
   };
   const letter=(parent,value,x,y,scale=1,color=blue)=>ink[value].map(d=>
     path(parent,d,color,'translate('+x+' '+y+') scale('+scale+')'));
   const tracks=[];
   const cue=(start,duration,paths)=>tracks.push([start,duration,trace(paths)]);
   const bColor=rust, cols=[26,74,122], groups=[];
   // Each column belongs to one fixed bracket. The highlighted b shifts a
   // column each time, so the three products cannot be mistaken for one pick.
   for(const [column,x] of cols.entries()){
     const factor=svg('g',{'data-binomial-bracket':column+1});image.append(factor);
     groups.push(...['(','a','+','b',')'].flatMap((glyph,i)=>
       letter(factor,glyph,x-17+[0,6,14,24,33][i],8,.86)));
   }
   cue(.45,3.35,groups);
   for(const [i,picks] of ['baa','aba','aab'].entries()){
     const y=44+27*i, row=svg('g',{'data-binomial-case':picks,'data-binomial-b':i+1});
     image.append(row);
     const choicePaths=Array.from(picks,(glyph,j)=>letter(row,glyph,cols[j]-6,y-9,1.08,glyph==='b'?bColor:blue)).flat();
     const cx=cols[i]-1;
     choicePaths.push(path(row,'M'+(cx-5)+' '+(y+8)+'q5 1 11-1',bColor));
     cue([3.8,9.1,11.1][i],[2.5,1.65,1.65][i],choicePaths);
     const term=svg('g',{'data-binomial-term':'a²b'});row.append(term);
     cue(12.8+i*1.02,1.45,[path(term,'M150 '+y+'h23m-4-3l4 3-4 3',blue),
       ...letter(term,'a',182,y-8,1.08),...letter(term,'2',191,y-12,.68),...letter(term,'b',198,y-8,1.08)]);
   }
   const brace=svg('g',{'data-binomial-group':'three-equal-terms'});image.append(brace);
   cue(16.2,1.8,[path(brace,'M210 36q6 0 6 8v17q0 7 3 10q-3 3-3 10v17q0 8-6 8',rust)]);
   return sec=>tracks.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 function draw(type,image,helpers){
   if(type==='binomial-three-choices')return threeChoices(image,helpers);
   if(type!=='pascal-rows')return null;
   const {svg,trace,clamp,reduced}=helpers;
   image.setAttribute('viewBox','0 0 220 122');
   const rows=[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]].map((row,i)=>{
      const paths=row.map((n,j)=>{
        const x=108-15*i+30*j,y=8+22*i;
        const p=svg('path',{d:pen[n],transform:'translate('+x+' '+y+')',class:i===4?'exp-scale-axis':'exp-orbit-loop'});
        image.append(p);return p;
      });
      return trace(paths);
   });
   return sec=>rows.forEach((g,i)=>g.draw(reduced()?1:clamp((sec-(4+i*4))/3)));
 }
 window.ExplainerBinomialArt=Object.freeze({draw});
})();
