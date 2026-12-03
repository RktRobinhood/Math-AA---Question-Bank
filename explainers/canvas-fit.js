/* Fit visible content, not a crop. Keep the playback frame and controls stable. */
(() => {
 'use strict';
 const board=document.getElementById('exp-board'), stage=document.getElementById('exp-stage');
 function fit(){
   if(!board.clientWidth||!board.clientHeight)return;
   const box=getComputedStyle(board);
   const usable=board.clientHeight-parseFloat(box.paddingTop)-parseFloat(box.paddingBottom);
   // Measure the actual KaTeX after it lays out. Preserve MathML and the pen paths.
   // Narrow formulas individually before changing the scale of the whole board.
   stage.style.setProperty('--exp-usable-height',usable+'px');
   stage.style.zoom='1';
   for(const row of stage.querySelectorAll('.exp-math')){
     const expression=row.querySelector(':scope > .katex');
     if(!expression)continue;
     expression.style.zoom='1';
     expression.classList.remove('exp-fit-wrap');
     const width=expression.getBoundingClientRect().width, space=row.clientWidth-3;
     if(width<=space||space<=0)continue;
     // Keep a short formula together. On very narrow boards, let KaTeX
     // wrap between its semantic groups instead of making the whole line tiny.
     if(space/width>=.8)expression.style.zoom=String(space/width);
     else{
       expression.classList.add('exp-fit-wrap');
       const widest=Math.max(0,...Array.from(expression.querySelectorAll('.katex-html > .base'),part=>part.getBoundingClientRect().width));
       if(widest>space)expression.style.zoom=String(space/widest);
     }
   }
   // CSS zoom can reflow a wrapped heading or formula. Measure again after
   // scaling rather than assuming the first unscaled height stays proportional.
   let scale=1;
   if(usable>0)for(let pass=0;pass<4;pass++){
     const height=stage.getBoundingClientRect().height;
     if(height<=usable)break;
     scale*=usable/(height+1);
     stage.style.zoom=String(scale);
   }
 }
 // Fit before the new image paints: no transient clipped first frame on a seek.
 new ResizeObserver(fit).observe(board);
 new MutationObserver(fit).observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-framing']});
 document.fonts?.ready.then(fit);
})();
