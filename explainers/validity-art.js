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
