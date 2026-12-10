(() => {
 const groups=[
  [4.1,['1','2','plus','4','mul','trig','1','x','rparen','enter'],'In RAD, plot 12 + 4 sin(x).'],
  [9,['tab','1','4','enter'],'Plot 14 as the second graph.'],
  [13,['menu','6','4','0','enter','1','enter'],'Analyze Graph → Intersection: bracket from 0 to 1.'],
  [18.5,['menu','6','4','2','enter','3','enter'],'Repeat from 2 to 3.'],
  [24,['menu','6','4','6','enter','7','enter'],'Repeat from 6 to 7.']
 ];
 const labels={plus:'+',mul:'×',trig:'Trig',x:'x',rparen:')',enter:'Enter',tab:'Tab',menu:'Menu'};
 window.QB_EXPLAINERS.lessons.G21={
  title:'Find every trigonometric solution on a graph',duration:168.3,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/g21/', clips:{'G21-01':'G21-01.mp3','G21-02':'G21-02.mp3','G21-03':'G21-03.mp3','G21-04':'G21-04.mp3','G21-06':'G21-06.mp3','G21-07':'G21-07.mp3'}},
  calculator:{kind:'intersection',scratchpadGraph:true,window:{x0:0,x1:8,y0:7,y1:17},
   replay:groups.flatMap(([,keys])=>keys).map((key,i)=>[[3.8,4,4.3,4.6,4.8,5,5.2,5.3,5.7,6.1,6.5,7.3,7.7,8.1,10.2,11,12.5,15.2,15.6,16,16.4,16.9,17.2,17.4,17.7,18,18.4,18.8,19.1,19.3,19.5,19.7,20.1,20.5,21.3][i],key]),
   steps:groups.map(([,keys,message])=>[...keys.map(k=>labels[k]??k),message]),
   pathByCourse:{'ai-hl':'../calculator-skills/trig-interval/index.html?course=ai-hl&mode=try&fn=cos&level=0.5&unit=rad&left=0&right=11&lc=1&rc=1'}},
  beats:[
   {id:'G21-01',at:0,voiceEnd:14.3,name:'A buoy passes the same height more than once',heading:'Same height. Different times.',mark:'HOOK',
    visual:'trig-interval-buoy-sweep',diagramEnd:16,write:[],lines:[],
    spoken:'A buoy bobs past a marker, then comes back down past it. It has reached the same height twice already. If you ask a calculator for one intersection and stop, you can get a correct time and still miss most of the answer.'},
   {id:'G21-02',at:19.5,voiceEnd:35.4,name:'Choose an interval and two graphs',heading:'Plot the height and the target.',mark:'METHOD',
    write:[[3,4.2],[7.2,7]],lines:[['m','h(t)=12+4\\sin t,\\quad 0\\le t\\le8'],['m','y=14,\\quad 7\\le y\\le17']],
    spoken:'The model runs for eight seconds. Graph the height and a horizontal line at fourteen. Set radians because the model uses sine of t in radians. A height window of seven to seventeen lets us see the full wave and the line.'},
   {id:'G21-03',at:38.9,voiceEnd:69.1,name:'TI-Nspire: isolate each crossing',heading:'One bracket per crossing.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    write:[],lines:[],
    spoken:'The window is already set from zero to eight. Enter twelve plus four sine x, then use Tab to enter fourteen as the second function. Open Menu, Analyze Graph, Intersection. Bracket the first crossing between zero and one. Repeat between two and three, then between six and seven. Read the x coordinate each time: about zero point five two four, two point six two, and six point eight one seconds.'},
   {id:'G21-04',at:72.6,voiceEnd:85.8,name:'Your turn: find all three model times',heading:'Find every time the height is 4.',mark:'YOUR TURN',
    write:[[2.5,4.5],[7,6]],lines:[['m','g(t)=3+2\\cos t,\\quad 0\\le t\\le11'],['m','g(t)=4']],
    spoken:'Try a different height model. Find every time between zero and eleven seconds when three plus two cosine t equals four. Use a window that shows the model and the target, and check the whole interval.'},
   {id:'G21-05',at:89.5,voiceEnd:89.5,name:'Think',heading:'Sweep the whole interval.',mark:'PAUSE & SOLVE',
    write:[],lines:[],hint:'In radians, plot the model and y = 4, or plot cos(x) and y = 0.5. How many crossings occur by t = 11?',challenge:true,spoken:''},
   {id:'G21-06',at:129.5,voiceEnd:147.4,name:'Check the time window before including a root',heading:'Stop at 11 seconds.',mark:'SOLUTION',
    visual:'trig-interval-cosine-check',diagramEnd:16,
    write:[[2.5,3.6],[6.1,9]],lines:[['m','\\cos t=0.5'],['m','t\\approx 1.05,\\ 5.24,\\ 7.33\\text{ s}']],
    spoken:'The two graphs cross at about one point zero five, five point two four, and seven point three three seconds. The next crossing is around eleven point five two, outside our interval. The calculator practice uses the same equation rearranged as cosine t equals one half.'},
   {id:'G21-07',at:150.9,voiceEnd:164.8,name:'Remember the whole window, not just the first hit',heading:'Scan, bracket, check.',mark:'RECAP',
    write:[[2.5,10]],lines:[['t','Bracket each hit. Keep only the times in the interval.']],
    spoken:'Read the interval first. Use a graph window that shows the whole interval and both curves. Run Intersection once for each crossing, and report only the time coordinates inside the allowed interval.'}
  ]
 };
})();
