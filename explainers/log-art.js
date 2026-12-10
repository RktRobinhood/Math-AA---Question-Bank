/* Four drawn lift floors show that the exponent counts steps. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='logarithm-lift')return null;
  image.setAttribute('viewBox','0 0 220 130');
  const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
  const frame=trace([add('M104 108V15H142V108'),add('M23 108H193M23 82H193M23 56H193M23 30H193','exp-orbit-loop')]);
  const drawLabels=[];
  for(let i=0;i<4;i++){
    const y=105-i*26, digits=[add('M35 '+(y-8)+'l3 -4v11m-3 0h6')];
    for(let j=0;j<i;j++){
      const x=45+j*9;digits.push(add('M'+x+' '+(y-10)+'c-5 0-5 10 0 10s5-10 0-10'));
    }
    drawLabels.push(trace(digits));
  }
  const car=svg('g');image.append(car);
  car.append(svg('path',{class:'exp-scale-axis',d:'M109 107v-18h28v18zM123 89v18'}));
  return sec=>{
    frame.draw(reduced()?1:clamp(sec/4));
    let floors=0;
    for(let i=0;i<4;i++){
      const f=reduced()?1:clamp((sec-(3+i*4))/2.2);drawLabels[i].draw(f);
      if(i)floors+=f;
    }
    car.style.visibility=reduced()||sec>=3?'visible':'hidden';
    car.setAttribute('transform','translate(0 '+(-26*floors)+')');
  };
 }
 window.ExplainerLogArt=Object.freeze({draw});
})();
