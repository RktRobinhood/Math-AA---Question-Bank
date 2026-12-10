/* Remembered opening modes. Practice loads only after an explicit action. */
(() => {
 'use strict';
 const KEY='qb-explainer-practice-opening', STATE='qbExplainerPracticeDock';
 const names={side:'Side by side',new:'New tab',here:'Open Practice here'};
 const cssURL=new URL('practice-launch.css?v=split-1',document.currentScript.src).href;
 const make=(tag,label='',cls='')=>{
   const n=document.createElement(tag);n.textContent=label;if(cls)n.className=cls;return n;
 };
 const button=(label,cls)=>{const n=make('button',label,cls);n.type='button';return n;};
 const activation=e=>!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey;
 function mount(toolbar,halt){
   const content=toolbar.closest('#exp-content'),lesson=toolbar.closest('#exp-lesson');
   if(!content||!lesson)return null;
   const desktop=matchMedia('(min-width: 1024px)');
   let mode=null,groups=[],menuOpen=null,menuInvoker=null,id=0,currentLesson='',open=false,token='',focusBack=null;
   let frame=null,destination='',tab='lesson';
   try{const saved=localStorage.getItem(KEY);if(Object.hasOwn(names,saved))mode=saved;}catch{}
   const tabs=make('div','','exp-practice-dock-tabs');tabs.hidden=true;
   const tabList=make('div','','exp-practice-tablist');tabList.setAttribute('role','tablist');tabList.setAttribute('aria-label','View');
   const lessonTab=button('Lesson','exp-practice-tab'),practiceTab=button('Practice','exp-practice-tab');
   lessonTab.id='exp-dock-lesson-tab';practiceTab.id='exp-dock-practice-tab';
   const closeMobile=button('Close','btn ghost exp-dock-close');
   closeMobile.setAttribute('aria-label','Close Practice pane');
   [lessonTab,practiceTab].forEach((n,i)=>{n.setAttribute('role','tab');n.setAttribute('aria-controls',i?'exp-practice-dock-body':'exp-lesson');});
   const mobileActions=make('div','','exp-practice-mobile-actions');
   const mobileNewTab=make('a','New tab','link');mobileNewTab.target='_blank';mobileNewTab.rel='noopener';
   mobileNewTab.setAttribute('aria-label','Open full Practice in new tab');
   mobileActions.append(mobileNewTab,closeMobile);
   tabList.append(lessonTab,practiceTab);tabs.append(tabList,mobileActions);lesson.before(tabs);
   const dock=make('section','','exp-practice-dock');dock.hidden=true;dock.setAttribute('aria-label','Practice pane');
   const dockHead=make('header','','exp-practice-dock-head'),title=make('strong','Practice');
   const standalone=make('a','Open in new tab ↗','link');standalone.target='_blank';standalone.rel='noopener';
   const closeWide=button('Close','btn ghost exp-dock-close');closeWide.setAttribute('aria-label','Close Practice pane');
   const body=make('div','','exp-practice-dock-body');body.id='exp-practice-dock-body';
   const waiting=make('p','Loading Practice…','exp-practice-loading');waiting.setAttribute('role','status');
   dockHead.append(title,standalone,closeWide);dock.append(dockHead,body);lesson.after(dock);

   function update(g){
     if(mode==='new'){g.anchor.target='_blank';g.anchor.rel='noopener';}
     else{g.anchor.removeAttribute('target');g.anchor.removeAttribute('rel');}
     g.items[0].textContent=desktop.matches?names.side:'Switch Lesson / Practice';
     g.arrow.title=mode?'Practice opens: '+(mode==='side'?g.items[0].textContent:names[mode]):'Choose how to open Practice';
     if(mode===null){
       g.anchor.setAttribute('aria-haspopup','menu');
       g.anchor.setAttribute('aria-controls',g.menu.id);
       g.anchor.setAttribute('aria-expanded',String(menuOpen===g));
     }else{
       for(const attribute of ['aria-haspopup','aria-controls','aria-expanded'])g.anchor.removeAttribute(attribute);
     }
     g.items.forEach(n=>n.setAttribute('aria-checked',String(n.dataset.mode===mode)));
   }
   function remember(value){
     mode=value;try{localStorage.setItem(KEY,value);}catch{}
     groups.forEach(update);
   }
   // Another lesson can choose a new default without interrupting this one.
   window.addEventListener('storage',event=>{
     if(event.key!==KEY&&event.key!==null)return;
     try{
       if(event.storageArea!==window.localStorage)return;
       const stored=localStorage.getItem(KEY);
       mode=Object.hasOwn(names,stored)?stored:null;
     }catch{return;}
     groups.forEach(update);
   });
   function closeMenu(restore=false){
     if(!menuOpen)return;
     const g=menuOpen,invoker=menuInvoker;
     menuOpen=menuInvoker=null;g.menu.hidden=true;g.arrow.setAttribute('aria-expanded','false');
     if(mode===null)g.anchor.setAttribute('aria-expanded','false');
     if(restore)invoker?.focus({preventScroll:true});
   }
   function showMenu(g,index=Math.max(0,Object.keys(names).indexOf(mode)),invoker=g.arrow){
     closeMenu();menuOpen=g;menuInvoker=invoker;g.menu.hidden=false;g.arrow.setAttribute('aria-expanded','true');
     if(mode===null)g.anchor.setAttribute('aria-expanded','true');
     g.menu.dataset.align='left';
     if(g.menu.getBoundingClientRect().right>innerWidth-8)g.menu.dataset.align='right';
     g.menu.dataset.vertical='down';
     const menuRect=g.menu.getBoundingClientRect(),buttonRect=g.arrow.getBoundingClientRect();
     if(menuRect.bottom>innerHeight-8&&buttonRect.top>menuRect.height+8)g.menu.dataset.vertical='up';
     g.items[index]?.focus({preventScroll:true});
   }
   document.addEventListener('pointerdown',e=>{if(menuOpen&&!menuOpen.group.contains(e.target))closeMenu();});
   function tapTab(which,focus=false){
     if(which==='practice'&&tab==='lesson')halt();
     tab=which;content.dataset.practiceTab=which;
     for(const [name,node] of [['lesson',lessonTab],['practice',practiceTab]]){
       node.setAttribute('aria-selected',String(name===tab));node.tabIndex=name===tab?0:-1;
     }
     if(focus)(which==='lesson'?lessonTab:practiceTab).focus({preventScroll:true});
   }
   lessonTab.addEventListener('click',()=>tapTab('lesson'));
   practiceTab.addEventListener('click',()=>tapTab('practice'));
   tabList.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
     e.preventDefault();tapTab(e.key==='Home'?'lesson':e.key==='End'?'practice':tab==='lesson'?'practice':'lesson',true);
   });
   function layout(){
     if(!open)return;
     const wide=desktop.matches;content.dataset.practiceLayout=wide?'wide':'phone';content.dataset.practiceTab=tab;
     tabs.hidden=wide;
     if(wide){body.removeAttribute('role');body.removeAttribute('aria-labelledby');lesson.removeAttribute('role');lesson.removeAttribute('aria-labelledby');}
     else{body.setAttribute('role','tabpanel');body.setAttribute('aria-labelledby',practiceTab.id);lesson.setAttribute('role','tabpanel');lesson.setAttribute('aria-labelledby',lessonTab.id);}
   }
   desktop.addEventListener('change',()=>{groups.forEach(update);layout();});
   function releaseFrame(){frame?.remove();frame=null;destination='';}
   function hide(restore=true){
     if(!open)return;
     open=false;dock.hidden=tabs.hidden=true;
     delete content.dataset.practiceLayout;delete content.dataset.practiceTab;lesson.removeAttribute('role');lesson.removeAttribute('aria-labelledby');
     if(restore&&focusBack?.isConnected)queueMicrotask(()=>focusBack.focus({preventScroll:true}));
   }
   function close(){
     const back=token&&history.state?.[STATE]===token;
     hide(!back);
     if(back)history.back();
   }
   closeMobile.addEventListener('click',close);closeWide.addEventListener('click',close);
   window.addEventListener('popstate',()=>{
     if(token&&history.state?.[STATE]!==token){
       if(open)hide(false);
       token='';
       if(focusBack?.isConnected)queueMicrotask(()=>focusBack.focus({preventScroll:true}));
     }
   });
   document.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&open&&!menuOpen&&(tabs.contains(e.target)||dock.contains(e.target))){e.preventDefault();close();}
   });
   new MutationObserver(()=>{
     if(lesson.hidden){hide(false);releaseFrame();token='';}
   }).observe(lesson,{attributes:true,attributeFilter:['hidden']});
   function load(href,label){
     // The existing Practice app owns all inputs and answer checking.
     if(destination===href&&frame)return;
     releaseFrame();destination=href;
     const url=new URL(href);url.searchParams.set('embed','explainer');
     const lessonId=currentLesson.split(':')[1];
     if(/^[A-Z]\d\d$/.test(lessonId))url.searchParams.set('lesson',lessonId);
     const iframe=make('iframe','','exp-practice-frame');frame=iframe;
     iframe.title='Practice: '+label;iframe.src=url.href;iframe.dataset.ready='false';
     waiting.hidden=false;
     iframe.addEventListener('load',()=>{
       if(iframe!==frame)return;
       const finish=()=>{if(iframe===frame){iframe.dataset.ready='true';waiting.hidden=true;}};
       const doc=iframe.contentDocument;
       try{
         if(!doc||iframe.contentWindow.location.pathname!==url.pathname)return finish();
         // Only presentation in this same-origin embed. Standalone
         // Practice and its document code are unchanged.
         doc.documentElement.dataset.explainerPracticePane='true';
         if(doc.querySelector('[data-explainer-pane-style]'))return finish();
         const css=doc.createElement('link');css.rel='stylesheet';css.href=cssURL;css.dataset.explainerPaneStyle='true';
         css.addEventListener('load',finish,{once:true});css.addEventListener('error',finish,{once:true});
         doc.head.append(css);
       }catch{finish();}
     });
     body.replaceChildren(waiting,iframe);
   }
   function side(anchor,label){
     if(document.fullscreenElement||lesson.querySelector('.watch-fullscreen-fallback'))return false;
     halt();focusBack=anchor;
     if(!open){
       token='explainer-'+Date.now()+'-'+Math.random().toString(36).slice(2);
       history.pushState({...history.state,[STATE]:token},'',location.href);
       open=true;dock.hidden=false;
     }
     load(anchor.href,label);standalone.href=mobileNewTab.href=anchor.href;tapTab('practice');layout();
     (desktop.matches?closeWide:practiceTab).focus({preventScroll:true});
     return true;
   }
   function enhance(anchor,label){
     const group=make('div','','exp-practice-split'),arrow=button('','exp-practice-split-arrow');
     const menu=make('div','','exp-practice-split-menu');
     menu.id='exp-practice-mode-'+(++id);menu.hidden=true;menu.setAttribute('role','menu');menu.setAttribute('aria-label','Open Practice');
     anchor.classList.add('exp-practice-main');
     arrow.setAttribute('aria-haspopup','menu');arrow.setAttribute('aria-expanded','false');arrow.setAttribute('aria-controls',menu.id);
     arrow.setAttribute('aria-label','How to open Practice: '+label);
     const items=Object.entries(names).map(([value,name])=>{
       const item=make('a',name);item.href=anchor.href;item.dataset.mode=value;
       item.setAttribute('role','menuitemradio');item.tabIndex=-1;
       if(value==='new'){item.target='_blank';item.rel='noopener';}
       item.addEventListener('click',e=>{
         if(!activation(e))return;
         closeMenu(true);remember(value);
         if(value==='side'&&side(anchor,label))e.preventDefault();
         else if(value!=='new')halt();
       });
       return item;
     });
     const g={group,menu,arrow,items,anchor};groups.push(g);
     menu.append(...items);group.append(anchor,arrow,menu);update(g);
     arrow.addEventListener('click',()=>menuOpen===g?closeMenu(true):showMenu(g));
     anchor.addEventListener('click',e=>{
       if(!activation(e))return;
       if(mode===null){
         e.preventDefault();
         if(menuOpen===g)closeMenu(true);else showMenu(g,0,anchor);
         return;
       }
       if(mode==='side'&&side(anchor,label))e.preventDefault();
       else if(mode!=='new')halt();
     });
     group.addEventListener('keydown',e=>{
       if(e.key==='Escape'&&menuOpen===g){e.preventDefault();e.stopPropagation();closeMenu(true);return;}
       if((e.target===arrow||(e.target===anchor&&mode===null))&&['ArrowDown','ArrowUp',' '].includes(e.key)){
         e.preventDefault();
         if(e.key===' '){e.target.click();return;}
         showMenu(g,e.key==='ArrowDown'?0:items.length-1,e.target);return;
       }
       const i=items.indexOf(e.target);
       if(i<0)return;
       const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
       if(next!==undefined){e.preventDefault();items[next].focus();}
       if(e.key===' '){e.preventDefault();items[i].click();}
     });
     group.addEventListener('focusout',e=>{if(menuOpen===g&&!group.contains(e.relatedTarget))closeMenu();});
     return group;
   }
   return {enhance,reset(){closeMenu();groups=[];},route(next){
     if(next!==currentLesson){hide(false);releaseFrame();currentLesson=next;token='';}
   }};
 }
 window.ExplainerPracticeLaunch=Object.freeze({mount});
})();
