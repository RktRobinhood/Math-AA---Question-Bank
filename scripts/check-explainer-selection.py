"""Exercise scope and search retention, labelled Cards/List links, and lesson navigation."""
import argparse
import re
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
def rail(p,w):
 n=p.locator('#exp-syllabus-panel')
 if w<=860 and not n.is_visible():p.get_by_role('button',name='Filters',exact=True).click()
 return n
def done(p,w):
 if w<=860 and p.locator('#exp-syllabus-panel').is_visible():
  p.get_by_role('button',name='Done').click()
def expand(section):
 if not section.evaluate('(e)=>e.open'): section.locator(':scope > summary').click()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-overlay-scrollbar','--disable-features=OverlayScrollbar'])
 for w,h in [(1924,900),(1280,720),(900,700),(768,1024),(390,844),(320,568)]:
  for theme in ['light','dark']:
   p=br.new_page(viewport={'width':w,'height':h},has_touch=w<=860,color_scheme=theme)
   p.set_default_timeout(6000)
   e=[];p.on('pageerror',lambda x:e.append(str(x)))
   p.add_init_script(f"localStorage.setItem('qb-theme','{theme}')")
   p.goto(ROOT+'?course=aa-sl&subtopic=2.7')
   results=p.locator('#exp-collection-results')
   toggle=p.get_by_role('link',name='List',exact=True)
   hit=toggle.bounding_box()
   assert p.evaluate("([x,y])=>document.elementFromPoint(x,y).closest('a')?.dataset.view==='list'",[hit['x']+hit['width']/2,hit['y']+hit['height']/2])
   (p.touchscreen.tap(hit['x']+hit['width']/2,hit['y']+hit['height']/2) if w<=860 else p.mouse.click(hit['x']+hit['width']/2,hit['y']+hit['height']/2))
   expect(results.locator('tbody tr')).to_have_count(2)
   expect(toggle).to_have_attribute('aria-current','true')
   assert 'view=list' in p.url
   link=toggle.get_attribute('href')
   p.goto(link);expect(results.locator('tbody tr')).to_have_count(2)
   p.get_by_role('link',name='Cards',exact=True).click();expect(results.locator('.card')).to_have_count(2)
   r=rail(p,w)
   funcs=r.get_by_role('checkbox',name='Select all Functions explainers')
   funcs.check()
   assert 'scope=2' in p.url
   expect(p.locator('#exp-collection-title')).to_have_text('Functions')
   expect(results.locator('.card')).to_have_count(9)
   assert p.locator('#exp-collection-results .thumb').count()==9
   assert not r.locator('details details').count()
   funcs_topic=funcs.locator('xpath=ancestor::details')
   expand(funcs_topic)
   one=funcs_topic.get_by_role('checkbox',name='Select 2.11 Transformations of graphs')
   expect(one).to_be_checked()
   one.uncheck()
   assert funcs.evaluate('(e)=>e.indeterminate')
   assert results.locator('a[href*="lesson=F10"]').count()==0
   one.check()
   assert 'scope=2' in p.url
   geo=r.get_by_role('checkbox',name='Select all Geometry and Trigonometry explainers')
   geo.check()
   count=results.locator('.card').count()
   assert count>9
   expect(geo).to_be_checked()
   done(p,w)
   assert p.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
   if OUT and (w,theme) in [(1924,'light'),(390,'dark')]:p.screenshot(path=OUT/f'{w}-{theme}-selected.png')
   sort=p.get_by_role('button',name='Sort lessons',exact=True)
   sort.press('ArrowDown')
   p.get_by_role('menuitemradio',name='Title Z–A',exact=True).click()
   titles=results.locator('.card .code span:first-child').all_text_contents()
   assert 'sort=title-desc' in p.url and len(titles)==count
   assert titles==p.evaluate("(a)=>a.toSorted((x,y)=>y.localeCompare(x,'en',{numeric:true}))",titles)
   sort.click()
   p.get_by_role('menuitemradio',name='Shortest first',exact=True).click()
   p.get_by_role('link',name='List',exact=True).click()
   expect(results.locator('tbody tr')).to_have_count(count)
   times=results.locator('tbody tr td.num').all_text_contents()
   assert times==sorted(times,key=lambda s:60*int(s.split(':')[0])+int(s.split(':')[1]))
   results.locator('tbody tr a').first.click()
   expect(p.locator('#exp-lesson-position')).to_have_text('1 of '+str(count))
   expect(p.locator('#exp-lesson-previous')).to_have_attribute('aria-disabled','true')
   p.get_by_role('link',name='Next lesson').click()
   expect(p.locator('#exp-lesson-position')).to_have_text('2 of '+str(count))
   p.get_by_role('link',name='Previous lesson').click()
   expect(p.locator('#exp-lesson-position')).to_have_text('1 of '+str(count))
   p.get_by_role('link',name='Back to results').click()
   expect(results.locator('tbody tr')).to_have_count(count)
   expect(results.locator('tbody tr a').first).to_be_focused()
   assert 'sort=short' in p.url
   expect(p.get_by_role('link',name='List',exact=True)).to_have_attribute('aria-current','true')
   r=rail(p,w)
   r.get_by_role('searchbox').fill('quadratic')
   p.wait_for_url('**q=quadratic**')
   done(p,w)
   n=results.locator('tbody tr').count()
   assert 1 <= n < count
   results.locator('tbody tr a').first.click()
   expect(p.locator('#exp-lesson-position')).to_have_text('1 of '+str(n))
   p.get_by_role('link',name='Back to results').click()
   assert 'q=quadratic' in p.url and 'scope=2%2C3' in p.url
   expect(results.locator('tbody tr')).to_have_count(n)
   r=rail(p,w)
   expect(r.get_by_role('searchbox')).to_have_value('quadratic')
   r.get_by_role('searchbox').fill('not found 3849')
   expect(p.locator('#exp-collection-empty')).to_have_text('No explainers match these filters.')
   r.get_by_role('button',name='Clear filters').click()
   assert 'q=' not in p.url and 'scope=' not in p.url
   done(p,w)
   assert results.locator('tbody tr').count()>count
   p.goto(ROOT+'?course=aa-sl&lesson=N01')
   expect(p.locator('#exp-title')).to_contain_text('Scientific notation')
   expect(p.locator('#exp-lesson-sequence')).to_be_hidden()
   p.goto(ROOT+'?course=ai-sl&scope=3.2&view=list')
   expect(results.locator('tbody tr a')).to_have_count(1)
   expect(results.locator('tbody tr a')).to_have_attribute('href',re.compile('lesson=G02'))
   for course in ('aa-sl','aa-hl'):
    p.goto(ROOT+f'?course={course}&scope=3.2&view=list')
    expect(results.locator('tbody tr a')).to_have_count(1)
    expect(results.locator('tbody tr a')).to_have_attribute('href',re.compile('lesson=G02'))
    p.goto(ROOT+f'?course={course}&scope=3.5&view=list')
    expect(results.locator('tbody tr a')).to_have_count(2)
    for lesson in ('G03','G06'):
     expect(results.locator(f'tbody tr a[href*="lesson={lesson}"]')).to_have_count(1)
   assert not e,e
   p.close()
  print(w,'pointer/touch, labelled views, topic/subtopic, mixed/union, sort-order navigation, query retention and course isolation passed',flush=True)
 br.close()
