// Materialize only standalone teaching availability, never exam or Practice placement.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const base=new URL('../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,base),'utf8');
const audit=JSON.parse(read('docs/calculator-skills/course-topic-audit.json'));
assert.equal(audit.firstAssessment,2021);
assert.equal(audit.placeOnActualExamQuestions,false);

const courses=['aa-sl','aa-hl','ai-sl','ai-hl'];
assert.deepEqual(Object.keys(audit.courses),courses);
// Only audited limited uses with a working, honestly named path appear.
const scoped={
 'CT03':{
  'ai-sl':{title:'Calculate a binomial coefficient with nCr',path:'counting-ai/index.html',topics:['4'],note:'Use the combinations key to find a binomial coefficient.'},
  'ai-hl':{title:'Calculate a binomial coefficient with nCr',path:'counting-ai/index.html',topics:['4'],note:'Use the combinations key to find a binomial coefficient.'}
 },
 'CT07':{'aa-sl':{note:'Solve or check a pair of linear equations in an applied problem.'}},
 'CT15':{'ai-sl':{title:'Graph a model on a restricted domain',note:'Follow the interval restrictions and check which expression applies at the boundary.'}},
 'CT46':{'ai-sl':{title:'Pooled two-sample t-test',note:'Compare two independent means using the pooled option in Try.',params:{mode:'try'}}},
 'CT54':{'ai-sl':{title:'Area under a positive curve',note:'Find the area between a positive curve and the x-axis.',params:{mode:'try',expr:'x+1',lower:'0',upper:'4'}}}
};
const omitted={
 'CT13':{'ai-sl':'The worked and default Try examples use rational graphs with denominator exclusions. CT16 covers a model threshold.'},
 'CT14':{'ai-sl':'The lesson only works through abstract exhaustive equations, not a contextual AI SL sinusoidal model.'},
 'CT32':{'ai-sl':'QuadReg performs nonlinear regression (AI AHL4.13). AI SL2.6 uses models without requiring this calculator workflow.'},
 'CT33':{'ai-sl':'ExpReg performs nonlinear regression (AI AHL4.13); its log-scale interpretation relates to AHL2.10. AI SL2.6 model use transfers, but the workflow is enrichment.'},
 'CT41':{'ai-sl':'Unknown normal parameters are enrichment; CT40 is the direct method.','ai-hl':'Unknown normal parameters are enrichment; CT40 is the direct method.'},
 'CT55':{'ai-hl':'Area between two curves is enrichment for AI HL, not its direct integration workflow.'}
};
const skills={};
const markCounts=Object.fromEntries(courses.map(c=>[c,{D:0,L:0,'-':0}]));
const scopedCounts=Object.fromEntries(courses.map(c=>[c,0]));
const used=new Set(), sourceRows=new Set();
const copy=JSON.parse(read('docs/calculator-skills/catalogue-copy.json'));
const topicIds=new Set(['1','2','3','4','5','start']);
const crossTopic={
 'CT02':['start'],'CT06':['1'],'CT07':['1'],
 'CT09':['1'],'CT12':['2'],'CT16':['1'],'CT24':['1'],'CT31':['2'],
 'CT32':['4'],'CT33':['4'],'CT34':['4']
};
// Search words only: the names a teacher or the handheld's menus use for a workflow, so a student
// who types "nSolve" or "Normal Cdf" finds the lesson. They change no title, scope or placement.
const skillKeywords={
 'CT01':'standard form scientific notation significant figures',
 'CT05':'TVM compound interest',
 'CT06':'nSolve numerical solve solve an equation',
 'CT07':'linSolve simultaneous equations two unknowns',
 'CT08':'graphing functions graph a function plot window settings zoom',
 'CT09':'table of values tables function table',
 'CT10':'roots zeros x-intercept analyze graph',
 'CT11':'intersection intersections of graphs two graphs meet',
 'CT12':'maximum minimum max min turning point analyze graph',
 'CT15':'investigate a mathematical model piecewise domain',
 'CT16':'investigate a mathematical model when does the model reach',
 'CT28':'entering data into lists enter data lists and spreadsheet',
 'CT29':'one-variable statistics OneVar mean median quartiles',
 'CT30':'creating box plots boxplot box-and-whisker',
 'CT31':'creating scatter plots scatter diagram LinReg LinRegMx linear regression line of best fit',
 'CT37':'binomPdf Binomial Pdf BinomialPdf exactly',
 'CT38':'binomCdf Binomial Cdf BinomialCdf at most at least',
 'CT39':'normCdf Normal Cdf NormalCdf',
 'CT40':'invNorm Inverse Normal InverseNormal',
 'CT51':'finding derivatives numerically numerical derivative nDeriv gradient at a point',
 'CT54':'finding definite integrals definite integral nInt numerical integral area under a curve'
};
const validTopics=(ids,label)=>{
 assert(ids.length>0&&ids.every(v=>topicIds.has(v))&&new Set(ids).size===ids.length,label+' topic tags');
 return ids;
};

