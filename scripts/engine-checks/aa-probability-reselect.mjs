export default{
  "t4-independence/keep-or-reselect-tray/table":(q,T)=>{
    const {m,a,b,w}=q.params;
    const trays=Array.from({length:4},(_,i)=>Array.from({length:m},(_,j)=>j<(i<w?a:b)));
    const singles=trays.flat(),gold=singles.filter(Boolean).length;
    let bothKeep=0,bothNew=0,allKeep=0,allNew=0,firstGoldKeep=0;
    for(const tray of trays)for(const first of tray)for(const second of tray){
      allKeep++;if(first)firstGoldKeep++;if(first&&second)bothKeep++;
    }
    for(const first of singles)for(const second of singles){
      allNew++;if(first&&second)bothNew++;
    }
    T.require(bothKeep*gold>0&&firstGoldKeep>0&&a<b,"both trays support both outcomes and have distinct gold proportions");
    T.require(bothKeep*singles.length>firstGoldKeep*gold,"the first gold strictly raises the conditional probability in A");
    T.require(bothNew*allKeep<bothKeep*allNew,"reselection gives a lower joint gold probability");
    return{a:gold/singles.length,b:bothKeep/allKeep,c:bothKeep/firstGoldKeep,d:bothNew/allNew,e:{optionValue:"only-reselect"}};
  }
};
