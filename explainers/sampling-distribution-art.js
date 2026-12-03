(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('stats-sampling-dist-'))return null;
  const scene=type.slice('stats-sampling-dist-'.length),blue='#356c84',purple='#6f5495',brown='#995c19',neutral='#706968',base=95;
  image.setAttribute('viewBox','0 0 220 118');
  const paint=[],fade=[];
  const X=(x,min,max)=>18+184*(x-min)/(max-min);
  function stroke(d,c,t,len){
   const el=svg('path',{d,class:'exp-scale-axis'});el.style.stroke=c;image.append(el);paint.push([t,len,trace([el])]);
  }
  function show(el,t){image.append(el);fade.push([t,el]);}
  function label(x,y,s,c,t){
   const el=svg('text',{x,y});el.textContent=s;el.style.fill=c;show(el,t);
  }
  function curve(mu,sd,[min,max],h,c,t,tag){
   const xy=v=>[X(v,min,max),base-h*Math.exp(-((v-mu)**2)/(2*sd**2))];
   const points=(a,b)=>Array.from({length:61},(_,i)=>xy(a+(b-a)*i/60).join(' ')).join('L');
   stroke('M'+points(min,max),c,t,6);
   if(tag)label(X(mu,min,max),base-h-7,tag,c,t+5);
   return {xy,points,max};
  }
  stroke('M15 95H205',neutral,1,3);
  if(scene==='hook'){
   curve(150,10,[115,218],62,blue,3,'Apple');
   curve(180,12,[115,218],62*10/12,purple,10,'Orange');
   label(X(150,115,218),109,'150 g',blue,10);label(X(180,115,218),109,'180 g',purple,17);
  }else if(scene==='difference'){
   curve(30,Math.sqrt(244),[-25,85],60,blue,4,'Orange − apple');
   label(X(30,-25,85),109,'30 g',blue,13);
  }else if(scene==='average'||scene==='tail'){
   const range=[42,118];
   const x=X(80,...range);
   if(scene==='average'){
    curve(80,12,range,23,purple,3,null);
    label(67,82,'Individual',purple,10);
   }
   const avg=curve(80,4,range,69,blue,scene==='average'?9:3,'Average of 9');
   label(x,109,'80',blue,10);
   if(scene==='tail'){
    const [bound,y]=avg.xy(84);
    const d='M'+bound+' '+base+'L'+avg.points(84,avg.max)+'L'+X(avg.max,...range)+' '+base+'Z';
    show(svg('path',{d,fill:brown,'fill-opacity':.28,'data-sampling-tail':''}),15);
    stroke('M'+bound+' '+y+'V'+base,brown,11,3);
    label(bound+3,109,'84',brown,15);
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   paint.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fade.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerSamplingDistributionArt=Object.freeze({draw});
})();
