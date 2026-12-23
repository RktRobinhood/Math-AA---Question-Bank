/* Original open-world route-planner exercise. The road is an abstract straight line or segment. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const type="t2-games-2013-satnav-nearest", title="Satnav: Nearest Road Point";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const options=[{value:"A",text:"Endpoint A"},{value:"B",text:"Endpoint B"},{value:"interior",text:"Between A and B"}];
  for(const [unknown,level] of [["perpendicular-road-foot",3],["bounded-road-nearest",5]]) register({
    type,home:"aa-sl",notFor:["ai-sl","ai-hl"],syllabus:level===3?["2.1"]:["2.1","2.2"],
    skills:level===3?["SL2.1.parallel-perpendicular","SL2.1.intersection-lines"]:
      ["SL2.1.parallel-perpendicular","SL2.1.intersection-lines","SL2.2.domain"],
    unknown,title,representation:"graph",levels:[level],calculator:false,format:"value",situationKey:"satnav-nearest-road",
    build({rng}){
      const [dx,d]=rng.pick([[1,2],[2,1],[1,3],[3,1],[2,3],[3,2]]);
      const dy=d*rng.pick([-1,1]),h=rng.pick([-3,-2,-1,1,2,3]),fx=rng.int(-6,6),fy=rng.int(-6,6);
      const px=fx-h*dy,py=fy+h*dx;
      const caseId=level===3?null:rng.int(0,4);
      let left=null,right=null;
      if(caseId===0){left=rng.int(1,2);right=left+rng.int(1,3);}
      if(caseId===1){right=-rng.int(1,2);left=right-rng.int(1,3);}
      if(caseId===2){left=-rng.int(1,3);right=rng.int(1,3);}
      if(caseId===3){left=0;right=rng.int(1,3);}
      if(caseId===4){right=0;left=-rng.int(1,3);}
      const a=level===5?[fx+left*dx,fy+left*dy]:null,b=level===5?[fx+right*dx,fy+right*dy]:null;
      const t=level===3?0:Math.min(right,Math.max(left,0)),nx=fx+t*dx,ny=fy+t*dy;
      const dist=(nx-px)**2+(ny-py)**2, point=(x,y)=>M(fmt.point(x,y));
      const roadEq=fmt.lin(fmt.Q(dy,dx),fmt.Q(fy*dx-dy*fx,dx));
      const perpGrad=fmt.frac(-dx,dy);
      const perpEq="y"+fmt.signed(-py)+"="+perpGrad+"(x"+fmt.signed(-px)+")";
      const footText="The gradients multiply to "+M("-1")+", so the perpendicular through P is "+M(perpEq)+".";
      const coordText="Solve simultaneously with "+M("y="+roadEq)+" to obtain "+point(fx,fy)+".";
      let stem="A route planner puts a marker P at "+point(px,py)+". One unit on each axis represents the same distance. A straight road has equation "+M("y="+roadEq)+".";
      stem+=level===3?" The road continues in both directions.":" Only the segment from A"+point(...a)+" to B"+point(...b)+" is open, including its endpoints.";
      const points=[{x:px,y:py,label:"P"},...(level===5?[{x:a[0],y:a[1],label:"A"},{x:b[0],y:b[1],label:"B"}]:[])];
      const xx=points.map(p=>p.x),yy=points.map(p=>p.y);
      if(level===3){xx.push(fx);yy.push(fy);}
      const span=Math.max(Math.max(...xx)-Math.min(...xx),Math.max(...yy)-Math.min(...yy),8)+4;
      const range=ns=>{const start=Math.floor((Math.min(...ns)+Math.max(...ns)-span)/2);return [start,start+span];};
      const graph={x:range(xx),y:range(yy),xStep:span>14?4:2,yStep:span>14?4:2,xLabel:"x",yLabel:"y",points,
        functions:[{fn:{type:"poly",coeffs:[fy-dy*fx/dx,dy/dx]},domain:level===5?[a[0],b[0]]:undefined}],
        alt:level===3?"A grid map shows the marker P and the straight road.":"A grid map shows the marker P and the available road from A to B."};
      const len=P("Find the shortest distance from P to the "+(level===3?"road.":"open segment of the road.")+" Give an exact answer or an answer correct to three significant figures.",2,
        ans.exact(Math.sqrt(dist),fmt.surd(dist)),
        "Apply the distance formula to P and "+point(nx,ny)+": "+M("\\sqrt{("+nx+"-("+px+"))^2+("+ny+"-("+py+"))^2}="+fmt.surd(dist))+".");
      let parts;
      if(level===3)parts=[
        P("Find the gradient of the line through P perpendicular to the road.",2,ans.frac(-dx,dy),
          "The product of perpendicular gradients is "+M("-1")+". Divide "+M("-1")+" by "+M(fmt.frac(dy,dx))+" to get "+M(perpGrad)+"."),
        P("Find the "+M("x")+"-coordinate of the closest point on the road.",2,ans.int(fx),footText,coordText),
        P("Find the "+M("y")+"-coordinate of the closest point.",1,ans.int(fy),coordText),len
      ];
      else {
        const winner=t===left?"A":t===right?"B":"interior";
        const why=caseId===2?"The foot of the perpendicular is between A and B.":
          caseId>=3?"The foot of the perpendicular is exactly at endpoint "+winner+".":
            "The foot of the perpendicular lies outside the segment. Moving along the line away from the foot increases the distance to P by Pythagoras, so choose the endpoint nearer to the foot.";
        parts=[
          P("The segment AB is extended to a full straight line. Find the "+M("x")+"-coordinate of the foot of the perpendicular from P to this line.",3,ans.int(fx),footText,coordText),
          P("Where on the open segment is the point closest to P?",2,
            ans.choice(rng,options.find(o=>o.value===winner),options.filter(o=>o.value!==winner)),why),
          P("Find the "+M("x")+"-coordinate of this closest point.",1,ans.int(nx),
            "Use the "+M("x")+"-coordinate of "+(winner==="interior"?"the foot of the perpendicular.":"endpoint "+winner+".")),
          P("Find the "+M("y")+"-coordinate of this closest point.",1,ans.int(ny),
            "Substitute "+M("x="+nx)+" into the road equation. This gives "+M("y="+ny)+"."),
          len
        ];
      }
      return {stem,graph,parts,params:{fx,fy,dx,dy,px,py,a,b,caseId}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
