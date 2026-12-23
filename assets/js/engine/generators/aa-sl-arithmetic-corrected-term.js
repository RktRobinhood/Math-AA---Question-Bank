/* One entry of a five-term record is wrong: recover the underlying arithmetic pattern. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const m=x=>"$"+x+"$";
  const subtract=(a,b)=>a+"-"+fmt.paren(b);
  register({
    type:"t1-arithmetic-sequence",unknown:"repair-one-recorded-term",representation:"table",format:"value",
    home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],levels:[2],calculator:false,syllabus:["1.2"],
    skills:["SL1.2.find-u1-d","SL1.2.nth-term"],title:"Correct one wrong term in an arithmetic sequence",
    build({rng}){
      const first=rng.int(-12,23),d=rng.nonzero(-6,7),wrongAt=rng.int(2,4);
      const values=Array.from({length:5},(_,i)=>first+i*d);
      const recorded=values.slice();
      const error=rng.pick([1,2,3,4,5].filter(x=>x!==Math.abs(d)))*rng.sign();
      recorded[wrongAt-1]+=error;
      const correct=values[wrongAt-1],prev=values[wrongAt-2],next=values[wrongAt];
      // There is always an unaffected adjacent pair. Use the first pair whose two entries are intact.
      const good=[1,2,3,4].find(j=>j!==wrongAt&&j+1!==wrongAt);
      return {
        params:{recorded},stem:"The table shows the first five terms of an arithmetic sequence. Exactly one of the values is wrong.",
        table:{head:["Term number","Value"],rows:recorded.map((v,i)=>[m(i+1),m(v)])},
        parts:[
          P("Write down the term number of the wrong value.",1,ans.int(wrongAt),
            "An arithmetic sequence has the same difference between consecutive terms.",
            `The difference from term ${m(good)} to term ${m(good+1)} is ${m(subtract(values[good],values[good-1])+"="+d)}. Adding this difference each time gives every value in the table except term ${m(wrongAt)}.`),
          P("Find the common difference of the sequence.",1,ans.int(d),
            `Use two consecutive terms that are correct, ${m(values[good-1])} and ${m(values[good])}. Subtract the first from the second: ${m(subtract(values[good],values[good-1])+"="+d)}.`),
          P("Find the correct value of this term.",1,ans.int(correct,{misconceptions:[{value:recorded[wrongAt-1],text:"That is the wrong value from the table. Use the terms on either side of it."}]}),
            `The correct term comes after ${m(prev)} and before ${m(next)}. Add the common difference: ${m(prev+"+"+fmt.paren(d)+"="+correct)}.`)
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
