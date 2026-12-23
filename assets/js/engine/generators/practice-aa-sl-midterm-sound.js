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
  const ratiocol=M("\\dfrac{I}{I_0}");
  const modes=[
    ["read-a-sound-meter",1,"Use exact powers of ten to read a sound meter",["1.5"],["SL1.5.exp-log-form","SL1.5.log-context"]],
    ["recover-a-test-intensity-ratio",2,"Convert a meter reading back to an intensity ratio",["1.5"],["SL1.5.exp-log-form","SL1.5.log-context"]],
    ["compare-two-intensities",3,"Use the quotient law to compare two test sounds",["1.7"],["SL1.7.log-laws"]],
    ["combine-two-intensities",4,"Add intensities before taking the logarithm",["1.7","1.1"],["SL1.7.log-laws","SL1.1.add-subtract"]],
    ["choose-how-many-speakers",5,"Use a limit in decibels to find a number of speakers",["1.7","1.1"],["SL1.7.log-equations","SL1.1.add-subtract"]]
  ];
  for(const [unknown,level,title,syllabus,skills] of modes)register({
    type:"t1-midterm-sound-meter",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus,skills,unknown,title,
    representation:"table",levels:[level],calculator:level===4,format:"value",situationKey:"school-show-sound-meter",
    build({rng:r}){
      const p=r.int(1,3),q=p+r.int(1,3),swap=r.pick([true,false]);
      const n=r.int(4,10),u=12-n,a=r.int(2,6),b=r.int(2,4),m=r.int(1,3);
      const intro="Students are testing the sound for a school show. The reading on a sound meter is "+M("S=10\\log_{10}\\left(\\dfrac{I}{I_0}\\right)")+" decibels (dB), where "+M("I")+" is the intensity of the sound and "+M("I_0")+" is a fixed reference intensity.";
      const add=" When there is more than one sound, the total intensity is the sum of the intensities.";
      const reference=" Here "+M("I_0="+ten(-12))+" "+W+".";
      let stem=intro,table,parts;
      const pair=swap?[q,p]:[p,q], louder=swap?"A":"B";
      if(level===1){
        table={head:["Test",ratiocol],rows:[["A",M(ten(pair[0]))],["B",M(ten(pair[1]))]]};
        parts=[P("Find the meter reading for test A, in dB.",1,ans.int(10*pair[0]),M("10\\log_{10}("+ten(pair[0])+")="+10*pair[0])+"."),
          P("Find how much greater the meter reading is for the louder test than for the quieter test, in dB.",1,ans.int(10*(q-p)),"Find both meter readings, then subtract the smaller from the larger.")];
      }
      if(level===2){
        table={head:["Test","Meter reading (dB)"],rows:[["A",F(10*pair[0])],["B",F(10*pair[1])]]};
        parts=[P("Find the value of "+M("\\dfrac{I}{I_0}")+" for test A.",1,ans.int(10**pair[0]),
          "Divide the reading by "+F(10)+", then raise "+F(10)+" to that power."),
          P("Find how many times as great the intensity is in the louder test as in the quieter test.",2,ans.int(10**(q-p)),
            "Test "+louder+" has the higher meter reading. Convert each reading to an intensity ratio and divide.",M("\\dfrac{"+ten(q)+"}{"+ten(p)+"}="+ten(q-p))+".")];
      }
      if(level===3){
        table={head:["Setup","Intensity"],rows:[["A",I(a,-n+(swap?m:0))],["B",I(a,-n+(swap?0:m))]]};
        stem+=" Both intensities in the table are in "+W+".";
        parts=[P("Find how many times as great the intensity is for the louder setup as for the quieter setup.",2,ans.int(10**m),
          "Divide the larger intensity by the smaller. The numbers in front of the powers of ten cancel."),
          P("Find how much greater the meter reading is for the louder setup than for the quieter setup, in dB.",2,ans.int(10*m),
            "Subtract the two logarithms using the quotient law. The value of "+M("I_0")+" cancels, leaving "+M("10\\log_{10}("+ten(m)+")")+".") ,
          P("The intensity for the louder setup is now multiplied by "+M(ten(p))+". Find the increase in its meter reading, in dB.",1,ans.int(10*p),
            "The logarithm of the intensity ratio is "+M("\\log_{10}("+ten(p)+")="+p)+". Multiply by "+F(10)+".")];
      }
      if(level===4){
        const h=10-a+r.int(0,5),sum=a+h;
        table={head:["Source","Intensity"],rows:[["Background",I(a,-n)],["Speaker",I(h,-n)]]};
        stem+=reference+add+" Both intensities in the table are in "+W+".";
        parts=[P("Find the total intensity, in "+W+". Give your answer in standard form.",2,std(sum,-n),
          "Both sources are given to the same power of ten. Add the numbers in front, then write the result in standard form."),
          P("Find the meter reading when both sounds are present, in dB, to three significant figures.",2,ans.sf(10*Math.log10(sum*10**u),3),
            "Divide the total intensity by "+M("I_0")+", then use the formula for "+M("S")+"."),
          P("Find how much greater this reading is than the reading for the background sound alone, in dB, to three significant figures.",2,ans.sf(10*Math.log10(sum/a),3),
            "Divide the total intensity by the background intensity. The increase is "+F(10)+" times the logarithm of this ratio.")];
        return {stem,table,parts,params:{p,q,swap,n,a,b,m,h}};
      }
      if(level===5){
        const limit=10*(u+1),count=Math.floor((10-a)/b),remainder=10-a-count*b;
        table={head:["Source","Intensity"],rows:[["Background",I(a,-n)],["Each speaker",I(b,-n)]]};
        stem+=reference+add+" Both intensities in the table are in "+W+". The meter reading must be at most "+F(limit)+" dB.";
        parts=[P("Find the greatest total intensity allowed, in "+W+". Give your answer in standard form.",2,std(10,-n),
          "Set the meter formula equal to the limit, write it as a power of ten and multiply by "+M("I_0")+"."),
          P("Hence find the greatest total intensity allowed for the speakers, in "+W+". Give your answer in standard form.",2,std(10-a,-n),
            "Subtract the background from the greatest allowed intensity using a common power of ten."),
          P("Find the maximum number of speakers that can be used at the same time.",2,ans.int(count),
            "Divide the available intensity by the intensity per speaker. Use the greatest whole number at or below the result."),
          P("One more speaker than this maximum is used. Find how much greater the total intensity is than the greatest total intensity allowed, in "+W+". Give your answer in standard form.",2,std(b-remainder,-n),
            "Add the background to the total speaker intensity, then subtract the greatest allowed intensity.")];
      }
      return {stem,table,parts,params:{p,q,swap,n,a,b,m}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
