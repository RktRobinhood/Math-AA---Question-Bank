/* Original AI survey family: use a map to assign people to refill stations. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function refillFixture({scale, shift, headcounts, ys, highLeft}) {
  const x = [0,8,14].map(v=>shift+v*scale);
  const positions = [3,6,9,12].map((v,i)=>[shift+v*scale,ys[i]]);
  const rates=highLeft?[4,3,2,1]:[1,2,3,4];
  const volumes=headcounts.map((n,i)=>n*rates[i]);
  const sum=a=>a.reduce((s,n)=>s+n,0);
  const closed=[headcounts[0]+headcounts[1],headcounts[2]+headcounts[3]];
  const restricted=[volumes[0]+volumes[1],volumes[2]+volumes[3]];
  return {x,positions,headcounts,volumes,oldBoundary:[shift+4*scale,shift+11*scale],newBoundary:shift+7*scale,
    openQuotas:[headcounts[0],headcounts[1]+headcounts[2],headcounts[3]].map(n=>n/5),closedQuotas:closed.map(n=>n/5),
    total:sum(headcounts),sample:sum(headcounts)/5,volumeTotal:sum(volumes),leftVolume:restricted[0],under:highLeft?"C":"A"};
}
  const geo=["AI-SL3.6.nearest-site","AI-SL3.6.draw-or-update"];
  const stat=["SL4.1.stratified-numbers","SL4.1.bias-reliability"];
  const modes=[["nearest-station",2,["3.6"],geo.slice(0,1)],["plan-a-station-sample",3,["3.6","4.1"],[geo[0],stat[0]]],["replace-a-boundary",4,["3.6","4.1"],[...geo,stat[0]]],["audit-water-based-quotas",5,["3.6","4.1"],[...geo,...stat]]];
  const stations=["A","B","C"], groups=["P","Q","R","S"];
  function diagram(f){
    const shapes=[], unit=(f.x[2]-f.x[0])/14;
    const rect=(x,y,w,h)=>({type:"polygon",points:[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]]});
    const label=(x,y,text)=>shapes.push({type:"text",at:[x,y],text});
    const point=(x,y,w)=>shapes.push({type:"polygon",points:[[x-w,y],[x,y+w],[x+w,y],[x,y-w]]});
    shapes.push(rect((f.x[0]+f.x[2])/2,0,(f.x[2]-f.x[0])/2+0.65,.035));
    stations.forEach((s,i)=>{const x=f.x[i];shapes.push(rect(x,0,.23*unit,.23*unit));label(x,.95*unit,s+" ("+x+", 0)");});
    groups.forEach((g,i)=>{const [x,y]=f.positions[i];point(x,y,.20*unit);label(x,y+(y>0?.72:-.72)*unit,g+" ("+x+", "+y+")");});
    const alt="Campus map. Water refill stations: "+stations.map((s,i)=>s+" ("+f.x[i]+", 0)").join("; ")+". Groups: "+groups.map((g,i)=>g+" ("+f.positions[i].join(", ")+")").join("; ")+".";
    return {shapes,compact:true,alt};
  }
  for(const [unknown,level,syllabus,skills] of modes) register({
    type:"t3-next20-campus-refill",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus,skills,unknown,
    title:["","","Choose a group's nearest refill station","Use station groups to plan a survey","Change the survey after a station closes","Compare samples based on students and on water used"][level],
    representation:"graph",levels:[level],calculator:level===5,format:"value",situationKey:"campus-refill-map",
    build({rng:r}){
      const scale=r.int(1,2),shift=r.int(0,7),headcounts=groups.map(()=>10*r.int(1,5));
      const sidePattern=r.int(0,1)?[1,-1,1,-1]:[-1,1,-1,1],highLeft=!!r.int(0,1);
      const ys=sidePattern.map(sign=>sign*(level===2?r.int(2,4):2));
      const f=refillFixture({scale,shift,headcounts,ys,highLeft});
      const which=r.int(0,3), key=[0,1,1,2][which], z=r.int(0,1), side=z?"C":"A";
      const graph=diagram(f);
      const headQuota=f.closedQuotas[z];
      const sideVolume=z?f.volumeTotal-f.leftVolume:f.leftVolume;
      const stem0="The map shows three water refill stations, A to C, and four student groups, P to S. Each group uses the station nearest to its marked point, measured in a straight line.";
      const stem=stem0+(level<3?"":" A survey selects one fifth of all students. The number selected from each station is proportional to the number of students who use it.")+(level<4?"":" Station B closes, so the groups that used it now use the nearest open station.")+(level===5?" The total sample size stays the same. The organiser proposes that the number selected from each station should instead be proportional to the volume of water used there. The table shows the number of students in each group and the volume of water the group uses, in litres. These do not change when station B closes.":"");
      const table=level<3?undefined:{head:level===5?["Group","Students","Litres"]:["Group","Students"],rows:groups.map((g,i)=>level===5?[g,F(f.headcounts[i]),F(f.volumes[i])]:[g,F(f.headcounts[i])])};
      const boundary=P("Find the "+M("x")+"-coordinate of the boundary between the regions nearest to A and nearest to C after B closes.",2,ans.int(f.newBoundary),"A and C lie on the same horizontal line. The line equidistant from them is vertical through their midpoint.");
      const quota=P("Find the number of students the survey should select from station "+side+" after B closes"+(level===5?", using the number of students":"")+".",3,ans.int(headQuota),"Find the groups nearer "+side+" after B closes, add their student counts and take one fifth.");
      let parts;
      if(level===2){
        const choices=stations.map(value=>({text:"Station "+value,value}));
        parts=[P("Which station does group "+groups[which]+" use?",2,ans.choice(r,choices[key],choices.filter((_,i)=>i!==key)),"All stations are on the same horizontal line, so the vertical distance is the same. Compare the horizontal distances from the group."),
          P("The three stations lie on a straight path. Find the shortest distance from group "+groups[which]+" to this path, in map units.",1,ans.int(Math.abs(f.positions[which][1])),"The path is at "+M("y=0")+". Take the absolute value of the group’s vertical coordinate.")];
      }else if(level===3){
        const openSide=r.int(0,2);
        parts=[P("Find the total number of students in the sample.",2,ans.int(f.sample),"Add the four group sizes and divide by five."),
          P("Find the number of students that should be selected from station "+stations[openSide]+".",3,ans.int(f.openQuotas[openSide]),"Find the groups nearest to this station on the map, add their sizes, then take one fifth.")];
        return {stem,table,graph,parts,params:{...f,which,key,z,openSide}};
      }else if(level===4){
        parts=[boundary,quota];
      }else{
        const underOptions=stations.filter(s=>s!=="B").map(value=>({text:"Station "+value,value}));
        underOptions.push({text:"Neither station",value:"neither"});
        const gap=(sideVolume*f.total-headQuota*5*f.volumeTotal);
        parts=[boundary,quota,
          P("Find the fraction of the sample that would be selected from station "+side+" under the organiser's proposal. Give an exact answer.",2,ans.frac(sideVolume,f.volumeTotal),"Add the litres used by the groups assigned to "+side+" and divide by all litres used."),
          P("Under the organiser's proposal, which open station would have a share of the sample that is smaller than its share of the students?",2,ans.choice(r,underOptions.find(c=>c.value===f.under),underOptions.filter(c=>c.value!==f.under)),
            "For "+side+", compare its water share with "+M("\\frac{"+(headQuota*5)+"}{"+f.total+"}")+", its share of students. Its water share is "+(gap<0?"smaller":"larger")+"; the other station's share moves in the opposite direction.")];
      }
      return {stem,table,graph,parts,params:{...f,which,key,z}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
