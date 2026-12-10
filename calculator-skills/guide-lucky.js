/* Catalogue and published Calculator Skills share the same audited result set. */
(() => {
  'use strict';
  if(window.QBCalculatorLucky)return;
  const base=new URL('./',document.currentScript.src), library=new URL('skills.html',base);
  const fields={course:'skills-course',scope:'skills-scope',query:'skills-q',view:'skills-view'};
  const validView=v=>v==='grid'||v==='list';
  const route=()=>{
    if(location.origin!==base.origin||!location.pathname.startsWith(base.pathname))return null;
    const rel=location.pathname.slice(base.pathname.length);
    return rel===''||rel.endsWith('/')?rel+'index.html':rel;
  };
  function skillURL(row,{course,filters,query,view}){
    const url=new URL(row.href,base);
    for(const [k,v] of Object.entries(row.limited?.params??{}))url.searchParams.set(k,v);
    url.searchParams.set('course',course);
    url.searchParams.set(fields.course,course);
    if(filters.size)url.searchParams.set(fields.scope,[...filters].sort().join(','));
    if(query)url.searchParams.set(fields.query,query);
    if(validView(view))url.searchParams.set(fields.view,view);
    return url.href;
  }
  function randomRow(rows){
    const index=window.QBLucky?.randomIndex?.(rows.length)??Math.floor(Math.random()*rows.length);
    return rows[index];
  }
  function open(rows,origin){
    if(!rows.length)return;
    const row=randomRow(rows);
    if(row)location.assign(skillURL(row,origin));
  }
  function mountCatalogue({rows,origin}){
    if(window.parent!==window)return;
    return window.QBLucky?.register({pick:()=>open(rows(),origin())});
  }
  function courseOrigin(){
    const p=new URLSearchParams(location.search);
    if(p.has(fields.course))return {course:p.get(fields.course),scope:p.get(fields.scope),
      query:p.get(fields.query)??'',view:p.get(fields.view)};
    // Old links and same-origin links made without context can still retain a valid library referrer.
    try{
      const previous=new URL(document.referrer);
      if(previous.origin===library.origin&&previous.pathname===library.pathname){
        const s=previous.searchParams;
        return {course:s.get('course'),scope:s.get('scope')??s.get('topic'),query:s.get('q')??'',view:s.get('view')};
      }
    }catch{}
    return {course:null,scope:null,query:'',view:null};
  }
  function load(path,global){
    if(window[global])return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=new URL(path,base);
      s.onload=resolve;s.onerror=reject;document.head.append(s);
    });
  }
  async function mountWatch(current){
    const course=window.QB_COURSE, dice=window.QBLucky;
    if(!course||!dice||!current||!/^([a-z][a-z0-9-]*\/)?index\.html$/.test(current)||
        current==='scratchpad/index.html'||current==='handheld/index.html')return;
    if(!window.CalculatorGuideModel){
      await Promise.all([
        load('guide-links.js','CalculatorLessonLinks'),load('lessons-data.js','CALCULATOR_INVENTORY'),
        load('handheld-catalog-routes.js?v=polynomial-roots-1','HANDHELD_CATALOG_ROUTES'),
        load('guide-launch-scope.js?v=course-layout-2','CALCULATOR_LAUNCH_SCOPE'),
        load('guide-course-scope.js?v=teacher-terms-1','CALCULATOR_COURSE_SCOPE'),
        load('../explainers/syllabus-index.js?v=syllabus-1','QB_EXPLAINER_SYLLABUS'),
        load('guide-syllabus-scope.js?v=polynomial-roots-1','CALCULATOR_CATALOGUE_SYLLABUS')
      ]);
      await load('guide-model.js?v=teacher-terms-1','CalculatorGuideModel');
    }
    const model=window.CalculatorGuideModel;
    if(!model||!course.list.some(c=>model.courseRows(c.id).some(row=>row.href===current)))return;
    const context=courseOrigin();
    let choices=[],origin;
    const setEnabled=dice.register({pick:()=>open(choices,origin)});
    function sync(){
      const id=course.get(),rows=model.courseRows(id), sections=model.scopes(id,rows);
      let keys=(context.scope??'').split(',');
      // A subtopic number means something different in a different course; keep only whole units.
      if(context.course&&context.course!==id)keys=keys.filter(model.portableFilter);
      const filters=model.validFilters(sections,keys);
      origin={course:id,filters,query:context.query,view:context.view};
      const found=model.matchingRows(rows,filters,origin.query);
      const alternatives=found.filter(row=>row.href!==current);
      choices=alternatives.length?alternatives:found;
      setEnabled?.(choices.length>0);
      const back=new URL(library);
      back.searchParams.set('course',id);
      if(filters.size)back.searchParams.set('scope',[...filters].sort().join(','));
      if(origin.query)back.searchParams.set('q',origin.query);
      if(validView(origin.view))back.searchParams.set('view',origin.view);
      for(const a of document.querySelectorAll('main a[href]')){
        const href=new URL(a.href);
        if(href.origin===library.origin&&href.pathname===library.pathname)a.href=back.href;
      }
    }
    course.onChange(sync);sync();
  }
  window.QBCalculatorLucky=Object.freeze({mountCatalogue,skillURL});
  const current=route();
  if(window.parent===window&&current!=='skills.html')mountWatch(current).catch(()=>{/* Optional control: keep the lesson usable if metadata is unavailable. */});
})();
