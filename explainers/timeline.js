/* One chapter scale, one native scrubber, and a passive preview.
   Preview never changes the board, lesson clock, attempt, or calculator. */
(() => {
 'use strict';
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const build=(tag,text,className)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(className)e.className=className;return e;};
 function mount({root,seek,chapters,preview,stamp,mini,current,onJump,renderMath}){
   let lesson,buttons=[],last=-1,previewKey='',hideTimer,focusChapter=false,pointer=null;
   const cleanName=b=>b.name==='Calculator buttons'?'Calculator':b.name==='Think'?'Try it':b.name;
   const names={Concept:['Concept','Idea'],Multiply:['Multiply','×'],Divide:['Divide','÷'],
     'Your turn':['Prompt','Try Q'],Think:['Try it','Solve'],Reveal:['Reveal','Answer'],
     'Calculator buttons':['Calculator','Calc'],Takeaway:['Recap','Recap']};
   const indexAt=s=>Math.max(0,lesson.beats.findLastIndex(b=>b.at<=s));
   function hide(){clearTimeout(hideTimer);preview.hidden=true;previewKey='';}
   const bounds=n=>[Number(n.dataset.start),Number(n.dataset.end)];
   function progress(n,s){const [start,end]=bounds(n);return clamp((s-start)/(end-start),0,1);}
   function look(s){
     if(!lesson)return;
     s=clamp(s,0,lesson.duration);
     const i=indexAt(s),b=lesson.beats[i], since=s-b.at, r=root.getBoundingClientRect();
     const segment=buttons[i].getBoundingClientRect();
     const x=segment.left-r.left+segment.width*progress(buttons[i],s);
     preview.style.setProperty('--exp-preview-x',x+'px');
     preview.style.setProperty('--exp-preview-gap',clamp(r.top-157,6,46)+'px');
     stamp.textContent=time(s)+' · '+cleanName(b);
     const isSolution=Boolean(lesson.beats[i-1]?.challenge);
     const rowIndex=b.write?b.write.findLastIndex(([at])=>since>=at):Math.min(b.lines.length-1,Math.floor(since/3));
     const key=i+':'+rowIndex;
     if(key!==previewKey){
       previewKey=key;
       mini.replaceChildren(build('small',b.mark),build('strong',b.heading));
       if(isSolution)mini.append(build('p','Solution · jump here to see it'));
       else if(b.calculator)mini.append(build('p','TI-Nspire walkthrough'));
       else if(rowIndex>=0){
         const [kind,content]=b.lines[rowIndex], row=build('p','','exp-preview-working');
         if(kind==='m')renderMath(row,content);else row.textContent=content;
         mini.append(row);
       }
     }
     preview.hidden=false;
   }
   function fromPointer(event){
     // Scale against the actual chapter rectangles so the scrub stays under
     // the visible playhead, even though space is reserved between chapters.
     for(const n of buttons){
       const r=n.getBoundingClientRect(),[start,end]=bounds(n);
       if(event.clientX<=r.left)return start;
       if(event.clientX<=r.right&&r.width>0)return start+(end-start)*clamp((event.clientX-r.left)/r.width,0,1);
     }
     return lesson.duration;
   }
   root.addEventListener('pointerleave',()=>{if(!focusChapter)hide();});
   function scrub(ev){
     const s=fromPointer(ev);
     onJump(s,false);look(s);
   }
   seek.addEventListener('pointermove',ev=>{
     if(!lesson)return;
     if(pointer===ev.pointerId)scrub(ev);else if(pointer===null&&ev.pointerType==='mouse')look(fromPointer(ev));
   });
   seek.addEventListener('pointerdown',ev=>{
     if(!lesson||pointer!==null||ev.button!==0)return;
     ev.preventDefault();seek.focus({preventScroll:true});
     pointer=ev.pointerId;seek.setPointerCapture?.(pointer);scrub(ev);
   });
   seek.addEventListener('pointerup',ev=>{
     if(pointer!==ev.pointerId)return;
     scrub(ev);pointer=null;
     if(ev.pointerType!=='mouse'){clearTimeout(hideTimer);hideTimer=setTimeout(hide,850);}
   });
   seek.addEventListener('pointercancel',()=>{pointer=null;hide();});
   seek.addEventListener('lostpointercapture',()=>{pointer=null;});
   seek.addEventListener('blur',hide);
   seek.addEventListener('input',()=>{
     const s=Number(seek.value);
     onJump(s);
     if(!preview.hidden||document.activeElement===seek)look(s);
   });
   return Object.freeze({
     load(next){
       lesson=next;last=-1;focusChapter=false;hide();seek.max=lesson.duration;
       buttons=lesson.beats.map((b,i)=>{
         const end=lesson.beats[i+1]?.at??lesson.duration, label=cleanName(b);
         const node=build('button','','exp-chapter');
         node.type='button';node.dataset.start=String(b.at);node.dataset.end=String(end);
         node.style.flexGrow=String(end-b.at);
         node.setAttribute('aria-label',label+' at '+time(b.at));
         const [wide,compact]=names[b.name]??[label,label];
         node.append(build('span',wide,'exp-chapter-label'),build('span',compact,'exp-chapter-compact'));
         node.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='touch')look(b.at);});
         node.addEventListener('focus',()=>{focusChapter=true;look(b.at);});
         node.addEventListener('blur',()=>{focusChapter=false;hide();});
         node.addEventListener('click',()=>{onJump(b.at);hide();});
         return node;
       });
       chapters.replaceChildren(...buttons);
     },
     draw(s,i){
       if(!lesson)return;
       seek.value=String(s);
       seek.setAttribute('aria-valuetext',time(s)+' · '+cleanName(lesson.beats[i]));
       // This one fraction drives both the filled segment and its playhead.
       for(const n of buttons)n.style.setProperty('--chapter-done',(100*progress(n,s)).toFixed(5)+'%');
       if(i!==last){
         last=i;
         buttons.forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));
         current.textContent=cleanName(lesson.beats[i]);
       }
     }
   });
 }
 window.ExplainerTimeline=Object.freeze({mount});
})();
