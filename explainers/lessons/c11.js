(() => {
 const title='Kinematics: displacement, velocity, speed and total distance';
 const problem=[['m','v(t)=4-t,\\quad 0\\le t\\le6'],['t','Find the displacement and the total distance travelled.']];
 function integral(lo,hi,times){
  const keys=['menu','6','6',String(lo),'enter',String(hi),'enter'];
  return {kind:'density-integral',expr:'4-x',bounds:[lo,hi],replay:keys.map((key,i)=>[times[i],key]),
   steps:[['Menu','6','6','With the velocity plotted, choose Analyze Graph, then Integral.'],
    [String(lo),'Enter','Enter the lower time bound.'],[String(hi),'Enter','Enter the upper time bound and read the signed result.']]};
 }
 window.QB_EXPLAINERS.lessons.C11={
  title,duration: 283.1,board:'pen',audio: {status:'ready', clipDirectory:'audio/c11/', clips:{'C11-01':'C11-01.mp3','C11-02':'C11-02.mp3','C11-03':'C11-03.mp3','C11-04':'C11-04.mp3','C11-05':'C11-05.mp3','C11-07':'C11-07.mp3','C11-08':'C11-08.mp3','C11-09':'C11-09.mp3','C11-10':'C11-10.mp3'}},
  calculators:{forward:integral(0,4,[7.9,8.8,9.6,10.8,11.2,11.5,12.5]),back:integral(4,6,[2.5,2.7,3,3.2,3.4,3.7,3.9])},
  beats:[
   {id:'C11-01',at:0,voiceEnd:17.6,name:'Track a trip with two changes of direction',heading:'Where it finished is not how far it went.',mark:'HOOK',
    visual:'calc-motion-trip',diagramEnd:25,lines:[],write:[],
    spoken:'A toy car rolls forwards, reverses past its start, then rolls forwards again. It finishes just five metres to the left of where it began, but it travelled much farther. Displacement is where you end compared with where you started. Distance counts every leg.'},
   {id:'C11-02',at:28.5,voiceEnd:53,name:'Position, velocity, acceleration and speed',heading:'Velocity has a sign. Speed does not.',mark:'METHOD',
    lines:[['m',"v=s',\\quad a=v',\\quad\\text{speed}=|v|"],['m','\\Delta s=\\displaystyle\\int_a^b v(t)\\,\\mathrm dt'],['m','D=\\displaystyle\\int_a^b |v(t)|\\,\\mathrm dt']],write:[[2.5,11],[15.3,6.6],[21.9,12]],
    spoken:'The derivative of position is velocity. Differentiate velocity to get acceleration. A negative velocity says the object moves in the negative direction. Its speed is the positive magnitude of the velocity, or zero. Integrate velocity for signed displacement. For distance, integrate speed, or split the signed areas where the object changes direction.'},
   {id:'C11-03',at:65.9,voiceEnd:92.8,name:'Find the stopping times from a velocity graph',heading:'Split where the velocity changes sign.',mark:'WORKED EXAMPLE',
    visual:'calc-motion-quadratic',diagramEnd:27,
    lines:[['m','v(t)=6(t-1)(t-4),\\quad 0\\le t\\le5'],['m','v(t)=0\\ \\text{at}\\ t=1,4'],['m','S(t)=2t^3-15t^2+24t']],
    write:[[2.5,7.2],[9.7,6],[15.7,13]],
    spoken:'The car’s velocity is six times t minus one times t minus four. It changes direction at one and four seconds. The graph is above the axis, then below, then above again. Expand and integrate to get two t cubed minus fifteen t squared plus twenty-four t. Call this S. Only differences of S matter, so the integration constant cancels.'},
   {id:'C11-04',at:98.1,voiceEnd:120.7,name:'Add signed areas or add magnitudes',heading:'The middle leg is not negative distance.',mark:'WORKED EXAMPLE',
    lines:[['m','S(0)=0,\\quad S(1)=11'],['m','S(4)=-16,\\quad S(5)=-5'],['m','\\Delta s=11-27+11=-5\\text{ m}'],['m','D=11+27+11=49\\text{ m}']],
    write:[[3.8,4.8],[8.6,5.9],[14.5,6],[20.5,9]],
    spoken:'At zero, one, four and five seconds, S is zero, eleven, negative sixteen and negative five. The legs move eleven metres forward, twenty-seven back and eleven forward again. Add the signed values to get a displacement of negative five metres. Add their magnitudes to get a distance of forty-nine metres.'},
   {id:'C11-05',at:131.1,voiceEnd:146.1,name:'Your turn: read a linear velocity graph',heading:'When does it reverse?',mark:'YOUR TURN',
    lines:problem,write:[[2.5,5.4],[7.9,11]],
    spoken:'A second car has velocity four minus t for the first six seconds. Find its displacement and the distance it travels. Sketch the velocity graph first. Which side of the time axis is each triangular area on?'},
   {id:'C11-06',at:153.5,voiceEnd:153.5,name:'Think',heading:'Draw the two triangular regions.',mark:'PAUSE & SOLVE',
    lines:problem,write:[[0,1],[0,1]],hint:'The velocity is zero at four seconds. Keep the signs on the two areas.',challenge:true,spoken:''},
   {id:'C11-07',at:197.5,voiceEnd:218.6,name:'Reveal: add or subtract the triangles',heading:'The same two areas answer two questions.',mark:'SOLUTION',
    visual:'calc-motion-linear',diagramEnd:28,
    lines:[['m','A_1=\\tfrac12(4)(4)=8\\text{ m}'],['m','A_2=-\\tfrac12(2)(2)=-2\\text{ m}'],['m','\\Delta s=8-2=6\\text{ m}'],['m','D=8+2=10\\text{ m}']],
    write:[[2.5,5.4],[7.9,6],[13.9,5.4],[19.3,10]],
    spoken:'The first triangle has base four and height four, so its signed area is positive eight. The second triangle has base two and height two below the axis, so its signed area is negative two. The displacement is six metres forward. The distance is ten metres, because the two metres back still count as travel.'},
   {id:'C11-08',at:230.3,voiceEnd:245.1,name:'TI-Nspire: integrate the forward leg',heading:'Keep the calculator result signed.',mark:'TI-NSPIRE CALCULATOR',calculator:'forward',
    lines:[['m','\\displaystyle\\int_0^4(4-t)\\,\\mathrm dt=8']],write:[[12.5,9]],
    spoken:'On the calculator the horizontal variable is x, but it stands for time here. Graph four minus x. Use Analyze Graph, Integral, and enter zero then four. The first signed area is eight.'},
   {id:'C11-09',at:255.3,voiceEnd:271,name:'TI-Nspire: integrate the backward leg',heading:'Change the sign only when counting distance.',mark:'TI-NSPIRE CALCULATOR',calculator:'back',
    lines:[['m','\\displaystyle\\int_4^6(4-t)\\,\\mathrm dt=-2']],write:[[3.9,9]],
    spoken:'For the second leg use four then six. The calculator gives negative two. Add negative two when finding displacement. Add positive two when finding distance. Always split at the reversal before adding magnitudes.'},
   {id:'C11-10',at:274.5,voiceEnd:279.6,name:'Recap',heading:'Signed for displacement. Magnitudes for distance.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Find the reversals. Keep or ignore signs depending on what the question asks.'}
  ]};
})();