for(const {id,topic,coverage} of audit.entries){
 assert.match(id,/^CT\d{2}$/);assert(!sourceRows.has(id),id);sourceRows.add(id);
 assert.deepEqual(Object.keys(coverage),courses,id+' course columns');
 const direct=[];
 for(const c of courses){
  const v=coverage[c], special=scoped[id]?.[c], reason=omitted[id]?.[c];
  assert(['D','L','-'].includes(v),id+' mark '+c);markCounts[c][v]++;
  if(v==='D'){assert(!special&&!reason);direct.push(c);}
  if(v==='-')assert(!special&&!reason);
  if(v==='L'){
   assert(Boolean(special)!==Boolean(reason),id+' limited case must declare a decision: '+c);
   used.add(id+'/'+c);
   if(special){
    scopedCounts[c]++;
    if(special.topics)validTopics(special.topics,id+'/'+c);
    if(special.path){
     assert.match(special.path,/^[a-z][a-z0-9-]*\/index\.html$/);
     assert.match(read('calculator-skills/'+special.path),/watch-bootstrap\.js/,id+'/'+c+' uses the shared Watch template');
     const spec=JSON.parse(read('calculator-skills/'+special.path.replace('index.html','definition.json')));
     assert.equal(spec.id,id+'-ai',id+'/'+c+' dedicated AI lesson');
    }
   }
  }
 }
 assert(typeof copy[id]==='string'&&copy[id].length>=15&&copy[id].length<135,id+' concise student description');
 skills[id]={direct,topics:validTopics([String(topic),...(crossTopic[id]??[])],id),description:copy[id],...(skillKeywords[id]?{keywords:skillKeywords[id]}:{}),...(scoped[id]?{scoped:scoped[id]}:{})};
}
assert.equal(sourceRows.size,audit.library.canonicalSkills);
assert.deepEqual(Object.keys(copy),[...sourceRows]);
for(const id of Object.keys(skillKeywords))assert(sourceRows.has(id),id+' keywords for a known skill');
for(const c of courses){
 assert.deepEqual(markCounts[c],{D:audit.courses[c].direct,L:audit.courses[c].limited,'-':audit.courses[c].notMapped});
}
for(const reviews of [scoped,omitted])for(const [id,exceptions] of Object.entries(reviews))for(const c of Object.keys(exceptions))assert(used.has(id+'/'+c),id+' not a limited exception: '+c);

