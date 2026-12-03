"""Exercise direct explainer links, subtopic collections, and the shared card/list layout."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('base', help='HTTP URL serving the repository root')
parser.add_argument('--browser', default='/usr/bin/chromium')
parser.add_argument('--screens', type=Path)
args=parser.parse_args()
ROOT=args.base.rstrip('/')+'/explainers/'
OUT=args.screens
if OUT:
 OUT.mkdir(parents=True,exist_ok=True)
def open_panel(p,w):
 rail=p.locator('#exp-syllabus-panel')
 if w<=860 and not rail.is_visible():p.get_by_role('button',name='Filters',exact=True).click()
 return rail
def topic_open(p,rail,name):
 topic=rail.locator('details.exp-syllabus-topic').filter(has=p.locator('summary .exp-syllabus-topic-title',has_text=name))
 if not topic.evaluate('(el)=>el.open'):topic.locator(':scope > summary').click()
 return topic
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1920,1080),(900,700),(768,1024),(390,844),(320,568)]:
  for theme in ['light','dark']:
   p=br.new_page(viewport={'width':w,'height':h},has_touch=w<=860,color_scheme=theme)
   errs=[];p.on('pageerror',lambda e: errs.append(str(e)))
   p.add_init_script(f"localStorage.setItem('qb-theme','{theme}')")
   p.goto(ROOT+'?course=aa-sl&lesson=F09',wait_until='load')
   p.get_by_role('button',name='Play',exact=True).click()
   rail=open_panel(p,w)
   if w>860:assert rail.bounding_box()['x']==0
   topic=topic_open(p,rail,'Functions')
   multi=topic.locator('a.exp-syllabus-browse').filter(has=p.get_by_text('2.7',exact=True))
   expect(multi).to_be_visible()
   assert topic.locator('details').count()==0
   multi.press('Enter') if w>860 else multi.click()
   expect(p.locator('#exp-collection-title')).to_have_text('2.7 Solutions of quadratic equations and inequalities, discriminant and nature of roots')
   expect(p.locator('#exp-collection-title')).to_be_focused()
   expect(p.locator('#exp-lesson')).to_be_hidden()
   expect(p.get_by_role('button',name='Play',exact=True,include_hidden=True)).to_have_attribute('aria-label','Play')
   expect(p.locator('#exp-collection-results.grid .card')).to_have_count(2)
   assert p.locator('#exp-collection-results .thumb svg').count()==2
   assert p.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
   if w<=860:expect(rail).to_be_hidden()
   if OUT and w in [1920,390]:p.screenshot(path=OUT/f'{w}-{theme}-cards.png')
   p.get_by_role('link',name='List',exact=True).click()
   expect(p.get_by_role('link',name='List',exact=True)).to_have_attribute('aria-current','true')
   expect(p.locator('table.qtbl tbody tr')).to_have_count(2)
   assert p.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
   if OUT and w in [1920,390]:p.screenshot(path=OUT/f'{w}-{theme}-list.png')
   p.locator('table.qtbl a[href*="lesson=F07"]').click()
   assert 'lesson=F07' in p.url and 'subtopic=2.7' in p.url
   expect(p.locator('#exp-title')).to_be_focused()
   assert p.locator('#exp-player').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1')
   p.go_back()
   expect(p.locator('table.qtbl tbody tr')).to_have_count(2)
   p.go_forward()
   expect(p.locator('#exp-title')).to_be_visible()
   p.get_by_role('link',name='Back to results').click()
   expect(p.locator('table.qtbl tbody tr')).to_have_count(2)
   p.get_by_role('button',name='Sort lessons',exact=True).click()
   p.get_by_role('menuitemradio',name='Shortest first',exact=True).click()
   values=p.locator('table.qtbl tbody td.num').all_text_contents()
   assert values==sorted(values,key=lambda v:60*int(v.split(':')[0])+int(v.split(':')[1]))
   rail=open_panel(p,w)
   rail.get_by_role('searchbox').fill('1.1')
   expect(p.locator('#exp-collection-results .qtbl tbody tr')).to_have_count(1)
   expect(rail.get_by_role('link',name='1.1 Scientific notation',exact=True)).to_be_visible()
   rail.get_by_role('link',name='1.1 Scientific notation',exact=True).click()
   expect(p.locator('#exp-title')).to_have_text('Scientific notation: huge and tiny numbers')
   expect(p.locator('#exp-collection')).to_be_hidden()
   assert 'subtopic=' not in p.url
   p.goto(ROOT+'?course=ai-sl&subtopic=2.5&view=list')
   expect(p.locator('table.qtbl tbody tr')).to_have_count(3)
   p.get_by_role('link',name='Cards',exact=True).click()
   expect(p.locator('#exp-collection-results .card')).to_have_count(3)
   p.goto(ROOT+'?course=ai-hl&subtopic=2.5')
   expect(p.locator('#exp-collection-results .card')).to_have_count(3)
   p.goto(ROOT+'?course=aa-hl&subtopic=2.7')
   expect(p.locator('#exp-collection-results .card')).to_have_count(2)
   p.goto(ROOT+'?course=aa-sl&subtopic=1.1')
   expect(p.locator('#exp-title')).to_have_text('Scientific notation: huge and tiny numbers')
   expect(p.locator('#exp-collection')).to_be_hidden()
   assert not errs,errs
   p.close()
  print(w,'cards/list, frozen diagrams, accessible/focus, real back/forward, direct and course isolation passed',flush=True)
 br.close()
