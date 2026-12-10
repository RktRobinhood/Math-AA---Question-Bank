/* Original AA SL logarithm tasks. Meter model reference:
   https://openstax.org/books/physics/pages/14-2-sound-intensity-and-sound-level */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const ten=n=>n===1?"10":"10^{"+n+"}";
  const sci=(c,e)=>{while(c>=10){c/=10;e++;}return fmt.num(c)+"\\times "+ten(e);};
  const I=(c,e)=>M(sci(c,e));
  const std=(c,e)=>({kind:"number",value:Number((c*10**e).toPrecision(10)),tolerance:5*10**(e-4),exact:true,display:I(c,e)});
  const W=M("\\mathrm{W/m^2}");
  const ratiocol="Ratio to reference";
  const modes=[
    ["read-a-sound-meter",1,"Use exact powers of ten to read a sound meter",["1.5"],["SL1.5.exp-log-form","SL1.5.log-context"]],
    ["recover-a-test-intensity-ratio",2,"Convert a meter reading back to an intensity ratio",["1.5"],["SL1.5.exp-log-form","SL1.5.log-context"]],
    ["compare-two-intensities",3,"Use the quotient law to compare two test sounds",["1.7"],["SL1.7.log-laws"]],
    ["combine-two-intensities",4,"Add intensities before taking the logarithm",["1.7","1.1"],["SL1.7.log-laws","SL1.1.add-subtract"]],
    ["choose-how-many-speakers",5,"Use a logarithmic ceiling and an exact intensity budget",["1.7","1.1"],["SL1.7.log-equations","SL1.1.add-subtract"]]
  ];
  for(const [unknown,level,title,syllabus,skills] of modes)register({
    type:"t1-midterm-sound-meter",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus,skills,unknown,title,
    representation:"table",levels:[level],calculator:level===4,format:"value",situationKey:"school-show-sound-meter",
    build({rng:r}){
      const p=r.int(1,3),q=p+r.int(1,3),swap=r.pick([true,false]);
      const n=r.int(4,10),u=12-n,a=r.int(2,6),b=r.int(2,4),m=r.int(1,3);
      const intro="A student crew is testing the sound for a school show. The meter displays "+M("S=10\\log_{10}\\left(\\dfrac{I}{I_0}\\right)")+" decibels (dB), where "+M("I")+" is the intensity and "+M("I_0")+" is a fixed reference intensity.";
      const add=" In this model, add the sound intensities before converting the total to decibels.";
      const reference=" Here "+M("I_0="+ten(-12))+" "+W+".";
      let stem=intro,table,parts;
      const pair=swap?[q,p]:[p,q], louder=swap?"A":"B";
      if(level===1){
        table={head:["Test",ratiocol],rows:[["A",M(ten(pair[0]))],["B",M(ten(pair[1]))]]};
        parts=[P("Find the meter reading for test A, in dB.",1,ans.int(10*pair[0]),M("10\\log_{10}("+ten(pair[0])+")="+10*pair[0])+"."),
          P("By how many dB is the louder test above the quieter test?",1,ans.int(10*(q-p)),"Find both meter readings, then subtract the smaller from the larger.")];
      }
      if(level===2){
        table={head:["Test","Meter reading (dB)"],rows:[["A",F(10*pair[0])],["B",F(10*pair[1])]]};
        parts=[P("How many times the reference intensity is test A?",1,ans.int(10**pair[0]),
          "Divide the reading by "+F(10)+", then raise "+F(10)+" to that power."),
          P("How many times as intense is the louder test compared with the quieter test?",2,ans.int(10**(q-p)),
            "Test "+louder+" has the higher meter reading. Convert each reading to an intensity ratio and divide.",M("\\dfrac{"+ten(q)+"}{"+ten(p)+"}="+ten(q-p))+".")];
      }
      if(level===3){
        table={head:["Setup","Test intensity"],rows:[["A",I(a,-n+(swap?m:0))],["B",I(a,-n+(swap?0:m))]]};
        stem+=" Both intensities in the table are in "+W+".";
        parts=[P("How many times as intense is the louder setup compared with the quieter setup?",2,ans.int(10**m),
          "Divide the larger intensity by the smaller. The leading multipliers cancel."),
          P("Find how many dB the louder setup is above the quieter setup.",2,ans.int(10*m),
            "Subtract the two logarithms using the quotient law. The common reference cancels, leaving "+M("10\\log_{10}("+ten(m)+")")+".") ,
          P("The crew multiplies the louder setup’s intensity by a factor of "+M(ten(p))+". By how many additional dB does its meter reading rise?",1,ans.int(10*p),
            "The logarithm of the intensity ratio is "+M("\\log_{10}("+ten(p)+")="+p)+". Multiply by "+F(10)+".")];
      }
      if(level===4){
        const h=10-a+r.int(0,5),sum=a+h;
        table={head:["Source","Intensity"],rows:[["Background",I(a,-n)],["Speaker",I(h,-n)]]};
        stem+=reference+add+" Both table entries are in "+W+".";
        parts=[P("Find the combined intensity in "+W+". Give your answer in standard form.",2,std(sum,-n),
          "Both sources are given to the same power of ten. Add their leading multipliers and renormalise."),
          P("Find the combined meter reading, in dB, to three significant figures.",2,ans.sf(10*Math.log10(sum*10**u),3),
            "Divide the combined intensity by the reference, then use the logarithmic formula."),
          P("Find the increase in the meter reading from the background alone to both sources together, in dB, to three significant figures.",2,ans.sf(10*Math.log10(sum/a),3),
            "The logarithm of the combined-to-background intensity ratio gives the change, after multiplying by "+F(10)+".")];
        return {stem,table,parts,params:{p,q,swap,n,a,b,m,h}};
      }
      if(level===5){
        const limit=10*(u+1),count=Math.floor((10-a)/b),remainder=10-a-count*b;
        table={head:["Source","Intensity"],rows:[["Background",I(a,-n)],["Each speaker",I(b,-n)]]};
        stem+=reference+add+" Both table entries are in "+W+". The crew chooses a limit of "+F(limit)+" dB. The meter must display at most that value.";
        parts=[P("Find the greatest total intensity allowed by the meter limit. Give your answer in standard form.",2,std(10,-n),
          "Set the meter formula equal to the limit, convert the logarithm to a power of ten and multiply by the reference."),
          P("Find the intensity available for the speakers after accounting for the background. Give your answer in standard form.",2,std(10-a,-n),
            "Subtract the background from the greatest allowed intensity using a common power of ten."),
          P("Find the maximum number of these speakers that can run together.",2,ans.int(count),
            "Divide the available intensity by the intensity per speaker. Use the greatest whole number at or below the result."),
          P("The crew adds one more speaker beyond that maximum. Find by how much the combined intensity exceeds the limit. Give your answer in standard form.",2,std(b-remainder,-n),
            "Add the background to the total speaker intensity, then subtract the greatest allowed intensity.")];
      }
      return {stem,table,parts,params:{p,q,swap,n,a,b,m}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