// These are separate teaching routes, not permission inherited from the parent card.
const companions={
 'linear-system-three/index.html':{parent:'CT07',title:'Solve a 3×3 linear system',topics:['1','2'],description:'Use LinSolve with three equations in x, y and z.',direct:['aa-hl','ai-sl','ai-hl'],keywords:'linsolve simultaneous three equations three unknowns'},
 'maximum/index.html':{parent:'CT12',title:'Find a graph maximum',topics:['5','2'],description:'Check the highest point and compare it with the endpoints.',direct:[...courses]},
 'histogram/index.html':{parent:'CT30',title:'Frequency histograms',topics:['4'],description:'Use equal-width bars to display and compare frequencies.',direct:['ai-sl','ai-hl'],keywords:'creating histograms histogram frequency bin class width',note:'Use equal-width bins and count frequencies below a cutoff. This is not a cumulative-frequency graph.'},
 'recurring-loan-payments/index.html':{parent:'CT05',title:'Find a recurring loan payment',topics:['1'],description:'Use Finance Solver to find a regular payment when payment and compounding frequencies differ.',direct:['ai-sl','ai-hl'],keywords:'finance loan amortisation recurring payment quarterly monthly compounding annuity PMT'},
 'scalar-logarithms/index.html':{parent:'CT01',title:'Enter and check a logarithm',topics:['1'],description:'Use the true log template and verify an arbitrary-base logarithm with change of base.',direct:[...courses],keywords:'logarithm base log ln natural exponential change of base'},
 'polynomial-roots/index.html':{parent:'CT06',title:'Find the real roots of a polynomial',topics:['1','2'],description:'Use Polynomial Tools to find every real root of a quadratic or cubic, including when a coefficient is zero.',direct:[...courses],keywords:'polyRoots quadratic cubic root real polynomial solver coefficient'},
 'numerical-first-derivative/index.html':{parent:'CT51',title:'Find a numerical first derivative',topics:['5'],description:'Evaluate the derivative of an expression at a point in radians without differentiating it first.',direct:['aa-sl','aa-hl','ai-hl'],keywords:'first derivative nDerivative quotient radians differentiate slope gradient'},
 'second-derivative/index.html':{parent:'CT51',title:'Use the numerical second derivative',topics:['5'],description:'Compare concavity on both sides of a point and check whether the curve levels off.',direct:['aa-sl','aa-hl','ai-hl'],keywords:'second derivative concavity inflection stationary'},
 'binomial-critical-region/index.html':{parent:'CT50',title:'Find a binomial critical region and power',topics:['4'],description:'Check two null tails to fix the cutoff. Switch to a specified alternative to find Type II error and power.',direct:['ai-hl'],keywords:'binomial CDF upper tail critical region cutoff type I type II beta power'}
};
const foundations={
 'handset-keys/index.html':{id:'SUP-HANDSET-KEYS',title:'Find your way around the keypad',topics:[],direct:[...courses],note:'Find trig, equals, minus and fractions. Try exact and decimal answers.'},
 'handset-settings/index.html':{id:'SUP-HANDSET-SETTINGS',title:'Set up your TI-Nspire',topics:['start'],direct:[...courses],note:'Find Display Digits, Angle and Calculation Mode.'}
};
// Prerequisite placements link to the same Watch/Try, never invent a DP code.
const prior={
 groups:{
  P1:'Number sense, fractions and percentages',
  P3:'Coordinates and linear systems',
  P4:'Geometry and right-triangle trigonometry',
  P5:'Probability, sets and data'
 },
 skills:{
  CT01:['P1.2','P1.4'], CT02:['P4.4'], CT07:['P3.2'], CT08:['P3.2'],
  CT09:['P3.1','P3.2'], CT29:['P5.3'], CT30:['P5.3']
 },
 routes:{'handset-keys/index.html':['P1.1','P1.2']}
};
const explainerSource=read('explainers/catalogue.js');
for(const [id,codes] of [...Object.entries(prior.skills),...Object.entries(prior.routes)]){
 assert(ownSkillOrFoundation(id),id+' known library skill or foundation');
 for(const code of codes){
  assert(prior.groups[code.split('.')[0]],code+' known Prior Knowledge category');
  assert(explainerSource.includes('"priorCode":"'+code+'"'),code+' actual Prior Knowledge concept');
 }
}
function ownSkillOrFoundation(id){return Object.hasOwn(skills,id)||Object.hasOwn(foundations,id);}
for(const [route,entry] of Object.entries(foundations)){
 if(entry.topics.length)validTopics(entry.topics,entry.id);
 else assert(Object.hasOwn(prior.routes,route),entry.id+' must have a prior-knowledge placement');
 const definition=JSON.parse(read('calculator-skills/'+route.replace('index.html','definition.json')));
 assert.equal(definition.id,entry.id,route+' shared Watch ID');
 assert.match(read('calculator-skills/'+route),/watch-bootstrap\.js/,route+' must use shared Watch bootstrap');
}
const context={window:{}};
vm.runInNewContext(read('calculator-skills/handheld-catalog-routes.js'),context);
const registry=context.window.HANDHELD_CATALOG_ROUTES;
assert.deepEqual(Object.keys(registry.skills),[...sourceRows]);
const aliasWindow={location:{protocol:'https:'},HANDHELD_CATALOG_ROUTES:registry,
 CALCULATOR_COURSE_SCOPE:{skills}};
