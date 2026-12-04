/* Calculator Skills taught workflows, indexed by first-assessment 2021 syllabus.
   Course eligibility still comes exclusively from guide-course-scope.js.
   See docs/calculator-skills/full-matrix.md and the individual Watch/Try routes.
   Entries identify a relevant worked skill, not coverage of an entire statement.
   The course syllabus supplies all names; some general tools have no code. */
(() => {
  'use strict';
  const all=['aa-sl','aa-hl','ai-sl','ai-hl'],aa=all.slice(0,2),ai=all.slice(2);
  const on=(courses,codes)=>Object.fromEntries(courses.map(id=>[id,codes.split(' ')]));
  const shared=codes=>on(all,codes), analysis=codes=>on(aa,codes), applications=codes=>on(ai,codes);
  const hl=(course,codes)=>on([course+'-hl'],codes);
  const both=(a,b)=>({...analysis(a),...applications(b)});
  const skills={
    CT01:shared('1.1'),
    CT02:{...shared('3.2 3.3'),'aa-sl':['3.2','3.3','3.4'],'aa-hl':['3.2','3.3','3.4'],'ai-hl':['3.2','3.3','3.7']},
    CT03:{...both('1.9','4.8'),'aa-hl':['1.9','1.10']},
    CT04:shared('1.2 1.3'),
    CT05:shared('1.4'),
    CT06:{...analysis('2.10'),...applications('1.8')},
    CT07:{...analysis('2.10'),...applications('1.8'),'aa-hl':['1.16','2.10']},
    CT08:shared('2.3'),
    CT09:shared('2.2 2.3'),
    CT10:both('2.4 2.7 2.10','2.4'),
    CT11:both('2.4 2.10','2.4'),
    CT12:both('2.4 5.8','2.4 5.6 5.7'),
    CT13:{...analysis('2.7 2.10'),...hl('ai','2.6'),'aa-hl':['2.7','2.10','2.15']},
    CT14:{...analysis('3.8'),...hl('ai','3.8')},
    CT15:{...analysis('2.2'),'ai-sl':['2.5','2.6'],'ai-hl':['2.2','2.9']},
    CT16:both('2.9 2.10','2.5 2.6'),
    CT17:shared('3.1 3.2 3.3'),
    CT18:applications('3.6'),
    CT19:{...hl('aa','3.12 3.13'),...hl('ai','3.10 3.13')},
    CT20:{...hl('aa','1.12 1.13'),...hl('ai','1.12 1.13')},
    CT21:hl('ai','1.14'),CT22:hl('ai','3.9'),CT23:hl('ai','1.14'),
    CT24:hl('ai','4.19'),CT25:hl('ai','1.15'),CT26:hl('ai','3.15'),CT27:hl('ai','3.16'),
    CT29:shared('4.3'),CT30:shared('4.2 4.3'),CT31:shared('4.4'),
    CT32:hl('ai','2.5 2.6 4.13'),CT33:hl('ai','2.5 2.6 4.13'),CT34:hl('ai','2.10'),
    CT35:applications('4.10'),CT36:shared('4.7'),CT37:shared('4.8'),CT38:shared('4.8'),
    CT39:shared('4.9'),CT40:shared('4.9'),CT41:analysis('4.9 4.12'),
    CT42:hl('ai','4.17'),CT43:hl('ai','4.15'),CT44:applications('4.5'),CT45:hl('ai','4.18'),
    CT46:{'ai-sl':['4.11'],'ai-hl':['4.11','4.18']},CT47:applications('4.11'),
    CT48:applications('4.11'),CT49:hl('ai','4.16'),CT50:hl('ai','4.18'),
    CT51:shared('5.4'),CT52:both('5.8','5.6'),CT53:{...analysis('5.9'),...hl('ai','5.13')},
    CT54:{...both('5.5 5.11','5.5'),'ai-hl':['5.5','5.12']},
    CT55:analysis('5.11'),CT56:applications('5.8'),
    CT57:{...hl('aa','5.17'),...hl('ai','5.12')},CT58:hl('ai','5.16'),CT59:hl('ai','5.16 5.17')
  };
  const routes={
    'linear-system-three/index.html':{...hl('aa','1.16'),...applications('1.8')},
    'maximum/index.html':skills.CT12,
    'histogram/index.html':applications('4.2'),
    'recurring-loan-payments/index.html':applications('1.7'),
    'scalar-logarithms/index.html':{...both('1.5 1.7','1.5'),...hl('ai','1.5 1.9')},
    'polynomial-roots/index.html':both('2.7','1.8'),
    'numerical-first-derivative/index.html':{...analysis('5.6'),...hl('ai','5.9')},
    'second-derivative/index.html':{...analysis('5.7 5.8'),...hl('ai','5.10')},
    'binomial-critical-region/index.html':hl('ai','4.18')
  };
  window.CALCULATOR_CATALOGUE_SYLLABUS={skills,routes};
})();
