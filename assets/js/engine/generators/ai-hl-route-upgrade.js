/* A compulsory road can shorten the minimum closed route by changing the odd pair. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, names="ABCDEF";
 const cycle=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3]];
 const pos=[[0,1.9],[1.3,3.8],[5.3,3.8],[6.6,1.9],[5.3,0],[1.3,0]];
 const edgeName=([a,b])=>names[a]+names[b];
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const sum=E=>E.reduce((v,e)=>v+e[2],0);
 function shortest(edges,from,to){
  const ds=Array(6).fill(Infinity),used=new Set(),paths=Array.from({length:6},()=>[]);
  ds[from]=0;paths[from]=[from];
  while(used.size<6){
   let u=-1;for(let i=0;i<6;i++)if(!used.has(i)&&(u<0||ds[i]<ds[u]))u=i;
   if(u===to)return {len:ds[u],path:paths[u].map(i=>names[i]).join('–')};
   used.add(u);
   for(const [a,b,w] of edges){const v=a===u?b:b===u?a:-1;
    if(v>=0&&ds[u]+w<ds[v]){ds[v]=ds[u]+w;paths[v]=[...paths[u],v];}
   }
  }
  throw Error("the road network is disconnected");
 }
 register({
  type:"t3-ai-graph-algorithms",unknown:"chinese-postman-new-road",representation:"diagram",format:"value",
  home:"ai-hl",levels:[4],calculator:true,niceOk:true,syllabus:["3.16"],
  skills:["AI-AHL3.16.chinese-postman","AI-AHL3.16.eulerian"],title:"How a new road changes a closed inspection route",
  build({rng}){
   const weights=[rng.int(7,12),rng.int(8,13),rng.int(2,5),rng.int(7,12),rng.int(8,13),rng.int(9,13),rng.int(18,23)];
   const edges=cycle.map(([a,b],i)=>[a,b,weights[i]]), before=shortest(edges,0,3);
   const length=rng.sign()>0?rng.int(2,6):rng.int(26,32), afterEdges=[...edges,[0,2,length]], after=shortest(afterEdges,2,3);
   const oldTotal=sum(edges)+before.len,newTotal=sum(afterEdges)+after.len;
   const oldOdd="A and D",newOdd="C and D",shorter=newTotal<oldTotal;
   return {
    params:{edges,length},
    graph:{
     alt:"Six-station weighted network. "+edges.map(e=>edgeName(e)+": "+e[2]+" minutes").join("; "),
     shapes:[...edges.map(([a,b,w])=>({type:"line",from:pos[a],to:pos[b],label:String(w)})),...pos.map((at,i)=>({type:"point",at,label:names[i]}))]
    },
    stem:"A crew must check every road in a network at least once, starting and finishing at station A. The diagram shows the travel times in minutes. A new two-way road from A to C, with a travel time of $"+length+"$ minutes, is planned. The crew must also check this road when it opens. All other roads and times stay the same.",
    parts:[
     P("Before the new road opens, find the least possible time, in minutes, for the crew to complete the route.",3,ans.int(oldTotal),
      "The sum of all the original edge weights is $"+sum(edges)+"$.",
      "Only "+oldOdd+" have odd degree. Repeat a shortest path between them: "+before.path+", taking $"+before.len+"$ minutes.",
      "The least time is $"+sum(edges)+"+"+before.len+"="+oldTotal+"$."),
     P("Which stations have odd degree after the new road opens?",1,ans.choice(rng,{text:newOdd,value:"CD"},[
      {text:oldOdd,value:"AD",why:"The new road changes parity at A and C."},{text:"A and C",value:"AC",why:"A becomes even; D stays odd."},{text:"B and D",value:"BD",why:"B is unchanged and remains even."}]),
      "Adding the road changes parity at its endpoints, A and C, but not at D. A becomes even, C becomes odd, and D stays odd."),
     P("After the new road opens, find the least possible time, in minutes, for the crew to complete the route.",3,ans.int(newTotal),
      "The crew must cover the new road at least once. The sum of the updated edge weights is $"+sum(edges)+"+"+length+"="+sum(afterEdges)+"$.",
      "Now repeat a shortest path between C and D: "+after.path+", taking $"+after.len+"$ minutes.",
      "The new minimum is $"+sum(afterEdges)+"+"+after.len+"="+newTotal+"$. It is "+(shorter?"lower":"higher")+" than the original minimum of $"+oldTotal+"$.")
    ]
   };
  }
 });
})(typeof globalThis!=="undefined"?globalThis:this);