vm.runInNewContext(read('calculator-skills/guide-links.js'),{window:aliasWindow,URLSearchParams});
const bookmarks=aliasWindow.CalculatorLessonLinks;
for(const id of sourceRows){
 const path=registry.skills[id].path;
 assert.equal(bookmarks.publishedHref(id,'watch'),path,id+' bookmark');
 assert.equal(new URL(bookmarks.publishedHref(id,'try'),base).searchParams.get('mode'),'try',id+' Try bookmark');
 assert(fs.existsSync(new URL('calculator-skills/'+path,base)),id+' existing destination');
}
assert.equal(bookmarks.publishedHref('ct03','watch','ai-sl'),'counting-ai/index.html?course=ai-sl');
assert.equal(bookmarks.publishedHref('CT06','try','aa-sl'),'solve/index.html?mode=try&example=demo&course=aa-sl');
assert.equal(bookmarks.publishedHref('CT12','try'),'index.html?mode=try&example=demo');
assert.equal(bookmarks.publishedHref('CT38','try'),'binomial/index.html?case=binomial-demo&mode=try');
assert.equal(bookmarks.publishedHref('https://example.com','watch'),null);
assert.equal(bookmarks.publishedHref('CT00','try'),null);
aliasWindow.location.protocol='file:';
assert.equal(bookmarks.publishedHref('CT01','watch'),null,'preserve the offline guide');

const paths=new Set();
for(const [id,rows] of Object.entries(registry.companions)){
 for(const row of rows){
  assert(!paths.has(row.path),row.path);paths.add(row.path);
  assert.equal(companions[row.path]?.parent,id,row.path+' course scope required');
  assert(fs.existsSync(new URL('calculator-skills/'+row.path,base)),row.path);
 }
}
assert.deepEqual([...paths],Object.keys(companions));
for(const [route,entry] of Object.entries(companions))validTopics(entry.topics,route);

/* Levels: how much a student of each course needs a lesson (GLOSSARY: Calculator level).
   need     the simplest, most general workflow; enough for everything the course can ask.
   nice     a neater or quicker route to something a need-to-know workflow already does.
   advanced worth having for speed or understanding; a student can get by without it.
   The razor: fewer, more general workflows to remember. So where one lesson is the only one for
   a syllabus statement it is need-to-know; where two do the same job the more general one is.
   Each lesson has a default and, where courses differ, a per-course level. */
