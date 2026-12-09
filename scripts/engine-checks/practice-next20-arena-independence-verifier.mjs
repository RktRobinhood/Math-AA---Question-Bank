/* Independent two-by-two determinant calculation and stratification checks. */
function verify(q,test){
 const {arena:f,mat,sizes,which,shown,order,totalWins,grand,askLoss}=q.params;
 const [[a,b],[c,d]]=mat;
 const chi=grand*(a*d-b*c)**2/((a+b)*(c+d)*(a+c)*(b+d));
 test.require(f.expected.flat().every(x=>x>=5)&&Math.abs(chi-3.841458820694)>.075,"adequate expected counts and clear cutoff difference");
 test.require(q.graph.alt.includes(sizes[shown]+" players · "+mat[shown][0]+" wins")&&!q.graph.alt.includes(sizes[which]+" players · "+mat[which][0]+" wins"),"scoreboard exposes only one win count");
 if(q.level===3)return {a:mat[which][askLoss?1:0],b:sizes[which]*totalWins/grand};
 const sig=test.option(chi>3.841?"reject":"retain");
 if(q.level===4)return {a:mat[which][askLoss?1:0],b:1,c:chi,d:sig};
 const within=[0,1].every(j=>f.wins[0][j]*f.attendance[1][j]===f.wins[1][j]*f.attendance[0][j]);
 test.require(within&&f.attendance[order[0]][0]!==f.attendance[order[1]][0],"identical stratum win rates with different experience mixes");
 return {a:mat[which][askLoss?1:0],b:chi,c:sig,d:test.option("same")};
}
export default Object.fromEntries(["fill-a-scoreboard-cell","test-an-arena-association","challenge-the-causal-story"].map(m=>["t4-next20-arena-independence/"+m+"/table",verify]));
