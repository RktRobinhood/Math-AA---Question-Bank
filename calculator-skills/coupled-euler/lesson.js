(function(){"use strict";
const C=window.StatsLesson,$=id=>document.getElementById(id),stage=$("stage"),handheld=$("handheld-host"),lcd=$("lcd");
function num(value){
 const s=String(value??"").trim().replace(/−/g,"-");
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s))return null;
 const v=Number(s);return Number.isFinite(v)&&Math.abs(v)<=1e9?v:null;
}
const clone=x=>JSON.parse(JSON.stringify(x)), fmt=n=>String(Number(n.toPrecision(7))).replace(/-/g,"−");
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function parse(entry,val){return entry[2]?entry[2].some(([x])=>x===val)?val:null:num(val);}
const params=new URLSearchParams(location.search);
function readProblem(fromURL=false){
 const d={...C.assigned};let any=false;
 if(fromURL&&C.input.some(([k])=>params.has(k))&&C.input.some(([k])=>params.getAll(k).length!==1)){
  return {d,error:"Linked cases need all "+C.input.map(([k])=>k).join(", ")+" exactly once.",any:true};
 }
 for(const input of C.input){
  const k=input[0];if(fromURL&&!params.has(k))continue;
  const val=fromURL?params.getAll(k):[$("input-"+k).value];any=true;
  const entered=val.length===1?parse(input,val[0]):null;
  if(entered===null)return {d:C.assigned,error:"One or more example inputs are invalid.",any};
  d[k]=entered;
 }
 return {d,error:C.validate(d),any};
}
const request=params.get("mode")==="try"?readProblem(true):{d:C.assigned,any:false,error:""};
const original=request.error?C.assigned:request.d;
const shell=CalculatorLessonHandset.mount(handheld,{screen:lcd,label:"TI-Nspire CX II-T "+C.app+" trainer",onKey:physical});
let mode="watch",light=0,problem=original,practicePassed=false,frameStamp=-1,phaseShown=false,returnToWatch=null,warning=request.error?"Could not load that linked question. The original Try example is shown. "+request.error:"";
const initial=d=>({page:"idle",raw:"",cursor:0,history:[],result:null,data:d,error:""});
let state=initial(problem);
$("lcd-app").textContent=C.app;
$("ct59-transcript").textContent=window.CT59Transcript;
$("keys-help").textContent="Type each old coordinate + h × (its slope at the old pair). Use × and brackets; press Enter after each calculation.";
function inputs(spec,host,prefix,blank=false){
 for(const [k,text,opts] of spec){
  const lab=node("label",text),el=node(opts?"select":"input");lab.htmlFor=el.id=prefix+k;
  if(opts){if(blank){const start=node("option","Choose");start.value="";el.append(start);}opts.forEach(([v,n])=>{const o=node("option",n);o.value=v;el.append(o);});}
  else{el.autocomplete="off";el.spellcheck=false;el.inputMode=["list","lower","upper"].includes(k)?"text":"decimal";}
  host.append(lab,el);
 }
}
inputs(C.input,$("data-fields"),"input-");inputs(C.answers,$("answer-fields"),"answer-",true);
function fillInputs(){for(const [k] of C.input)$("input-"+k).value=Array.isArray(problem[k])?problem[k].join(", "):problem[k];}
fillInputs();
const chars={"lparen":"(","rparen":")","dot":".","minus":"-","neg":"-","plus":"+","mul":"*","div":"/"};
function press(base,key){
 const s=clone(base);s.error="";
 if(key==="esc"){s.raw="";s.cursor=0;s.page=s.result?"result":"idle";return s;}
 if(key==="left"||key==="right"){s.cursor=Math.max(0,Math.min(s.raw.length,s.cursor+(key==="left"?-1:1)));return s;}
 if(key==="del"){if(s.cursor>0){s.raw=s.raw.slice(0,s.cursor-1)+s.raw.slice(s.cursor);s.cursor--;}s.page=s.raw?"entry":s.result?"result":"idle";return s;}
 if(key==="enter"){
  try{const r={...CoupledTrainer.calculate(s.raw),text:s.raw};s.history=[...s.history,r].slice(-32);s.result=r;s.raw="";s.cursor=0;s.page="result";}
  catch(e){s.error=e.message;}
  return s;
 }
 if(key==="menu"){s.error="This lesson uses direct arithmetic on an open Calculator page. No menu is needed.";return s;}
 const ch=chars[key]||(/^[0-9]$/.test(key)?key:"");
 if(ch&&s.raw.length<104){s.raw=s.raw.slice(0,s.cursor)+ch+s.raw.slice(s.cursor);s.cursor++;s.page="entry";}
 return s;
}
const pretty=x=>x.replace(/\*/g,"×").replace(/\//g,"÷").replace(/-/g,"−");
function renderLCD(s){
 const d=$("lcd-body");d.replaceChildren();
 const history=node("div",undefined,"arithmetic-history");
 s.history.slice(-2).forEach(r=>{const row=node("div",undefined,"arithmetic-row");row.append(node("p",pretty(r.text),"arithmetic-expr"),node("p",fmt(r.value),"arithmetic-result"));history.append(row);});
 const input=node("p",undefined,"arithmetic-in"),caret=node("span",undefined,"arithmetic-caret");caret.setAttribute("aria-hidden","true");
 input.append(document.createTextNode(pretty(s.raw.slice(0,s.cursor))),caret,document.createTextNode(pretty(s.raw.slice(s.cursor))));
 d.append(history,input);
 $("lcd-text").textContent=[...s.history.slice(-2).map(r=>pretty(r.text)+" equals "+fmt(r.value)),s.raw?"Entry: "+pretty(s.raw):"Calculator ready."].join("; ");
 stage.dataset.scene=s.page;
}

function phase(d,label){
 const fig=$("phase-study");
 if(!d){fig.hidden=true;return;}
 fig.hidden=false;$("phase-title").textContent=label;
 const svg=$("phase-sketch"),r=CoupledTrainer.rows(d),NS="http://www.w3.org/2000/svg";
 const item=(tag,attrs={},txt="")=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;return e;};
 const xs=[0,...r.map(p=>p.x)],ys=[0,...r.map(p=>p.y)];
 const spanX=Math.max(.5,Math.max(...xs)-Math.min(...xs)),spanY=Math.max(.5,Math.max(...ys)-Math.min(...ys));
 const loX=Math.min(...xs)-spanX*.18,hiX=Math.max(...xs)+spanX*.18,loY=Math.min(...ys)-spanY*.20,hiY=Math.max(...ys)+spanY*.2;
 const X=x=>22+(x-loX)/(hiX-loX)*272,Y=y=>145-(y-loY)/(hiY-loY)*118;
 const axes=item("g",{class:"phase-axes"});
 axes.append(item("line",{x1:17,y1:Y(0),x2:300,y2:Y(0)}),item("line",{x1:X(0),x2:X(0),y1:16,y2:152}));
 const path=item("g",{class:"phase-path"}),points=item("g",{class:"phase-labels"});
 const defs=item("defs"),arrow=item("marker",{id:"phase-arrow",markerWidth:6,markerHeight:6,refX:5,refY:3,orient:"auto"});arrow.append(item("path",{d:"M0 0L6 3L0 6Z"}));defs.append(arrow);
 r.slice(1).forEach((p,i)=>{const q=r[i];if(p.x!==q.x||p.y!==q.y)path.append(item("line",{x1:X(q.x),y1:Y(q.y),x2:X(q.x)*.45+X(p.x)*.55,y2:Y(q.y)*.45+Y(p.y)*.55,"marker-end":"url(#phase-arrow)"}),item("line",{x1:X(q.x)*.45+X(p.x)*.55,y1:Y(q.y)*.45+Y(p.y)*.55,x2:X(p.x),y2:Y(p.y)}));});
 const grouped=new Map();
 for(let i=0;i<r.length;i++){const p=r[i],k=p.x+"|"+p.y;if(grouped.has(k))grouped.get(k).ids.push(i);else grouped.set(k,{p,ids:[i]});}
 grouped.forEach(({p,ids})=>points.append(item("circle",{cx:X(p.x),cy:Y(p.y),r:4}),item("text",{x:X(p.x)+7,y:Y(p.y)-6},ids.join("/"))));
 points.append(item("text",{x:304,y:Y(0)+4},"x"),item("text",{x:X(0)+4,y:14},"y"));
 const desc=r.map((p,i)=>i+": ("+fmt(p.x)+", "+fmt(p.y)+")").join(" → ");
 svg.replaceChildren(defs,axes,path,points);svg.setAttribute("aria-label","Phase samples, horizontal x and vertical y. "+desc);
 $("phase-points").textContent=desc;
}
const frames=[initial(C.demo)];
for(const [,key] of C.keys)frames.push(press(frames.at(-1),key));
function editorialAt(ms){
 const anchors=window.CT59SyncAnchors;
 const i=anchors.findLastIndex(a=>a[0]<=ms);
 if(i<0)return 0;
 if(i===anchors.length-1)return anchors[i][1]/1000;
 const a=anchors[i],b=anchors[i+1];
 return (a[1]+(ms-a[0])*(b[1]-a[1])/(b[0]-a[0]))/1000;
}
function renderWatch(device,{point,crossed,chapter}){
 if(handheld.parentElement!==device)device.append(handheld);
 const count=crossed.length, t=editorialAt(point.audioTime*1000), event=C.keys[count-1];
 shell.setKeys(event&&t-event[0]<.36?[event[1]]:[]);
 if(frameStamp!==count){frameStamp=count;renderLCD(frames[count]);}
 const show=chapter==="phase-path";
 if(show!==phaseShown){phaseShown=show;phase(show?C.demo:null,"Worked phase samples");}
}
function status(id,text,bad=false){const e=$(id);e.textContent=text;e.dataset.error=String(bad);}
function paintTry(){
 renderLCD(state);
 $("try-context").textContent=C.task(problem);
 status("tool-status",state.error||warning,Boolean(state.error||warning));
 phase(practicePassed?problem:null,"Your phase samples");
}
function update(next){state=next;warning="";practicePassed=false;status("assess-feedback","");paintTry();}
function physical(k){
 if(mode!=="try")return;
 if(document.activeElement!==stage)stage.focus({preventScroll:true});
 clearTimeout(light);shell.setKeys([k]);light=setTimeout(()=>shell.setKeys([]),160);update(press(state,k));
}
$("data-form").addEventListener("submit",e=>{
 e.preventDefault();const draft=readProblem();
 if(draft.error){status("tool-status",draft.error,true);return;}
 problem=draft.d;$("answer").reset();update(initial(problem));$("edit-details").open=false;stage.focus({preventScroll:true});
});
function match(given,expected){
 const x=num(given);if(x===null||!Number.isFinite(expected))return false;
 return x===expected||Array.from({length:10},(_,i)=>i+3).some(n=>x===Number(expected.toPrecision(n)))||Math.abs(x-expected)<=Math.abs(expected)*3e-8;
}
$("answer").addEventListener("submit",e=>{
 e.preventDefault();const a=Object.fromEntries(C.answers.map(([k])=>[k,$("answer-"+k).value]));
 const msg=!state.result||state.page!=="result"?"Run the handheld calculation before checking.":C.grade(problem,state,a,match);
 status("assess-feedback",msg||C.success,Boolean(msg));practicePassed=!msg;paintTry();
});
$("answer").addEventListener("input",()=>{practicePassed=false;status("assess-feedback","");phase(null);});
function size(){
 if(mode!=="try")return;
 const height=window.visualViewport?.height||innerHeight;
 const top=handheld.getBoundingClientRect().top+window.scrollY;
 const available=Math.floor(Math.max(0,height-top-9)*558/1168);
 stage.style.setProperty("--try-fit",Math.max(150,Math.min(307,available))+"px");
}
const obs=new ResizeObserver(size);obs.observe($("try-header"));
window.addEventListener("resize",size);window.visualViewport?.addEventListener("resize",size);
function enterTry(device,actions){
 mode="try";returnToWatch=actions.returnToWatch;device.append(stage);$("try-grid").prepend(handheld);
 stage.hidden=false;document.body.classList.add("stats-try");clearTimeout(light);shell.setKeys([]);
 shell.setInteractive(true);paintTry();size();stage.focus({preventScroll:true});
}
function exitTry(){
 mode="watch";stage.hidden=true;document.body.classList.remove("stats-try");
 clearTimeout(light);shell.setInteractive(false);shell.setKeys([]);frameStamp=-1;
 phaseShown=false;phase(null);
}
$("return").onclick=()=>returnToWatch?.();
$("reset").onclick=()=>{
 problem=original;practicePassed=false;state=initial(problem);warning="";
 fillInputs();$("answer").reset();$("edit-details").open=false;status("assess-feedback","");
 paintTry();stage.focus({preventScroll:true});
};
document.addEventListener("keydown",e=>{
 if(e.target!==document.body&&!e.target.closest?.(".qb-calculator-lesson"))return;
 const el=e.target;if(mode!=="try"||e.altKey||e.metaKey||e.ctrlKey||el.closest("input,textarea,select,a,summary,[contenteditable]"))return;
 if((!stage.contains(el)&&el!==document.body)||(el.closest("button")&&["Enter"," "].includes(e.key)))return;
 
 const keys={m:"menu",M:"menu",Escape:"esc",Enter:"enter",Backspace:"del",Delete:"del",ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","-":"minus",".":"dot","+":"plus","*":"mul","/":"div","(":"lparen",")":"rparen"};
 const k=keys[e.key]||(/^[0-9]$/.test(e.key)?e.key:"");if(k){
  e.preventDefault();
  // A direct Try URL initially has the body focused. The first calculator
  // shortcut opts into the stage so the upcoming wizard Tab selects a field.
  if(el===document.body)stage.focus({preventScroll:true});
  physical(k);
 }
});
window.CalculatorLessonAdapter=Object.freeze({
 initialMode:params.get("mode")==="try"?"try":"watch",
 renderWatch,enterTry,exitTry
});
})();