const levelNames=['need','nice','advanced'];
const levelOf={
 'handset-keys/index.html':'need','handset-settings/index.html':'need','number-entry/index.html':'need',
 'scalar-logarithms/index.html':'need','angle-modes/index.html':'need','counting/index.html':'need',
 'counting-ai/index.html':'advanced',       // Binomial Cdf gives the probability without the coefficient
 'sequences/index.html':'need','finance-solver/index.html':'need','recurring-loan-payments/index.html':'need',
 'solve/index.html':'need',
 'polynomial-roots/index.html':{'aa-sl':'nice','aa-hl':'nice','ai-sl':'need','ai-hl':'need'}, // AA: zeros on a graph does it
 'linear-system/index.html':{'aa-sl':'nice','aa-hl':'nice','ai-sl':'need','ai-hl':'need'},    // AA: intersection on a graph does it
 'linear-system-three/index.html':'need',  // AA AHL 1.16 and AI SL 1.8: the two-equation demo does not teach the three-variable setup.
 'window/index.html':'need','trace-table/index.html':'need','zeros/index.html':'need','intersection/index.html':'need',
 'index.html':'need','maximum/index.html':'need',
 'inequalities/index.html':{'aa-sl':'nice','aa-hl':'need','ai-hl':'advanced'},
 'trig-interval/index.html':'need',
 'piecewise/index.html':{'aa-sl':'advanced','aa-hl':'advanced','ai-sl':'nice','ai-hl':'need'},
 'threshold/index.html':'need','lengths-bearings/index.html':'need','voronoi/index.html':'need',
 'named-lists/index.html':'need','one-variable-stats/index.html':'need','boxplots/index.html':'need',
 'histogram/index.html':'nice','linear-regression/index.html':'need','spearman/index.html':'need',
 'expectation/index.html':'need',
 'binomial-pdf/index.html':'nice',          // Binomial Cdf with the same lower and upper bound gives "exactly"
 'binomial/index.html':'need','normal/index.html':'need','inverse-normal/index.html':'need',
 'normal-parameter/index.html':'need','random-simulation/index.html':'advanced',
 't-tests/index.html':'need','chi-square-independence/index.html':'need','chi-square-goodness-of-fit/index.html':'need',
 'derivative/index.html':'need','numerical-first-derivative/index.html':'nice','second-derivative/index.html':'advanced',
 'stationary/index.html':'nice',            // minimum and maximum on a graph find the same points
 'displacement-distance/index.html':'need','integral/index.html':'need','area-between/index.html':'nice',
 'trapezoidal/index.html':'need','volume-revolution/index.html':'need','vectors/index.html':'need','complex/index.html':'need',
 'matrices/index.html':'need','matrix-transformations/index.html':'need','matrix-systems/index.html':'nice',
 'markov-chains/index.html':'need','eigenvalues/index.html':'need','adjacency-walks/index.html':'need',
 'minimum-route-table/index.html':'need','quadratic-regression/index.html':'need','exponential-regression/index.html':'nice',
 'log-linearization/index.html':'need','poisson/index.html':'need','sampling-means/index.html':'need',
 'z-test/index.html':'nice','confidence-intervals/index.html':'need','binomial-test/index.html':'nice',
 'binomial-critical-region/index.html':'need', // AI AHL 4.18: critical regions and Type II probability are not in the p-value lesson.
 'euler-method/index.html':'need','coupled-euler/index.html':'need'
};
// A statement whose lessons are all above need-to-know, with the need-to-know way of doing it.
const noNeedLesson={
 'ai-sl 4.5':'Basic probability needs only arithmetic on the calculator.',
 'ai-hl 4.5':'Basic probability needs only arithmetic on the calculator.',
 'aa-sl 5.6':'The numerical derivative in the tangent lesson (5.4) is the same command.',
 'aa-hl 5.6':'The numerical derivative in the tangent lesson (5.4) is the same command.',
 'ai-hl 5.9':'The numerical derivative in the tangent lesson (5.4) is the same command.',
 'aa-sl 5.7':'Graph the derivative and use the need-to-know graph tools.',
 'aa-hl 5.7':'Graph the derivative and use the need-to-know graph tools.',
 'ai-hl 5.10':'Graph the derivative and use the need-to-know graph tools.'
};
/* Core skills: the handful of handheld workflows a student has to remember. A lesson is one worked
   use of a core skill, so the long list of need-to-know lessons is a short list of things to know:
   "analyse a graph" is one skill whether it finds a zero, an intersection or a maximum. */
