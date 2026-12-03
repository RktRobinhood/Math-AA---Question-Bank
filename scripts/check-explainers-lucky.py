"""Verify the shared banner dice from actual Explainers filters and lessons."""
import argparse
from urllib.parse import parse_qs,urlsplit
from playwright.sync_api import sync_playwright,expect
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('base')
parser.add_argument('--browser',default='/usr/bin/chromium')
parsed=parser.parse_args()
ROOT=parsed.base.rstrip('/')+'/explainers/'
TEST_RANDOM="""window.__luckySession=crypto.randomUUID();
Object.defineProperty(window.crypto,'getRandomValues',{
 value(values){values[0]=window.__nextDraw??0;return values;}
});"""
def args(page): return {k:v[0] for k,v in parse_qs(urlsplit(page.url).query).items()}
def ids(page): return page.locator('#exp-collection-results a[data-lesson]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.lesson)')
def roll(page,dice,r):
 page.evaluate('(r)=>{window.__nextDraw=r}',r)
 uid=page.evaluate('window.__luckySession')
 dice.click(); expect(page.locator('#exp-lesson')).to_be_visible()
 assert page.evaluate('window.__luckySession')==uid
 return args(page)['lesson']
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=parsed.browser,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height in [(390,844),(1280,800)]:
  p=br.new_page(viewport={'width':width,'height':height},has_touch=width<600)
  p.add_init_script(TEST_RANDOM); errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  go=lambda query:p.goto(ROOT+'?'+query)
  dice=p.get_by_role('button',name='Are you feeling lucky?',exact=True)
  seq=p.locator('#exp-lesson-position')
  back=p.get_by_role('link',name='Back to results')
  go('course=aa-sl&subtopic=2.7&view=list&sort=title-desc')
  candidates=ids(p);assert len(candidates)==2,candidates
  assert roll(p,dice,0)==candidates[0];expect(seq).to_have_text('1 of 2')
  assert roll(p,dice,0)==candidates[1];expect(seq).to_have_text('2 of 2')
  assert args(p)=={'course':'aa-sl','subtopic':'2.7','view':'list','sort':'title-desc','lesson':candidates[1]}
  p.get_by_role('link',name='Previous lesson').click(); expect(seq).to_have_text('1 of 2')
  p.get_by_role('link',name='Next lesson').click(); expect(seq).to_have_text('2 of 2')
  back.click();assert ids(p)==candidates
  p.go_back(); expect(seq).to_have_text('2 of 2')
  go('course=aa-sl&scope=2,3&q=quadratic&library=1&view=list&sort=short')
  candidates=ids(p);assert len(candidates)>=2,candidates
  for i,lesson in enumerate(candidates):
   assert roll(p,dice,i)==lesson
   expect(seq).to_have_text(f'{i+1} of {len(candidates)}')
   back.click(); assert ids(p)==candidates
   assert args(p)=={'course':'aa-sl','scope':'2,3','q':'quadratic','library':'1','view':'list','sort':'short'}
  go('course=ai-sl&scope=3.2&view=list');assert ids(p)==['G02']
  assert roll(p,dice,0)=='G02';expect(dice).to_be_disabled()
  expect(seq).to_have_text('1 of 1')
  go('course=aa-hl&subtopic=P5&view=list')
  assert set(ids(p))=={'P17','P18','P19'}
  one=roll(p,dice,1);assert one in {'P17','P18','P19'}
  two=roll(p,dice,1);assert two in {'P17','P18','P19'} and one!=two
  assert args(p)['subtopic']=='P5'
  go('course=ai-hl&scope=P5&q=P5.3&library=1')
  assert ids(p)==['P19'];assert roll(p,dice,0)=='P19'
  assert args(p)['scope']=='P5' and args(p)['q']=='P5.3'
  go('course=aa-sl&library=1&q=no-explainer-83122')
  expect(dice).to_be_disabled(); url=p.url;dice.evaluate('el=>el.click()');assert p.url==url
  go('course=aa-sl&lesson=N01')
  for cid in ['aa-sl','aa-hl','ai-sl','ai-hl']:
   p.evaluate('(id)=>QB_COURSE.set(id)',cid)
   available=p.evaluate("""id=>ExplainerSelection.results(ExplainerSidebar.coverage(QB_EXPLAINERS,id),new Set(),'').map(r=>r.id)""",cid)
   for position in [0,.5,1]:
    shown=args(p).get('lesson')
    eligible=[x for x in available if x!=shown]
    i=round(position*(len(eligible)-1))
    assert roll(p,dice,i)==eligible[i]
    assert args(p)['course']==cid
    expect(p.locator('#exp-lesson-sequence')).to_be_hidden()
  assert not errors,errors;p.close()
  print(width,'context, filtered uniform endpoint coverage, filter retention, no-repeat, next/back, Prior Knowledge, singleton, disabled-empty and every course passed',flush=True)
 br.close()
