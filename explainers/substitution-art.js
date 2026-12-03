(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='calc-substitution-rename')return null;
  image.setAttribute('viewBox','0 0 280 126');
  const renders=[], blue='#356c84',purple='#72559c',green='#39795f';
  const ink=(path,color,start,seconds=4)=>{
   const node=svg('path',{d:path,class:'exp-scale-axis'});node.style.stroke=color;node.style.strokeWidth='2';
   image.append(node);const stroke=trace([node]);renders.push(t=>stroke.draw(clamp((t-start)/seconds)));
  };
  const label=(x,y,value,color,start,size=14)=>{
   const node=svg('text',{x,y,'text-anchor':'middle'});node.textContent=value;
   node.style.fill=color;node.style.fontSize=size+'px';image.append(node);renders.push(t=>node.setAttribute('opacity',clamp(t-start)));
  };
  ink('M12 15H129Q134 15 134 20V73Q134 78 129 78H12Q7 78 7 73V20Q7 15 12 15Z',blue,0.8);
  ink('M55 32H115V64H55Z',purple,4.7);
  label(86,53,'g(x)',purple,8);
  label(30,53,'f',blue,8);
  ink('M143 48H165M159 43L165 48L159 53',purple,9.3);
  ink('M177 15H264Q269 15 269 20V73Q269 78 264 78H177Q172 78 172 73V20Q172 15 177 15Z',blue,12.3);
  label(197,53,'f',blue,14);
  ink('M221 32H254V64H221Z',purple,15);
  label(238,53,'u',purple,18);
  label(86,108,'g′(x) dx',green,18);
  ink('M124 103H203M197 98L203 103L197 108',green,19.5);
  label(238,108,'du',green,22);
  return t=>renders.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerSubstitutionArt=Object.freeze({draw});
})();
