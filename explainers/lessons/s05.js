(() => {
 const replay=(reverse=false)=>{
  const x=[1,2,3,4],y=[3,5,6,8];
  return {kind:'linear-regression',x,y,at:3.5,
   replay:reverse // FAL-1885: keys follow the George narration in S05-08 / S05-07
    ?[[2.9,'menu'],[3.3,'4'],[3.7,'1'],[4.1,'3'],[5.5,'right'],[6.1,'down'],[8.5,'tab'],[8.9,'right'],[9.7,'enter'],[11.7,'enter']]
    :[[7.8,'menu'],[8.2,'4'],[9.1,'1'],[9.8,'3'],[10.7,'right'],[11.2,'tab'],[11.5,'right'],[11.9,'down'],[12.4,'enter'],[13,'enter']],
   steps:[['Menu','4','1','3','Open Linear Regression (mx+b).'],
    reverse?['→','↓','Tab','Choose original y: yval.']:['→','Tab','Choose original x: xval.'],
    reverse?['→','Enter','Choose original x: xval.']:['→','↓','Enter','Choose original y: yval.'],
    ['Enter','Read the fitted slope and intercept.']],
   path:'../calculator-skills/linear-regression/index.html?mode=try&x='+encodeURIComponent((reverse?y:x).join(','))+'&y='+encodeURIComponent((reverse?x:y).join(','))+'&at=3.5'};
 };
 window.QB_EXPLAINERS.lessons.S05={
 title:'Regression of x on y',duration: 255,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/s05/', clips:{'S05-01':'S05-01.mp3','S05-02':'S05-02.mp3','S05-03':'S05-03.mp3','S05-04':'S05-04.mp3','S05-06':'S05-06.mp3','S05-07':'S05-07.mp3','S05-08':'S05-08.mp3','S05-09':'S05-09.mp3'}},
 calculators:{forward:replay(),reverse:replay(true)},
 beats:[
  {id:'S05-01',at:0,voiceEnd:13.2,name:'Same points, different prediction',heading:'Which variable are you trying to predict?',mark:'HOOK',
   visual:'stats-reverse-opener',diagramEnd:21,lines:[],write:[],
   spoken:'You want to guess someone’s height from their shoe size. Now swap the question: you know their height and want to guess their shoe size. The points are the same, but the error you care about runs in a different direction.'},
  {id:'S05-02',at:24.5,voiceEnd:48.1,name:'Compare the residual directions',heading:'What error is each line minimizing?',mark:'METHOD',
   visual:'stats-reverse-directions',diagramEnd:29,
   lines:[['m','\\hat y=ax+b'],['m','\\hat x=cy+d'],['m','\\text{Both contain }(\\bar x,\\bar y)']],write:[[2.5,5.4],[7.9,5.4],[13.3,9]],
   spoken:'The line of y on x minimizes squared errors in y, the vertical gaps. The line of x on y minimizes squared errors in x, the horizontal gaps. Both pass through the mean point. Unless the data lie on a perfect straight line, with both variables changing, solving one line for the other variable does not give the second regression.'},
  {id:'S05-03',at:57,voiceEnd:84.8,name:'Separate the forecasts away from the mean',heading:'At the mean they agree. Then what?',mark:'WORKED EXAMPLE',
   visual:'stats-reverse-prediction',diagramEnd:42,
   lines:[['m','\\hat y=2x+3,\\quad\\hat x=0.4y-0.2'],['m','y=13:\\quad \\hat x=5'],['m','y=18:\\quad \\hat x=7\\;\\text{(not }7.5\\text{)}']],write:[[2.5,7.2],[9.7,6],[15.7,12]],
   spoken:'Both fitted lines go through five, thirteen. At y equals thirteen, both equations would give x equals five. Now take y equals eighteen. The regression of x on y gives zero point four times eighteen minus zero point two, which is seven. If you rearranged the y-on-x line instead, you’d get seven point five. Agreement at the mean does not make the fitted lines interchangeable.'},
  {id:'S05-04',at:102.5,voiceEnd:117.1,name:'Your turn: choose the response',heading:'Predict x when y is 20.',mark:'YOUR TURN',
   lines:[['m','\\hat x=0.6y+2'],['t','Why not rearrange it to predict y?']],write:[[2.5,6.6],[9.1,8]],
   spoken:'The fitted line is x hat equals zero point six y plus two. Predict x when y is twenty. Then explain why rearranging this line is not normally how we predict y from x.'},
  {id:'S05-05',at:123.1,voiceEnd:123.1,name:'Think',heading:'Read the left-hand side.',mark:'PAUSE & SOLVE',
   lines:[['m','\\hat x=0.6y+2'],['m','y=20,\\quad\\hat x=\\,?']],write:[[0,1],[0,1]],
   hint:'The fitted response is x. Substitute the given y directly.',challenge:true,spoken:''},
  {id:'S05-06',at:158.1,voiceEnd:174,name:'Solve, then choose the other fit when needed',heading:'Rearranging is not refitting.',mark:'SOLUTION',
   visual:'stats-reverse-directions',diagramEnd:30,lines:[['m','\\hat x=0.6(20)+2=14'],['t','To predict y, fit y on x.']],write:[[2.5,8.4],[10.9,10]],
   spoken:'Substitute twenty for y. Twelve plus two gives fourteen. Rearrangement is valid algebra, but it does not refit the data for vertical errors. If the requested prediction is y, use the separate regression of y on x.'},
  {id:'S05-07',at:191.6,voiceEnd:209.6,name:'TI-Nspire: fit y on x',heading:'First: use x to predict y.',mark:'TI-NSPIRE CALCULATOR',calculator:'forward',
   lines:[['m','\\hat y=1.6x+1.5']],write:[[13,8]],
   spoken:'The first sheet lists the original x values under x val and the original y values under y val. Use Menu, four, one, three and choose the lists in that order. The fitted slope is one point six and the intercept is one point five.'},
  {id:'S05-08',at:216.1,voiceEnd:238.9,name:'TI-Nspire: refit with the lists swapped',heading:'Now: use y to predict x.',mark:'TI-NSPIRE CALCULATOR',calculator:'reverse',
   lines:[['m','\\hat x\\approx0.6154y-0.8846']],write:[[12.8,10]],
   spoken:'Keep the same data columns. Swap the choices in the regression menu: choose y val as X List, the input, and x val as Y List, the response. Refit. The slope is about zero point six one five four, not one divided by one point six. This new equation predicts the original x from the original y.'},
  {id:'S05-09',at:242.4,voiceEnd:251.5,name:'Fit for what you want to predict',heading:'The response tells you which fit to use.',mark:'KEEP THIS',
   visual:'stats-reverse-summary',diagramEnd:1,lines:[],write:[],
   spoken:'Read the question’s direction before you choose a regression. The response on the left of the fitted equation should be the variable you’re trying to predict.'}
 ]};
})();
