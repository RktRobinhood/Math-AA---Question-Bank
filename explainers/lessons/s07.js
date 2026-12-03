(() => {
 const formal=[
  ['m','P(A\\mid B)=\\dfrac{P(A\\cap B)}{P(B)}'],
  ['m','P(B)>0'],
  ['m','\\text{Independent: } P(A\\cap B)=P(A)P(B)']
 ];
 window.QB_EXPLAINERS.lessons.S07={
 title:'Conditional probability and independence',duration:263,board:'pen',
 audio:{status:'pending',clipDirectory:'audio/s07/',clips:{}},
 boardsByCourse:{'aa-sl':{'S07-02':formal},'aa-hl':{'S07-02':formal}},
 beats:[
  {id:'S07-01',at:0,voiceEnd:21,name:'Shrink the sample space',heading:'What changes when you know B happened?',mark:'HOOK',
   visual:'stats-condition-shrink',diagramEnd:16,write:[],lines:[],
   spoken:'At first you’re choosing from everybody. Then you learn the person is in group B. Now only the people in B can be picked. The part you want is the overlap, but what you compare it to has changed.'},
  {id:'S07-02',at:27,voiceEnd:62,name:'Choose the denominator and test independence',heading:'Given B means look only inside B.',mark:'METHOD',
   visual:'stats-condition-compare',diagramEnd:26,write:[[2,13],[17,8],[28,12]],
   lines:[['t','Count the overlap out of the B group.'],['t','B must have positive probability.'],['m','\\text{Independent: } P(A\\cap B)=P(A)P(B)']],
   spoken:'For A given B, compare the overlap with the whole of B. If B has no chance of happening, this ratio is not defined. When knowing B makes no difference to the chance of A, the events are independent. You can also check whether the overlap equals the product of the original probabilities. Mutually exclusive events don’t overlap at all. If both have positive probability, they can’t be both mutually exclusive and independent.'},
  {id:'S07-03',at:74,voiceEnd:117,name:'Find a situation that overlaps and is independent',heading:'Half of the group, half of everyone.',mark:'WORKED EXAMPLE',
   visual:'stats-condition-ratio',diagramEnd:37,
   write:[[2,12],[16,12],[29,11]],lines:[['m','P(A)=0.5,\\quad P(B)=0.4'],
    ['m','P(A\\mid B)=\\dfrac{0.2}{0.4}=0.5'],['m','0.5\\cdot0.4=0.2']],
   spoken:'Half of everybody is in A. Forty percent are in B, and twenty percent are in both. Once you know B, twenty out of forty are in A: still a half. Knowing B hasn’t changed the chance of A. You can see the same thing another way: a half times zero point four is zero point two, matching the overlap. They’re independent, but they do happen together.'},
  {id:'S07-04',at:127,voiceEnd:148,name:'Your turn: choose from the sport group',heading:'Use the survey to answer two questions.',mark:'YOUR TURN',
   visual:'stats-condition-survey',diagramEnd:16,
   write:[[1,10],[13,7]],lines:[['t','100 students: 40 music, 50 sport, 20 both.'],['m','P(M\\mid S)=\\,?']],
   spoken:'Out of a hundred students, forty study music, fifty take sport, and twenty do both. What is the chance a randomly chosen sport student studies music? Do the proportions show independence in this group? Are the events mutually exclusive?'},
  {id:'S07-05',at:151,voiceEnd:151,name:'Think',heading:'Which group are you choosing from?',mark:'PAUSE & SOLVE',
   visual:'stats-condition-survey-pause',
   write:[[0,1],[0,1]],lines:[['t','100 students: 40 music, 50 sport, 20 both.'],['m','P(M\\mid S)=\\,?']],
   hint:'Start with the 50 students who take sport. Compare their music rate with the music rate among all 100.',challenge:true,spoken:''},
  {id:'S07-06',at:191,voiceEnd:229,name:'Compare within sport and across the survey',heading:'Same proportion. Nonzero overlap.',mark:'SOLUTION',
   visual:'stats-condition-survey-solve',diagramEnd:35,
   write:[[4,13],[18,10],[30,11]],lines:[['m','P(M\\mid S)=\\dfrac{20}{50}=0.4'],
    ['m','P(M)=\\dfrac{40}{100}=0.4'],['m','P(M\\cap S)=0.2=0.4\\cdot0.5']],
   spoken:'Among fifty sport students, twenty study music. That’s zero point four. Among all one hundred students, forty study music. Again, zero point four. The observed proportions satisfy independence in this group. That does not automatically generalize beyond this survey. The events are not mutually exclusive here: twenty students take both subjects.'},
  {id:'S07-07',at:240,voiceEnd:258,name:'Distinguish exclusion from independence',heading:'No overlap is not the same as no change.',mark:'KEEP THIS',
   visual:'stats-condition-summary',diagramEnd:1,write:[[2,12]],lines:[['t','Given B? Make B your denominator.']],
   spoken:'Given B tells you which group to use. Independence asks whether the chance changes once you know that. Mutual exclusion asks whether the two events can happen together. Those are different tests.'}
 ]};
})();
