(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('stats-validity-'))return null;
  const scene=type.slice('stats-validity-'.length), blue='#356c84', purple='#6f5495', brown='#995c19', neutral='#706968';
  image.setAttribute('viewBox','0 0 220 112');
  const animated=[], revealed=[];
  function ink(d,c,start,duration){
   const el=svg('path',{d,class:'exp-scale-axis'});el.style.stroke=c;image.append(el);animated.push([start,duration,trace([el])]);
  }
  function show(el,start,end=Infinity){image.append(el);revealed.push([el,start,end]);}
  function dot(x,y,c,start){
   show(svg('circle',{cx:x,cy:y,r:3.3,fill:c,'data-validity-point':''}),start);
  }
  function label(x,y,s,c,start,end){
   const el=svg('text',{x,y});el.textContent=s;el.style.fill=c;show(el,start,end);
  }
  const axes=()=>ink('M17 51H206M24 13V95',neutral,1,3);
  if(scene==='hook'){
   label(60,43,'Hours you',neutral,2);
   label(117,43,'diligently',brown,3);
   label(164,43,'study?',neutral,4);
   ink('M94 39L141 39',brown,6,2);
   label(110,75,'Hours you study?',blue,11);
   ink('M72 81H148',blue,14,3);
  }else if(scene==='holdout-hook'||scene==='holdout-reveal'){
   const reveal=scene==='holdout-reveal', L=x=>3.5*x-2, Q=x=>1.5*x*x-2.5*x+3;
   const X=x=>24+51*x, Y=y=>96-8.5*y;
   const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
   function curve(f,colour,start){
    const pts=Array.from({length:51},(_,i)=>.7+2.55*i/50);
    ink('M'+pts.map(x=>p(x,f(x))).join('L'),colour,start,5);
   }
   ink('M24 13V96H204',neutral,0,3);
   label(207,106,'x',neutral,1);
   label(16,12,'y',neutral,1);
   for(const [x,y] of [[1,2],[2,4],[3,9]]){
    dot(X(x),Y(y),neutral,2+x);
    label(X(x),108,String(x),neutral,2+x);
   }
   curve(L,blue,5);curve(Q,purple,9);
   label(187,37,'L',blue,10);label(185,15,'Q',purple,14);
   if(reveal){
    const x=2.5, observed=7;
    label(X(x),108,'2.5',brown,15);
    dot(X(x),Y(observed),brown,15);
    const gaps=[['L',L(x),blue,-15],['Q',Q(x),purple,15]];
    gaps.forEach(([model,y,colour,offset],i)=>{
     const pos=X(x)+offset;
     const line=svg('path',{d:'M'+X(x)+' '+Y(observed)+'H'+pos+'V'+Y(y)+'H'+X(x),
      fill:'none','stroke-dasharray':i?'3 2':'none','data-validation-error':model});
     line.style.stroke=colour;show(line,17+i*2);
    });
   }
  }else if(scene==='residual'){
   axes();label(28,66,'0',neutral,5);
   [[46,24],[72,45],[100,69],[124,76],[150,62],[174,43],[198,23]]
    .forEach(([x,y],i)=>dot(x,y,blue,8+i*2.7));
   ink('M45 24Q125 125 198 23',purple,25,4);
  }else if(scene==='models'){
   [[41,'Observed',[2,4,9],blue],[111,'Model A',[3,5,7],brown],[180,'Model B',[2,5,8],purple]]
    .forEach(([x,title,values,c],i)=>{
     label(x,21,title,c,1+i*3);
     ink('M'+(x-28)+' 28H'+(x+28),c,3+i*3,2);
     values.forEach((v,j)=>label(x,48+j*22,String(v),c,4+i*3+j*2));
    });
  }else if(scene==='try'||scene==='reveal'){
   const broaden=scene==='reveal';
   [[28,53,78],[112,137],[166,191]].forEach((xs,i)=>{
    const y=30+i*22,c=broaden||i===0?blue:neutral;
    xs.forEach((x,j)=>dot(x,y,c,2+i*2+j*.4));
    if(broaden||i===0){
     const x=xs[Math.floor(xs.length/2)];
     ink('M'+x+' '+(y+6)+'L110 94',c,7+i*3,4);
    }
   });
   dot(110,95,broaden?blue:brown,17);
  }else if(scene==='diary'){
   label(110,19,'Study diary',neutral,1);
   const hours=[[26,blue],[50,blue],[74,blue],[98,blue],[122,blue],[146,blue],[170,purple],[194,purple]];
   hours.forEach(([x,c],i)=>ink('M'+(x-9)+' 37h18v21h-18z',c,4+i*1.25,1.3));
   ink('M17 65v5H155v-5',blue,14,3);
   ink('M161 65v5H203v-5',purple,17,2);
   label(86,87,'Solo: 6 h',blue,17);
   label(182,87,'Group: 2 h',purple,19);
  }else if(scene==='summary'){
   label(42,57,'Collect',blue,1);label(110,57,'Fit',purple,5);label(177,57,'Validate',brown,9);
   ink('M68 53H92L87 48M92 53L87 58',neutral,3,2);
   ink('M123 53H145L140 48M145 53L140 58',neutral,7,2);
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   animated.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   revealed.forEach(([el,a,b])=>el.setAttribute('opacity',String(Math.min(clamp(t-a),clamp(b-t)))));
  };
 }
 window.ExplainerValidityArt=Object.freeze({draw});
})();
