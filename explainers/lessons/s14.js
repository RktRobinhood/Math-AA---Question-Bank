(() => {
 const keyGroups=[
  [2,['2','0','enter','2','0','enter','2','0','enter','2','0','enter'],'Fill expt with four expected counts of 20.'],
  [15,['menu','4','4','7'],'Open χ² GOF, not the two-way test.'],
  [21,['o','b','s','tab','e','x','p','t','tab','3','enter'],'Choose obs, expt and 3 degrees of freedom.']
 ];
 const labels={menu:'Menu',tab:'Tab',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S14={
  title:'Chi-square goodness of fit',duration:325,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/s14/',clips:{}},
  calculator:{kind:'chi-square-goodness-of-fit',obs:[32,18,16,14],
   replay:keyGroups.flatMap(([at,keys])=>keys.map((key,i)=>[at+i,key])),
   steps:keyGroups.map(([,keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/chi-square-goodness-of-fit/index.html?mode=try'},
  beats:[
   {id:'S14-01',at:0,voiceEnd:26,name:'Compare what happened with what the model predicts',heading:'Does this die look fair?',mark:'HOOK',
    visual:'stats-gof-die',diagramEnd:19,lines:[],write:[],
    spoken:'A die lands on two a little more often than on one. That alone does not make it unfair. Roll it sixty times and compare the pattern with what a fair die predicts. Goodness of fit asks whether the whole pattern is unusually far from the claimed model.'},
   {id:'S14-02',at:33,voiceEnd:72,name:'Convert model probabilities into expected counts',heading:'The model predicts counts.',mark:'METHOD',
    lines:[['m','E_i=np_i'],['m','\\chi^2=\\displaystyle\\sum\\dfrac{(O_i-E_i)^2}{E_i}'],['m','df=k-1\\quad\\text{for a fully specified model}']],write:[[2,9],[13,13],[29,14]],
    spoken:'The null says the category probabilities are what the model claims. Multiply each probability by the sample size to get its expected count. Check that the expected counts are large enough. Square each gap and divide by its expected count. For k categories with no probabilities estimated from these data, use k minus one degrees of freedom. Large statistics count against the model, so read the upper tail.'},
   {id:'S14-03',at:84,voiceEnd:127,name:'Interpret a small discrepancy without proving the model',heading:'A small gap is not evidence against fairness.',mark:'WORKED EXAMPLE',
    visual:'stats-gof-die',diagramEnd:19,
    lines:[['m','E_i=60\\times\\dfrac{1}{6}=10'],['m','\\chi^2=\\dfrac{4+4+1+1}{10}=1'],['m','df=5,\\quad p\\approx0.963']],write:[[2,11],[15,11],[30,11]],
    spoken:'The counts from face one to face six are eight, twelve, nine, eleven, ten and ten. Expect ten of each. The four nonzero squared gaps are four, four, one and one. Divide their sum by ten: chi-square is one. With five degrees of freedom the p-value is about zero point nine six three. There is not enough evidence against a fair die. That does not prove it is fair.'},
   {id:'S14-04',at:138,voiceEnd:159,name:'Your turn: test an equal-probability spinner',heading:'Do the colours look equally likely?',mark:'YOUR TURN',
    visual:'stats-gof-spinner',diagramEnd:15,
    lines:[['m','\\alpha=0.05']],write:[[2,8]],
    spoken:'A spinner is claimed to give four equally likely colours. Across eighty spins we observe thirty-two, eighteen, sixteen and fourteen. Start with the four expected frequencies, then decide whether the results support rejecting the claim at five percent.'},
   {id:'S14-05',at:163,voiceEnd:163,name:'Think',heading:'Find the expected counts.',mark:'PAUSE & SOLVE',
    visual:'stats-gof-pause',challenge:true,hint:'Share 80 equally among four colours.',spoken:'',lines:[],write:[]},
   {id:'S14-06',at:203,voiceEnd:244,name:'Use the right-tail probability to test equal chances',heading:'The observed gap is unusually large.',mark:'SOLUTION',
    visual:'stats-gof-compare',diagramEnd:27,
    lines:[['m','E_i=20'],['m','\\chi^2=\\dfrac{144+4+16+36}{20}=10'],['m','df=3,\\quad p\\approx0.0186<0.05']],write:[[2,9],[13,12],[28,13]],
    spoken:'Expect twenty of each colour. The squared gaps are one hundred forty-four, four, sixteen and thirty-six. Dividing their sum by twenty gives ten. With three degrees of freedom, the upper-tail p-value is about zero point zero one eight six. Reject equal colour probabilities at five percent. This tells us they are not all equal, not what the replacement probabilities are.'},
   {id:'S14-07',at:253,voiceEnd:293,name:'TI-Nspire: use observed and expected lists',heading:'Use two lists in χ² GOF.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','\\chi^2=10,\\quad p\\approx0.0186']],write:[[30,8]],
    spoken:'Start in Lists and Spreadsheet with the observed list named obs. Type twenty in each row of expt in the same colour order. Open Statistics, Stat Tests and Chi-square Goodness of Fit. Choose obs for Observed List, expt for Expected List, and three degrees of freedom. Press Enter. Read the statistic and P Val. Use the p-value, not the statistic itself, when you compare with five percent.'},
   {id:'S14-08',at:304,voiceEnd:320,name:'Distinguish goodness of fit from independence',heading:'One distribution or two variables?',mark:'KEEP THIS',
    lines:[['t','Goodness of fit: one variable against a model.'],['t','Independence: an association between variables.']],write:[[1,7],[9,9]],
    spoken:'Use goodness of fit to compare one categorical variable with its claimed distribution. Use the two-way independence test to ask whether two categorical variables are associated. The statistic uses the same idea. Where the expected counts come from is different.'}
  ]};
})();
