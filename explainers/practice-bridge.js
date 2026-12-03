/* Practice owns difficulty, selection and question delivery. */
(() => {
 'use strict';
 function originOf(row,course,explicit,selected){
   const mapped=[row.codes[course]].flat().filter(Boolean);
   if(mapped.includes(explicit))return explicit;
   const overlap=mapped.filter(code=>selected.has(code));
   return overlap.length===1?overlap[0]:null;
 }
 function choices(row,course,origin){
   const syllabus=window.QB_EXPLAINER_SYLLABUS?.courses[course]??[];
   const offered=new Set(window.QB_EXPLAINER_PRACTICE?.[course]??[]);
   const codes=new Set([row.codes[course]].flat());
   const mapped=syllabus.filter(s=>codes.has(s.code)&&offered.has(s.code));
   const exact=mapped.find(s=>s.code===origin);
   return exact?[exact]:mapped;
 }
 function make(tag,content,className){
   const node=document.createElement(tag);node.textContent=content;
   if(className)node.className=className;
   return node;
 }
 function mount({toolbar,recap,end,stage,focusTransport,halt,replay}){
   let last={recap:false,ended:false}, signature='', available=false;
   const final=make('div','','exp-practice-end-card');
   const endTitle=make('h3','Lesson complete');
   const endLinks=make('div','','exp-practice-links exp-practice-end-links');
   const endActions=make('div','','exp-practice-end-actions');
   const replayButton=make('button','Replay','btn ghost');replayButton.type='button';
   replayButton.addEventListener('click',()=>{focusTransport();replay();});
   end.replaceChildren(final);
   final.append(endTitle,endLinks,endActions);
   endActions.append(replayButton);
   function draw(state){
     last=state;
     const recapHidden=!state.recap||!available;
     if(recap.hidden!==recapHidden)recap.hidden=recapHidden;
     if(end.hidden===!state.ended)return;
     // Only swap the working board after the last authored reading hold. Keep
     // transport untouched; moving the clock back restores the same DOM instantly.
     if(!state.ended&&end.contains(document.activeElement))focusTransport();
     end.hidden=!state.ended;
     stage.inert=state.ended;
     stage.classList.toggle('exp-stage-ended',state.ended);
   }
   function link(course,{code,title},label,cls,{newTab=false}={}){
     const url=new URL('../practice.html',location.href);
     url.searchParams.set('course',course);url.searchParams.set('scope',code);
     const anchor=make('a',label,cls);
     anchor.href=url;
     anchor.title=title;
     if(newTab){
       anchor.target='_blank';anchor.rel='noopener';
       anchor.setAttribute('aria-label','Open Practice '+code+' in a new tab · '+title);
     }else{
       if(label!==code+' '+title)anchor.setAttribute('aria-label',label+' · '+(label.endsWith(code)?title:code+' '+title));
       anchor.addEventListener('click',event=>{
         if(!event.button&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&!event.defaultPrevented)halt();
       });
     }
     return anchor;
   }
   function configure(row,course,origin){
     const rows=choices(row,course,origin);
     const state=JSON.stringify([course,rows]);
     if(state===signature)return;
     signature=state;available=Boolean(rows.length);
     toolbar.replaceChildren();recap.replaceChildren();endLinks.replaceChildren();
     endActions.replaceChildren(replayButton);
     toolbar.hidden=!available;endLinks.hidden=!available;
     final.dataset.choices=rows.length>1?'multiple':rows.length?'single':'none';
     if(available){
       const multiple=rows.length>1;
       const next=make('div','','exp-practice-links');
       if(multiple)recap.append(make('p','Choose a Practice subtopic'));
       for(const entry of rows){
         const {code,title}=entry;
         toolbar.append(link(course,entry,'Practice '+code,'link'));
         next.append(link(course,entry,multiple?code+' '+title:'Practice this subtopic',multiple?'btn ghost':'btn'));
         endLinks.append(link(course,entry,multiple?code+' '+title:'Practice '+code,'btn'));
         if(!multiple){
           next.append(make('span',code+' '+title,'exp-practice-context'));
           endActions.append(link(course,entry,'Open in new tab ↗','link',{newTab:true}));
         }
       }
       recap.append(next);
     }
     draw(last);
   }
   return {configure,draw};
 }
 window.ExplainerPracticeBridge=Object.freeze({choices,originOf,mount});
})();
