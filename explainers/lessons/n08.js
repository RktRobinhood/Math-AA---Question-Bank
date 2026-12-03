window.QB_EXPLAINERS.lessons.N08={
 title:'Infinite geometric series: how infinity can have a finite total',duration: 205.3,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/n08/', clips:{'N08-01':'N08-01.mp3','N08-02':'N08-02.mp3','N08-03':'N08-03.mp3','N08-04':'N08-04.mp3','N08-06':'N08-06.mp3','N08-07':'N08-07.mp3'}},
 beats:[
  {id:'N08-01',at:0,voiceEnd:16.8,name:'Always half the gap',heading:'Half the gap. Then half again.',mark:'HOOK',
   visual:'half-to-wall',diagramEnd:16,write:[[6.2,8]],lines:[['m','\\frac12+\\frac14+\\frac18+\\cdots=1']],
   spoken:'Walk halfway to a wall. Now walk half the gap that remains, and do that again. There are infinitely many steps in our model, but the total distance is just the original gap. Infinite tells you how many terms there are, not how large the sum must be.'},
  {id:'N08-02',at:20.3,voiceEnd:45.2,name:'When the sum converges',heading:'Check the ratio first.',mark:'CONVERGENCE',
   visual:'alternating-limit',diagramEnd:31,write:[[6.6,6],[12.6,5.4],[18,7]],
   lines:[['m','S_n=\\frac{u_1(1-r^n)}{1-r}'],['m','|r|<1\\quad\\Rightarrow\\quad r^n\\to0'],['m','S_\\infty=\\frac{u_1}{1-r}']],
   spoken:'If the magnitude of the ratio is less than one, its powers get closer and closer to zero. In the finite sum formula, the term r to the n vanishes in the limit. What remains is the first term divided by one minus the ratio. If the ratio is negative, the partial sums can go above and below the same limit. The strict condition is still the same.'},
  {id:'N08-03',at:54.8,voiceEnd:77.3,name:'Recover the ratio',heading:'A total can tell you the ratio.',mark:'WORKED EXAMPLE',
   write:[[5.4,5.4],[10.8,7.1],[17.9,8]],lines:[['m','27=\\frac{18}{1-r}'],['m','27-27r=18\\quad\\Rightarrow\\quad r=\\frac13'],['m','u_4=18(\\tfrac13)^3=\\frac23']],
   spoken:'The first term is eighteen and the total to infinity is twenty-seven. Substitute, then multiply by one minus r. Twenty-seven minus twenty-seven r equals eighteen, so the ratio is one third. This is in the convergence interval. The fourth term is eighteen times a third cubed. It is two thirds.'},
  {id:'N08-04',at:84.2,voiceEnd:103.3,name:'Your turn',heading:'Now the ratio depends on x.',mark:'YOUR TURN',
   write:[[2.5,7],[9.5,7]],lines:[['m','3+3(2x-1)+3(2x-1)^2+\\cdots'],['t','When does it converge? Find the sum at x = 0.2.']],
   spoken:'Try a series that starts at three. The second term is three times two x minus one, and the next term has that bracket squared. Find the values of x that make it converge. Then find the sum when x is zero point two. First identify what gets multiplied at every step.'},
  {id:'N08-05',at:106.8,voiceEnd:106.8,name:'Think',heading:'Find the common ratio.',mark:'PAUSE & SOLVE',
   write:[[0,1],[0,1]],lines:[['m','3+3(2x-1)+3(2x-1)^2+\\cdots'],['t','When does it converge? Find the sum at x = 0.2.']],
   hint:'Set the ratio strictly between −1 and 1.',challenge:true,spoken:''},
  {id:'N08-06',at:151.8,voiceEnd:180.7,name:'A negative ratio still works',heading:'The totals bounce inward.',mark:'SOLUTION',
   visual:'alternating-limit',diagramEnd:31,write:[[2.5,11],[13.9,7],[22.7,8]],
   lines:[['m','-1<2x-1<1\\quad\\Rightarrow\\quad0<x<1'],['m','x=0.2\\quad\\Rightarrow\\quad r=-0.6'],['m','S_\\infty=\\frac{3}{1.6}=\\frac{15}{8}']],
   spoken:'The ratio is two x minus one. Put it strictly between negative one and one. Add one across the inequality, then divide by two: x is strictly between zero and one. At zero point two, the ratio is negative zero point six, so the terms alternate but the series still converges. Three divided by one point six is fifteen eighths. The totals bounce towards that value.'},
  {id:'N08-07',at:186.3,voiceEnd:199.3,name:'Takeaway',heading:'Check first. Sum second.',mark:'KEEP THIS',
   write:[[2.7,6],[11.5,4]],lines:[['m','|r|<1'],['m','S_\\infty=\\frac{u_1}{1-r}']],
   spoken:'An infinite sum formula begins with a condition. For a nonzero first term, if the ratio has magnitude one or more the series does not converge. Check the ratio before using the formula.'}
 ]
};
