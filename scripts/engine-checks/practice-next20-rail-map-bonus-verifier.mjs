/* Independent enumeration over possible bonus values. */
function verify(q,test){
 const {pieces,base,slopes,K,order,route,x,probe}=q.params;
 const names=["A","B","C"];
 const score=(n,i)=>base[i]+Array(n).fill(slopes[i]).reduce((u,v)=>u+v,0);
 const max=(n,b)=>{const a=pieces.flatMap((p,i)=>p<=b?[{i,score:score(n,i)}]:[]).sort((u,v)=>v.score-u.score);return a[0];};
 order.forEach(i=>test.require(q.graph.alt.includes(names[i]+": "+pieces[i]+" pieces, "+base[i]+" base points, "+slopes[i]+" bonuses"),"map alternative carries the actual scoring data"));
 if(q.level===3)return {a:score(x+1,route)-score(x,route),b:score(x,route)};
 const numbers=Array.from({length:25},(_,i)=>i);
 if(q.level===4)return {a:numbers.find(n=>score(n,0)===score(n,1)),b:test.option(names[max(probe,K).i])};
 const equal=numbers.find(n=>score(n,1)===score(n,2)),gain=numbers.find(n=>max(n,K+1).score>max(n,K).score);
 test.require(equal+1===gain&&max(equal,K+1).score===max(equal,K).score,"strict improvement is later than the tie");
 return {a:equal,b:test.option(names[max(probe,K+1).i]),c:gain};
}
export default Object.fromEntries(["score-from-route-map","route-break-even","value-of-an-extra-piece"].map(m=>["t2-next20-rail-map-bonus/"+m+"/graph",verify]));