const coreSkills=[
 {key:'setup',title:'Set up the calculator',about:'Find the keys and set degrees or radians before you start.'},
 {key:'calculate',title:'Type it in and evaluate',about:'One Calculator page for standard form, logs, nCr, sequences, lengths and distances.'},
 {key:'solve',title:'Solve an equation',about:'nSolve, the polynomial root finder and LinSolve: type the equation, read the answer.'},
 {key:'finance',title:'Finance Solver',about:'Fill in what you know, solve for the one you do not. Interest, loans and savings.'},
 {key:'graph',title:'Graph a function',about:'Enter the function, fix the window, read values with Trace or a table.'},
 {key:'analyse',title:'Analyse a graph',about:'One menu finds zeros, intersections, maximum and minimum. It answers most "solve" and "when" questions.'},
 {key:'lists',title:'Lists and one-variable statistics',about:'Put the data in lists, then get the mean, quartiles, standard deviation and plots.'},
 {key:'regression',title:'Two lists: correlation and regression',about:'Two lists in, then the correlation and the line or curve of best fit.'},
 {key:'distributions',title:'Probability distributions',about:'Pick the distribution, give the bounds, read the probability. Or go back from a probability.'},
 {key:'tests',title:'Hypothesis tests and intervals',about:'Pick the test, enter the data or summary values, read the p-value or interval.'},
 {key:'derivative',title:'Numerical derivative',about:'The gradient at a point without differentiating by hand.'},
 {key:'integral',title:'Numerical integral',about:'Definite integral between two limits: areas, volumes, totals and distance.'},
 {key:'vectors',title:'Vectors',about:'Enter vectors, then lengths, dot products and angles.'},
 {key:'complex',title:'Complex numbers',about:'Enter a complex number and switch between rectangular and polar form.'},
 {key:'matrices',title:'Matrices',about:'Enter a matrix once, then powers, inverses, determinants and eigenvalues.'},
 {key:'euler',title:'Step-by-step tables',about:'Repeat one update rule down a table, as in Euler\'s method.'}
];
const coreOf={
 setup:['handset-keys','handset-settings','angle-modes'],
 calculate:['number-entry','scalar-logarithms','counting','counting-ai','sequences','lengths-bearings','voronoi'],
 solve:['solve','polynomial-roots','linear-system','linear-system-three','matrix-systems'],
 finance:['finance-solver','recurring-loan-payments'],
 graph:['window','trace-table','piecewise'],
 analyse:['zeros','intersection','','maximum','inequalities','threshold','trig-interval','stationary'],
 lists:['named-lists','one-variable-stats','boxplots','histogram','expectation','random-simulation'],
 regression:['linear-regression','spearman','quadratic-regression','exponential-regression','log-linearization'],
 distributions:['binomial-pdf','binomial','normal','inverse-normal','normal-parameter','poisson','sampling-means'],
 tests:['t-tests','chi-square-independence','chi-square-goodness-of-fit','z-test','confidence-intervals','binomial-test','binomial-critical-region'],
 derivative:['derivative','numerical-first-derivative','second-derivative'],
 integral:['integral','area-between','volume-revolution','displacement-distance','trapezoidal'],
 vectors:['vectors'],complex:['complex'],
 matrices:['matrices','matrix-transformations','markov-chains','eigenvalues','adjacency-walks','minimum-route-table'],
 euler:['euler-method','coupled-euler']
};
const core={};
for(const [key,names] of Object.entries(coreOf)){
 assert(coreSkills.some(skill=>skill.key===key),key+' is a core skill');
 for(const name of names){const route=name?name+'/index.html':'index.html';assert(!core[route],route+' has two core skills');core[route]=key;}
}
for(const route of Object.keys(levelOf))assert(core[route],route+' needs a core skill');
assert.equal(Object.keys(core).length,Object.keys(levelOf).length,'a core skill names a lesson that is not listed');
const levels=Object.fromEntries(courses.map(c=>[c,{}]));
{
 const routesOf=c=>[
  ...Object.entries(foundations).filter(([,v])=>v.direct.includes(c)).map(([route])=>route),
  ...Object.entries(skills).flatMap(([id,v])=>v.direct.includes(c)||v.scoped?.[c]?[v.scoped?.[c]?.path||registry.skills[id].path]:[]),
  ...Object.entries(companions).filter(([,v])=>v.direct.includes(c)).map(([route])=>route)];
 const listed=new Set();
 for(const c of courses)for(const route of routesOf(c)){
  const entry=levelOf[route],level=typeof entry==='string'?entry:entry?.[c];
  assert(levelNames.includes(level),route+' needs a level for '+c);
  levels[c][route]=level;listed.add(route);
 }
 for(const [route,entry] of Object.entries(levelOf)){
  assert(listed.has(route),route+' has a level but is in no course');
  if(typeof entry!=='string')for(const c of Object.keys(entry))assert(Object.hasOwn(levels[c],route),route+' has a level for '+c+', where it is not listed');
 }
}

