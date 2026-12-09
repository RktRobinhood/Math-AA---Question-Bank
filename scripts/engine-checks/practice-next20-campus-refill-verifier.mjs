/* Independent distance and allocation checks. */
function verify(q,test){
 const {x,positions,headcounts,volumes,which,z,openSide}=q.params;
 const active=q.level<4?[0,1,2]:[0,2];
 const stationOf=positions.map(([px,py])=>{
   const distances=active.map(i=>[(px-x[i])**2+py**2,i]).sort((a,b)=>a[0]-b[0]);
   test.require(distances[0][0]<distances[1][0],"unique nearest station");return distances[0][1];
 });
 const sum=arr=>arr.reduce((s,n)=>s+n,0);
 const total=sum(headcounts),sample=total/5,stationName=["A","B","C"];
 positions.forEach(([px,py],i)=>test.require(q.graph.alt.includes("PQRS"[i]+" ("+px+", "+py+")"),"alt includes the shown group coordinates"));
 const number=(all,station)=>sum(all.filter((_,i)=>stationOf[i]===station));
 if(q.level===2)return {a:test.option(stationName[stationOf[which]]),b:Math.abs(positions[which][1])};
 if(q.level===3)return {a:sample,b:number(headcounts,openSide)*sample/total};
 const side=z?2:0,boundary=(x[0]+x[2])/2,seat=number(headcounts,side)*sample/total;
 if(q.level===4)return {a:boundary,b:seat};
 const litres=sum(volumes),low=number(volumes,0)*total<number(headcounts,0)*litres?"A":"C";
 test.require(number(volumes,0)*total!==number(headcounts,0)*litres,"water proposal has a unique disadvantaged station");
 return {a:boundary,b:seat,c:number(volumes,side)/litres,d:test.option(low)};
}
export default Object.fromEntries(["nearest-station","plan-a-station-sample","replace-a-boundary","audit-water-based-quotas"].map(m=>["t3-next20-campus-refill/"+m+"/graph",verify]));
