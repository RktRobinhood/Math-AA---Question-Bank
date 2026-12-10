/* Each transformation moves the same observations on the same scale. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 const w=[-Math.sqrt(120),-Math.sqrt(40),0,Math.sqrt(40),Math.sqrt(120)];
 const marks=[50,58,62,66,74];
 const values=w.map(d=>62+d),narrow=w.map(d=>62+d/3);
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['stats-centre-spread','stats-centre-transform','stats-centre-median','stats-centre-summary','stats-marks-transform','stats-marks-summary','stats-goal-seasons','stats-goal-seasons-final'].includes(type))return null;
  const drawAt=[],fade=[],move=[];
  image.setAttribute('viewBox','0 0 220 124');
  const line=(x,y,x2,y2,c,a,d)=>{
    const p=svg('path',{d:['M',x,y,'L',x2,y2].join(' '),class:'exp-scale-axis'});
    p.style.stroke=c;image.append(p);drawAt.push([a,d,trace([p])]);
  };
  const label=(x,y,val,c,a)=>{
    const node=svg('text',{x,y,opacity:0});node.textContent=val;node.style.fill=c;
    image.append(node);fade.push([a,node]);
  };
  const dot=(x,y,c,a,number,series)=>{
    const node=svg('circle',{cx:x,cy:y,r:3.3,fill:c,opacity:0,'data-stat-index':number,'data-stat-series':series});
    image.append(node);fade.push([a,node]);return node;
  };
  if(type==='stats-goal-seasons'||type==='stats-goal-seasons-final'){
    const x=g=>43+38*g;
    const seasons=[[3,7,6,3,1],[1,8,9,2,0]];
    const [top,bottom]=[54,107];
    const bins=[top,bottom];
    seasons.forEach((f,i)=>{
      const y=bins[i],c=[blue,purple][i],at=2+6*i;
      label(12,y-8,i?'B':'A',c,at);
      line(30,y+1,209,y+1,muted,at,2);
      f.forEach((n,g)=>{
        for(let k=0;k<n;k++){
          const point=dot(x(g),y-6-4.2*k,c,at+.55*g+.18*k,g,'season-'+(i?'b':'a'));
          point.setAttribute('r','1.65');
        }
      });
    });
    for(let g=0;g<=4;g++)label(x(g),121,String(g),muted,10);
    line(x(1.6),13,x(1.6),106,accent,13,4);
  }else if(type==='stats-centre-median'){
    const matches=[3,7,6,3,1].flatMap((f,x)=>Array(f).fill(x));
    const x=i=>13+10.2*i;
    line(8,78,214,78,muted,2,4);
    matches.forEach((v,i)=>dot(x(i),66,(i===9||i===10)?accent:[blue,purple,blue,purple,blue][v],4+.55*i,i+1,'match'));
    label(x(9)-5,39,'1',accent,16);label(x(10)+5,39,'2',accent,19);
    line(x(9),45,x(9),58,accent,16,2);line(x(10),45,x(10),58,accent,19,2);
    label(x(9)-10,100,'10th',accent,16);label(x(10)+10,100,'11th',accent,19);
  }else if(type==='stats-centre-spread'){
    const x=v=>110+(v-62)*6.5;
    for(const [row,series,c,y,name] of [[narrow,'cluster',blue,33,'Class A'],[values,'dispersed',purple,80,'Class B']]){
      line(24,y+9,196,y+9,muted,y===33?1:10,3);label(26,y-11,name,c,y===33?3:12);
      row.forEach((v,i)=>dot(x(v),y,c,(y===33?4:13)+i*.8,i,series));
    }
    line(x(62),43,x(62),94,accent,18,4);label(x(62),111,'62',accent,20);
  }else{
    const x=v=>12+(v-46)*4.0,base=87,y=53;
    line(12,base,210,base,muted,1,3);
    for(const z of [50,60,70,80,90]){
      line(x(z),base,x(z),base+5,muted,3,1);label(x(z),base+19,String(z),muted,4);
    }
    const isMarks=type.startsWith('stats-marks-');
    if(isMarks){
      label(14,32,'Adjusted',purple,7);label(14,65,'Original',blue,4);
    }
    (isMarks?marks:values).forEach((v,i)=>{
      dot(x(v),73,blue,4+i*.3,i,'original');
      move.push([dot(x(v),y,purple,7,i,'transformed'),v]);
    });
  }
  return seconds=>{
    const t=reduced()||type==='stats-centre-summary'||type==='stats-marks-summary'||type==='stats-goal-seasons-final'?100:seconds;
    const k=clamp((t-8)/9),shift=clamp((t-19)/8);
    drawAt.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
    fade.forEach(([a,node])=>node.setAttribute('opacity',String(clamp(t-a))));
    move.forEach(([node,value])=>node.setAttribute('cx',String(12+(value*(1+.2*k)+5*shift-46)*4)));
  };
 }
 window.ExplainerCentreSpreadArt=Object.freeze({draw});
})();