const lines=record=>Object.entries(record).map(([k,v])=>'  '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n');
const out='/* Generated by scripts/check-calculator-catalogue.mjs --write from the audited 2021 teaching matrix. */\n'+
 'window.CALCULATOR_COURSE_SCOPE={skills:{\n'+lines(skills)+'\n},companions:{\n'+lines(companions)+'\n},foundations:{\n'+lines(foundations)+'\n},levels:{\n'+lines(levels)+'\n},coreSkills:'+JSON.stringify(coreSkills)+',core:'+JSON.stringify(core)+',prior:'+JSON.stringify(prior)+'};\n';
const runtime='calculator-skills/guide-course-scope.js';
if(process.argv.includes('--write'))fs.writeFileSync(new URL(runtime,base),out);
assert.equal(read(runtime),out,'course scope is stale; run node scripts/check-calculator-catalogue.mjs --write');
console.log(courses.map(c=>{
 const n=Object.values(companions).filter(v=>v.direct.includes(c)).length;
 const f=Object.values(foundations).filter(v=>v.direct.includes(c)).length;
 return `${c} ${markCounts[c].D+scopedCounts[c]} skills + ${n} companion${n===1?'':'s'} + ${f} foundation guides`;
}).join('; '));

// Shared finder may index one genuine workflow under both a prerequisite
// and its DP use, but it does not duplicate cards or grant course eligibility.
const finder={location:{protocol:'https:'},URLSearchParams};finder.window=finder;
for(const file of [
 'calculator-skills/guide-links.js','calculator-skills/lessons-data.js',
 'calculator-skills/handheld-catalog-routes.js','calculator-skills/guide-launch-scope.js',
 'calculator-skills/guide-course-scope.js','explainers/syllabus-index.js',
 'calculator-skills/guide-syllabus-scope.js','calculator-skills/guide-model.js'
])vm.runInNewContext(read(file),finder,{filename:file});
const catalogueModel=finder.CalculatorGuideModel;
for(const course of courses){
 const rows=catalogueModel.courseRows(course),sections=catalogueModel.scopes(course,rows);
 const select=key=>catalogueModel.matchingRows(rows,new Set([key]),'');
 assert.equal(select('start').map(row=>row.id).join(','),'SUP-HANDSET-SETTINGS,CT02');
 assert.equal(select('prior').length,8,course+' eight unique prerequisite cards');
 assert.equal(select('prior:P1').map(row=>row.id).join(','),'SUP-HANDSET-KEYS,CT01');
 assert(!select('prior').some(row=>row.id==='SUP-HANDSET-SETTINGS'));
 assert.equal(select('prior:P5').map(row=>row.id).join(','),'CT29,CT30');
 assert(select('1.1').some(row=>row.id==='CT01'),'preserve the DP placement');
 assert.equal(sections.filter(row=>row.key==='prior').length,1);
 assert(catalogueModel.portableFilter('prior:P3'));
 assert(!catalogueModel.portableFilter('3.2'));
}

// Protect required worked routes, not just a generic Need lesson elsewhere under the same statement.
for(const [path,codes] of Object.entries({
 'linear-system-three/index.html':{'aa-hl':'1.16','ai-sl':'1.8','ai-hl':'1.8'},
 'binomial-critical-region/index.html':{'ai-hl':'4.18'}
})){
 for(const course of courses){
  const code=codes[course], rows=catalogueModel.courseRows(course);
  const target=rows.find(row=>row.href===path);
  if(!code){assert.equal(target,undefined,course+' must not gain '+path);continue;}
  assert(target?.codes.includes(code),course+' '+path+' belongs to '+code);
  assert(catalogueModel.matchingRows(rows,new Set([code]),'',new Set(['need']))
   .some(row=>row.href===path),course+' '+code+' Need filter must retain '+path);
 }
}

// Levels: every listed lesson has one, and every syllabus statement with a lesson has a need-to-know
// lesson unless the exception says which need-to-know workflow does the job.
{
 const used=new Set();
 for(const course of courses){
  const rows=catalogueModel.courseRows(course),byCode=new Map();
  for(const row of rows){
   assert(levelNames.includes(row.level),course+' '+row.href+' level');
   for(const code of row.codes)byCode.set(code,[...(byCode.get(code)??[]),row.level]);
  }
  for(const [code,found] of byCode){
   const key=course+' '+code;
   if(found.includes('need'))assert(!noNeedLesson[key],key+' has a need-to-know lesson; drop the exception');
   else{assert(noNeedLesson[key],key+' has lessons but none is need-to-know');used.add(key);}
  }
  const count=name=>catalogueModel.matchingRows(rows,new Set(),'',new Set([name])).length;
  assert.equal(count('need')+count('nice')+count('advanced'),rows.length);
  assert.equal(catalogueModel.matchingRows(rows,new Set(),'',new Set()).length,rows.length,'no level ticked shows everything');
  const groups=catalogueModel.grouped(rows);
  assert.equal(groups.reduce((n,group)=>n+group.rows.length,0),rows.length,course+' every lesson sits under one core skill');
  const needed=groups.filter(group=>group.rows.some(row=>row.level==='need'));
  assert(needed.length<=16,course+' has '+needed.length+' need-to-know core skills; the point is a short list');
  console.log(`${course}: ${needed.length} core skills to know (${count('need')} need-to-know lessons, ${count('nice')} nice to know, ${count('advanced')} advanced)`);
 }
 assert.deepEqual(Object.keys(noNeedLesson).filter(key=>!used.has(key)),[],'unused level exception');
}

// A teacher's AI SL calculator checklist (docs/calculator-skills/ai-sl-teacher-checklist.json):
// searching the AI SL library in the teacher's own words must find the lesson that teaches it.
{
 const checklist=JSON.parse(read('docs/calculator-skills/ai-sl-teacher-checklist.json'));
 assert.equal(checklist.course,'ai-sl');
 const rows=catalogueModel.courseRows('ai-sl');
 for(const {skill,search,lessons} of checklist.skills){
  assert(lessons.length>0,skill+' needs a lesson');
  for(const route of lessons)assert(rows.some(row=>row.href===route),skill+': '+route+' is not an AI SL lesson');
  for(const words of [skill,...search]){
   const found=catalogueModel.matchingRows(rows,new Set(),words).map(row=>row.href);
   for(const route of lessons)assert(found.includes(route),'AI SL search "'+words+'" should find '+route);
  }
 }
}

// A visible lesson can safely start captions-only, but may never escape the
// signed narration inventory. Use the same course rows students browse.
const catalogueRoutes=new Set(courses.flatMap(course=>catalogueModel.courseRows(course).map(row=>
 new URL(row.href,'https://catalogue.invalid/calculator-skills/').pathname.slice(1))));
const voiceAudit=JSON.parse(execFileSync(process.execPath,[
 fileURLToPath(new URL('scripts/check-calculator-narration.mjs',base)), '--audit'
],{encoding:'utf8'}));
const queuedRoutes=new Set(voiceAudit.routes.map(row=>row.route));
const untracked=[...catalogueRoutes].filter(route=>!queuedRoutes.has(route)).sort();
assert.deepEqual(untracked,[],'Every listed Calculator Skills route needs a narration inventory entry');
