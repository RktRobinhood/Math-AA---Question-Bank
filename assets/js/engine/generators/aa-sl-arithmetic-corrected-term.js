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
    skills:["SL1.2.find-u1-d","SL1.2.nth-term"],title:"Correct one entry in an arithmetic sequence",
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
        params:{recorded},stem:"The table shows five recorded terms of an arithmetic sequence. Exactly one recorded value is wrong.",
        table:{head:["Term number","Recorded value"],rows:recorded.map((v,i)=>[m(i+1),m(v)])},
        parts:[
          P("Which term number has the wrong recorded value?",1,ans.int(wrongAt),
            "An arithmetic sequence has the same difference between consecutive terms.",
            `The difference from term ${m(good)} to term ${m(good+1)} is ${m(subtract(values[good],values[good-1])+"="+d)}. Adding this difference at each step reproduces every entry except term ${m(wrongAt)}.`),
          P("Find the common difference of the corrected sequence.",1,ans.int(d),
            `Compare the two unchanged consecutive values, ${m(values[good-1])} and ${m(values[good])}. Later minus earlier gives ${m(subtract(values[good],values[good-1])+"="+d)}.`),
          P("Find the correct value of the term that was recorded incorrectly.",1,ans.int(correct,{misconceptions:[{value:recorded[wrongAt-1],text:"That is the recorded value. Use the unchanged neighbouring terms."}]}),
            `The corrected term is one step after ${m(prev)} and one step before ${m(next)}. Add the common difference: ${m(prev+"+"+fmt.paren(d)+"="+correct)}.`)
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
