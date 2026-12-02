(function (host) {
  'use strict';
  // Only local known routes and this small registry can become outbound Try links.
  const registered=Object.freeze({CT06:'solve/',CT12:'./',CT38:'binomial/'});
  const skillId=code=>{
    const id=String(code ?? '').toUpperCase();
    return /^CT(?:0[1-9]|[1-5][0-9])$/.test(id)?id:null;
  };
  const isDedicated=id=>Object.hasOwn(registered,id);
  // Local extractions need explicit index files; hosted links keep compact paths.
  const route=id=>registered[id]+(host.location?.protocol==='file:'?'index.html':'');
  function lessonHref(code) {
    const id=skillId(code);
    return id?(isDedicated(id)?route(id):'lesson.html?id='+id):null;
  }
  const fixtureQueries=Object.freeze({CT06:'?mode=try&example=demo',CT12:'?mode=try&example=demo',CT38:'?case=binomial-demo&mode=try'});
  function tryHref(code, example='demo') {
    const id=skillId(code);
    if(!id || !isDedicated(id) || example!=='demo')return null;
    return route(id)+fixtureQueries[id];
  }
  function publishedHref(code, mode, course) {
    const id=skillId(code);
    if(!id || !['http:','https:'].includes(host.location?.protocol))return null;
    const validCourse=['aa-sl','aa-hl','ai-sl','ai-hl'].includes(course)?course:null;
    const scope=host.CALCULATOR_COURSE_SCOPE?.skills?.[id]?.scoped?.[validCourse];
    const path=scope?.path||host.HANDHELD_CATALOG_ROUTES?.skills?.[id]?.path;
    // Bookmarks can resolve only to a published local document; never forward arbitrary parameters.
    if(typeof path!=='string'||!/^(?:[a-z][a-z0-9-]*\/)?index\.html$/.test(path))return null;
    const params=new URLSearchParams(mode==='try'?(fixtureQueries[id]||'mode=try'):'');
    if(validCourse)params.set('course',validCourse);
    return path+(params.size?'?'+params:'');
  }
  host.CalculatorLessonLinks=Object.freeze({skillId,isDedicated,lessonHref,tryHref,publishedHref});
})(typeof window==='undefined'?globalThis:window);
