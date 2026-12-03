"""Verify the shared banner dice from actual Practice controls and the embed."""
import argparse
from playwright.sync_api import sync_playwright,expect
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('base')
parser.add_argument('--browser',default='/usr/bin/chromium')
parsed=parser.parse_args()
ROOT=parsed.base.rstrip('/')+'/'
def goto(p,path):
 p.goto(ROOT+path,wait_until='load')
 p.wait_for_function('!!window.QB_PRACTICE')
def data(p):
 return p.evaluate('''() => {let {state,learner,course}=QB_PRACTICE;let {question,item}=state;return {scope:[...state.scope],course,chosen:item?.unit,level:item?.level,kind:item?.kind,type:question?.type,fresh:question&&QBEngine.signature(question),attempts:learner.state.attempts.length,storage:localStorage.getItem('qb_practice_v1')};}''')
def controls(p,phone):
 if phone:p.locator('.practice-filter-trigger').click();expect(p.locator('.practice-filter-dialog')).to_be_visible()
 return p.locator('.practice-side')
def done(side,phone):
 if phone:side.get_by_role('button',name='Done').click()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=parsed.browser, args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,w,h in [('desktop',1280,800),('phone',390,844),('short',640,320)]:
  ctx=br.new_context(viewport={'width':w,'height':h},has_touch=w<=640);p=ctx.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  goto(p,'practice.html?course=aa-sl');expect(p.locator('.practice-empty')).to_be_visible()
  dice=p.get_by_role('button',name='Are you feeling lucky?',exact=True);expect(dice).to_be_enabled()
  phone=w<=860
  initialURL=p.url;dice.click();one=data(p);dice.click();two=data(p)
  assert (one['course'],one['scope'],one['kind'],two['course'],two['scope'],two['kind'])==('aa-sl',[],'generated','aa-sl',[],'generated') and one['fresh']!=two['fresh'],(one,two)
  assert p.url==initialURL
  assert two['attempts']==0
  p.get_by_role('button',name='Skip',exact=True).click();assert data(p)==two
  if phone:p.locator('.practice-filter-dialog').get_by_role('button',name='Done').click()
  goto(p,'practice.html?course=aa-sl&level=exam')
  side=controls(p,phone)
  target=p.evaluate("QB_PRACTICE.learner.typesOf('3.4').find(t=>t.id==='t3-composite-circular-region')")
  side.get_by_role('searchbox',name='Find a subtopic').fill(target['name']);expect(dice).to_be_enabled();done(side,phone)
  dice.click();searched=data(p)
  assert searched['scope']==[] and searched['chosen']=='3.4' and searched['type']==target['id'] and searched['level'] in (3,4),searched
  target_answer=p.locator('.qcard input:not([type=hidden]):not([type=radio]):not([type=checkbox])');expect(target_answer.first).to_be_visible()
  for entry in target_answer.all():entry.fill('1')
  p.get_by_role('button',name='Check',exact=True).click();expect(p.get_by_role('button',name='Next question',exact=False)).to_be_visible();assert data(p)['attempts']==1
  p.evaluate("localStorage.removeItem('qb_practice_v1')")
  goto(p,'practice.html?course=aa-sl')
  side=controls(p,phone)
  side.get_by_role('checkbox',name='Select all of Geometry and Trigonometry').locator('..').locator('..').locator('.tn').click()
  sub=side.get_by_role('checkbox',name='Select 3.4 Circle: radians, arcs and sectors',exact=True)
  sub.check()
  target=p.evaluate("QB_PRACTICE.learner.typesOf('3.4').find(t=>t.id==='t3-composite-circular-region')")
  search=side.get_by_role('searchbox',name='Find a subtopic')
  search.fill(target['name']);mode=side.get_by_role('combobox',name='Level of the questions')
  mode.select_option('easy');expect(dice).to_be_disabled()
  mode.select_option('exam');expect(dice).to_be_enabled()
  done(side,phone);expect(dice).to_be_enabled();url=p.url
  dice.click();expect(p.locator('.qcard')).to_be_focused();first=data(p)
  assert (first['course'],first['scope'],first['chosen'],first['type'],first['kind'])==('aa-sl',['3.4'],'3.4','t3-composite-circular-region','generated') and first['level'] in [3,4],first
  assert p.url==url
  answer=p.locator('.qcard input:not([type=hidden]):not([type=radio]):not([type=checkbox])').first;expect(answer).to_be_visible();answer.fill('123.456')
  dice.click();second=data(p)
  assert second['fresh']!=first['fresh'] and second['type']==first['type'] and second['storage']==first['storage'] and second['attempts']==0
  expect(answer).to_have_value('')
  side=controls(p,phone);search=side.get_by_role('searchbox',name='Find a subtopic');search.fill('no matching subtopic abc')
  done(side,phone);expect(dice).to_be_disabled();same=data(p);assert same==second
  p.get_by_role('tab',name='Progress').click();expect(dice).to_be_disabled()
  p.get_by_role('tab',name='Practise').click();expect(dice).to_be_disabled()
  goto(p,'practice.html?course=aa-sl&scope=1.1,1.2,1.3&level=easy')
  first=data(p);dice.click();middle=data(p);p.get_by_role('button',name='Skip',exact=True).click();last=data(p)
  assert {x['chosen'] for x in (first,middle,last)}=={'1.1','1.2','1.3'} and all(x['attempts']==0 for x in (first,middle,last))
  # Answer a bonus roll and continue using the real Next control in Adaptive.
  goto(p,'practice.html?course=aa-sl&scope=1.1,1.2,1.3')
  dice.click();p.wait_for_function("QB_PRACTICE.state.item.reason==='fixed'")
  for _ in range(12):
   if p.evaluate("QB_PRACTICE.state.question.parts.every(p=>p.answer.kind==='number')"):break
   dice.click()
  else:raise AssertionError('Could not get a numeric question for the actual Check/Next journey')
  controls_now=p.evaluate("[QB_PRACTICE.state.mode,QB_PRACTICE.state.itemMode,QB_PRACTICE.state.item.reason]")
  assert controls_now==['adapt','adapt','fixed'],controls_now
  for entry in p.locator('.qcard input:not([type=hidden]):not([type=radio]):not([type=checkbox])').all():entry.fill('1')
  p.get_by_role('button',name='Check',exact=True).click()
  p.get_by_role('button',name='Next question',exact=False).click()
  next_adaptive=p.evaluate("[QB_PRACTICE.state.mode,QB_PRACTICE.state.itemMode,QB_PRACTICE.state.item.reason,QB_PRACTICE.learner.state.attempts.length]")
  assert next_adaptive[:2]==['adapt','adapt'] and next_adaptive[2] in ['new','progress'] and next_adaptive[3]==1,next_adaptive
  p.get_by_role('combobox',name='Course',exact=True).select_option('ai-hl');expect(dice).to_be_enabled(); dice.click();assert data(p)['course']=='ai-hl' and data(p)['scope']==[]
  assert not errs,errs
  print(name,'implicit empty selection + search, real Check + Adaptive Next, explicit scope and reroll; genuine exact band/type/course, no progress, scope retained, native Next shares the mixed bag',flush=True)
  ctx.close()
 ctx=br.new_context();p=ctx.new_page()
 p.route('**/practice-lucky-embed-fixture',lambda r:r.fulfill(body=f'<iframe title="Embedded Practice" src="{ROOT}practice.html?course=aa-sl&scope=1.1&embed=explainer"></iframe>',content_type='text/html'))
 p.goto(ROOT+'practice-lucky-embed-fixture');f=p.frame_locator('iframe');expect(f.locator('.qcard')).to_be_visible();expect(f.get_by_role('button',name='Are you feeling lucky?',exact=True)).to_have_count(0)
 assert f.locator('body').evaluate('()=>QB_PRACTICE.state.item.unit')=='1.1'
 print('Same-origin Explainer embed still opens its scoped question without registering dice.',flush=True)
 br.close()
