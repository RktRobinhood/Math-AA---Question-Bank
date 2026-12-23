/* Original diagram-led Exam Practice on stage amounts and running totals. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const M=x=>"$"+x+"$";
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  const line=(x,y,a,b)=>({type:"line",from:[x,y],to:[a,b]});
  const dotSkills=["SL1.2.find-u1-d","SL1.2.nth-term","SL1.2.find-n"];
  const tileSkills=["SL1.3.find-r-u1","SL1.3.nth-term","SL1.3.sum","SL1.3.find-n"];
  const aa={home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],levels:[3],calculator:false,format:"value",representation:"graph"};
  const side=(s,n)=>s+2*(n-1), total=(s,n)=>side(s,n)**2;
  const ring=(s,n)=>4*side(s,n-1)+4;
  function dots(s){
    const shapes=[];
    const sides=[s,s+2,s+4];
    sides.forEach((v,i)=>{
      const x=12*i;
      for(let j=0;j<v;j++)for(let k=0;k<v;k++)shapes.push({type:"circle",centre:[x+k-(v-1)/2,j-(v-1)/2],radius:.19,fill:true});
      shapes.push(txt(x,-6,"Stage "+(i+1)));
    });
    return {shapes,alt:sides.map((v,i)=>"Stage "+(i+1)+": "+v+" rows of "+v+" dots").join("; ")+"."};
  }
  const dotBase={...aa,type:"t1-visual-dot-rings",syllabus:["1.2"],skills:dotSkills};
  const intro="The diagrams show three stages of a dot-grid pattern inspired by Tamil kolam. Each new stage adds one complete ring of dots around the previous square. The same rule is used at every stage.";
  register({...dotBase,unknown:"first-stage-past-dot-target",title:"Growing dot grids: the first stage to reach a target",
    build({rng}){
      const s=rng.pick([3,5]),n=rng.int(6,12),prev=total(s,n-1),curr=total(s,n);
      const target=rng.pick([prev+1,rng.int(prev+1,curr-1),curr]);
      return {params:{s,n,target},graph:dots(s),stem:intro,parts:[
        P("The numbers of dots added from the second stage onward form an arithmetic sequence. Find its common difference.",2,ans.int(8),
           "The second stage adds "+M(ring(s,2))+" dots and the third adds "+M(ring(s,3))+" dots. The difference is "+M(8)+"."),
        P("Find the first stage with at least "+M(target)+" dots.",4,ans.int(n),
          "The side length at stage "+M("n")+" is "+M(s+"+2(n-1)")+". Square this to get the total.",
          "Stage "+M(n-1)+" has "+M(prev)+" dots; stage "+M(n)+" has "+M(curr)+". The totals increase, so the first stage with enough dots is "+M(n)+".")
      ]};
    }
  });
  register({...dotBase,unknown:"recover-stage-from-outer-ring",title:"Growing dot grids: find a stage from its outer ring",
    build({rng}){
      const s=rng.pick([3,5]),n=rng.int(5,14),r=ring(s,n);
      return {params:{s,n,r},graph:dots(s),stem:intro+" At one stage exactly "+M(r)+" dots are added.",parts:[
        P("Find the stage at which these dots are added.",3,ans.int(n),
          "The first two rings have "+M(ring(s,2))+" and "+M(ring(s,3))+" dots. Each ring has four sides. Count the corners only once. The next ring has two more dots per side, so the ring sizes increase by "+M(8)+".",
          "Solve "+M(ring(s,2)+"+8(n-2)="+r)+" to get "+M("n="+n)+"."),
        P("Find the total number of dots at this stage.",3,ans.int(total(s,n)),
          "The side grows by two dots at each stage. The square at stage "+M(n)+" has "+M(side(s,n))+" dots on each side.",
          "The total is "+M(side(s,n)+"^2="+total(s,n))+" dots.")
      ]};
    }
  });
  function columns(first){
    const step=first/4, amounts=[first,first/2,step];
    const sh=[line(0,0,12,0),line(0,0,0,5),txt(3.2,5.75,"Tiles added")];
    for(let i=0;i<5;i++){
      sh.push(line(-.18,i,0,i),txt(-.9,i,String(i*step)));
    }
    for(let i=0;i<3;i++){
      const x=2.8+3.4*i,h=amounts[i]/step;
      sh.push({type:"polygon",points:[[x-.77,0],[x+.77,0],[x+.77,h],[x-.77,h]],fill:true},txt(x,-.75,"Stage "+(i+1)));
    }
    return {shapes:sh,alt:"Tiles added: stage 1: "+first+"; stage 2: "+(first/2)+"; stage 3: "+step+"."};
  }
  const geoSum=(a,n)=>2*a-a/2**(n-1);
  const geoBase={...aa,type:"t1-visual-tile-allocation",syllabus:["1.3"],skills:tileSkills};
  const tileIntro="A display is built in stages. The diagram shows the number of tiles added at each of the first three stages. The numbers added form a geometric sequence.";
  const formula=a=>M(a+"\\left(\\dfrac{1}{2}\\right)^{n-1}");
  register({...geoBase,unknown:"tile-stage-and-first-target",title:"Tiles for a display: the first stage to reach a total",
    build({rng}){
      const a=32*rng.int(2,7),n=rng.int(4,6),prev=geoSum(a,n-1),curr=geoSum(a,n);
      const target=rng.pick([prev+1,curr]);
      return {params:{a,n,target},graph:columns(a),stem:tileIntro,parts:[
        P("Find the common ratio.",2,ans.frac(1,2),"Divide the second term "+M(a/2)+" by the first term "+M(a)+"."),
        P("Find the number of tiles added at the sixth stage.",2,ans.int(a/32),
          "The number of tiles added at stage "+M("n")+" is "+formula(a)+". Substitute "+M("n=6")+"."),
        P("Find the first stage at which the display contains at least "+M(target)+" tiles.",3,ans.int(n),
          "Add the numbers of tiles for all the stages, not only the last one.",
          "After stage "+M(n-1)+" the total is "+M(prev)+". After stage "+M(n)+" it is "+M(curr)+". Since each stage adds tiles, the first stage with enough tiles is "+M(n)+".")
      ]};
    }
  });
  register({...geoBase,syllabus:["1.3","1.2"],skills:[...geoBase.skills,"SL1.2.sum","SL1.2.find-u1-d"],unknown:"equal-total-arithmetic-difference",title:"Tiles for a display: match two totals",
    build({rng}){
      const n=rng.pick([4,6]);
      // Select only pairs giving an exact, positive integral common difference.
      const options=[];
      for(let k=2;k<16;k++){
        const f=32*k, g=geoSum(f,n);
        for(let x=2;x<30;x++){
          const diff=(g-n*x)/(n*(n-1)/2);
          if(Number.isInteger(diff)&&diff>=2&&diff<=25)options.push([f,x,diff]);
        }
      }
      const [a,x,delta]=rng.pick(options);
      const sum=geoSum(a,n),coeff=n*(n-1)/2;
      return {params:{a,n,x},graph:columns(a),
        stem:tileIntro+" A second design adds "+M(x)+" tiles at the first stage. For this design, the numbers of tiles added at each stage form an arithmetic sequence. After "+M(n)+" stages, the two designs have the same total number of tiles.",parts:[
          P("Find the total number of tiles in the first design after "+M(n)+" stages.",3,ans.int(sum),
            "Use the sum of the first "+M(n)+" terms of the geometric sequence "+formula(a)+". The total is "+M(sum)+"."),
          P("Find the common difference of the arithmetic sequence.",4,ans.int(delta),
            "If the common difference is "+M("d")+", the arithmetic total is "+M((n*x)+"+"+coeff+"d")+".",
            "Set this equal to "+M(sum)+" and solve for "+M("d")+", giving "+M(delta)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
