(() => {
 const groups=[
  [['menu','6','7','8'],'Open the χ² 2-way Test.'],
  [['a','tab','enter'],'Use the observed-count matrix a.'],
  [['s','t','a','t','dot','e','x','p','m','a','t','enter'],'Check the expected counts with stat.expmat.']
 ];
 const labels={menu:'Menu',tab:'Tab',enter:'Enter',dot:'.'};
 const times=[10.6,10.9,12.5,13.8,16.1,16.7,17.3,23.5,23.8,24.2,24.5,24.9,25.2,25.6,25.9,26.3,26.6,27,27.3]; // FAL-1886: keys follow the George narration in S13-07
 window.QB_EXPLAINERS.lessons.S13={
 title:'Hypothesis tests and chi-square independence',duration: 255.2,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/s13/', clips:{'S13-01':'S13-01.mp3','S13-02':'S13-02.mp3','S13-03':'S13-03.mp3','S13-04':'S13-04.mp3','S13-06':'S13-06.mp3','S13-07':'S13-07.mp3','S13-08':'S13-08.mp3'}},
 calculator:{kind:'chi-square-independence',counts:[[25,15,10],[15,20,15]],
  replay:groups.flatMap(([keys])=>keys).map((key,i)=>[times[i],key]),
  steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
  path:'../calculator-skills/chi-square-independence/index.html?mode=try'},
 beats:[
  {id:'S13-01',at:0,voiceEnd:16.5,name:'Could chance explain the difference?',heading:'Different counts. Real association?',mark:'HOOK',
   visual:'stats-chi-observed',diagramEnd:18,lines:[],write:[],
   spoken:'At two school sites, one group seems to take the bus much more often. A few people choosing differently can change the numbers. A chi-square test asks whether the whole table differs more than we would usually expect if site and travel choice were independent.'},
  {id:'S13-02',at:21.5,voiceEnd:46.6,name:'Build expected counts under independence',heading:'What would independence predict?',mark:'METHOD',
   visual:'stats-chi-expected',diagramEnd:22,
   lines:[['m','E=\\dfrac{\\text{row total}\\times\\text{column total}}{\\text{grand total}}'],['m','\\chi^2=\\displaystyle\\sum\\dfrac{(O-E)^2}{E}'],['m','df=(r-1)(c-1)']],write:[[11.8,7.8],[19.6,7.8],[27.4,11]],
   spoken:'Start with the null hypothesis: the variables are independent. If forty of one hundred students take the bus, independence predicts the same proportion at each site. A site with fifty students would expect twenty bus riders. Compare observed to expected in every cell. Each squared difference is divided by its expected count; add those pieces for chi-square.'},
  {id:'S13-03',at:63.4,voiceEnd:94.1,name:'Read the right-tail probability and decide',heading:'How unusual is χ² = 8.46?',mark:'WORKED EXAMPLE',
   visual:'stats-chi-tail',diagramEnd:31,
   lines:[['m','df=(2-1)(3-1)=2'],['m','p\\approx0.0146<0.05'],['t','Reject independence.']],write:[[11.9,6.6],[18.5,7.2],[25.7,9]],
   spoken:'For the two sites, the null says site and travel choice are independent. The alternative says they are associated. The statistic is about eight point four six. With two degrees of freedom, a chi-square at least this large has probability about zero point zero one four six if the null is true. That is below the five percent significance level. Reject the null: there is evidence of association, not evidence that the site causes the choice.'},
  {id:'S13-04',at:101.6,voiceEnd:118.1,name:'Your turn: test the second sample',heading:'What about this sample?',mark:'YOUR TURN',
   visual:'stats-chi-try',diagramEnd:16,lines:[['m','\\alpha=0.05']],write:[[13.7,7]],
   spoken:'In order: bus, bike, walk. Site A has twenty-five, fifteen, ten. Site B has fifteen, twenty, fifteen. Find Site A’s expected bus count. Test the same hypotheses at five percent.'},
  {id:'S13-05',at:125.8,voiceEnd:125.8,name:'Think',heading:'Expected bus count?',mark:'PAUSE & SOLVE',
   visual:'stats-chi-pause',challenge:true,hint:'Use the row and column totals.',spoken:'',
   lines:[],write:[]},
  {id:'S13-06',at:170.8,voiceEnd:195.8,name:'Interpret a result above the significance level',heading:'Not enough evidence this time.',mark:'SOLUTION',
   visual:'stats-chi-try-tail',diagramEnd:30,
   lines:[['m','E_{\\text{A,bus}}=\\dfrac{50\\times40}{100}=20'],['m','\\chi^2\\approx4.21,\\quad p\\approx0.122'],['t','Do not reject independence.']],write:[[4.9,8.7],[13.6,7.2],[20.8,8]],
   spoken:'Fifty students are from Site A and forty of the hundred chose bus, so the expected bus count for Site A is twenty. The smallest expected count is twelve point five, which is large enough here. The p-value is about zero point one two two, above zero point zero five. There is insufficient evidence of an association. That does not prove independence.'},
  {id:'S13-07',at:204.3,voiceEnd:234.3,name:'TI-Nspire: test the observed matrix',heading:'Test observed counts, not totals.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
   lines:[['m','p\\approx0.122']],write:[[18.5,8]],
   spoken:'This two-by-three matrix is already stored as A. It contains observed counts only, no row totals, column totals or percentages. Open Statistics, Stat Tests, then Chi-square two-way Test. Enter A as the observed matrix. Read chi-square, P Val and degrees of freedom. Then enter stat dot exp mat for expected counts. These are the counts the null model predicts.'},
  {id:'S13-08',at:237.8,voiceEnd:250.5,name:'State, check, compare, conclude',heading:'A p-value assumes the null.',mark:'KEEP THIS',
   lines:[['t','State hypotheses. Check expected counts.'],['t','Compare p with α. Conclude in context.']],write:[[2.5,5.4],[7.9,6]],
   spoken:'The p-value assumes the null is true. It is not the probability that the null is true. Check the expected counts, compare p with your significance level, and conclude in the language of the question.'}
 ]};
})();
