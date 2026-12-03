#!/usr/bin/env python3
"""Exercise real calculator catalogue and Watch/Try pages through the dice button.

Run against a localhost file server, optionally beneath a project Pages base path.
Use --stub to test this adapter alone before the shared shell is integrated.
"""
import argparse
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base')
parser.add_argument('--browser', default='/usr/bin/chromium')
parser.add_argument('--stub', action='store_true')
args = parser.parse_args()
base = args.base.rstrip('/') + '/'
source = base + 'calculator-skills/'
stub = """
(() => {
  Math.random=()=>0;
  let registered=0;
  const contract=window.QBLucky={
    randomIndex:()=>0,
    register({pick}){
      if(++registered!==1)throw Error('Registered twice');
      const el=document.createElement('button'); el.id='test-lucky'; el.textContent='Roll'; el.disabled=true;
      el.style.cssText='position:fixed;inset:auto 2px 2px auto;z-index:9999';
      el.addEventListener('click',pick); document.body.append(el);
      return state=>{el.disabled=!state};
    }
  };
  window.addEventListener('DOMContentLoaded',()=>{
    if(!document.body.matches('[data-nav=calculator-skills]')||location.pathname.endsWith('/skills.html'))return;
    if(window.QBLucky!==contract)return;
    const script=document.createElement('script');
    script.src=new URL(document.body.dataset.base+'calculator-skills/guide-lucky.js?v=1',location.href);
    document.head.append(script);
  });
})();
"""

def path(url):
    return urlparse(url).path

def params(url):
    return parse_qs(urlparse(url).query)

def title(page):
    return page.locator('main h1').first

def cards(page):
    return page.locator('#results .catalog-entry h2 a')

def check_origin(qs, scope, query, view):
    assert qs.get('skills-scope') == [scope] and qs.get('skills-q') == [query]
    assert qs.get('skills-view') == [view]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.browser, args=['--no-sandbox'])
    for label,w,h in [('desktop',1280,800),('phone',390,844)]:
        page = browser.new_page(viewport={'width':w,'height':h},has_touch=label=='phone')
        if args.stub: page.add_init_script(stub)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(source+'skills.html?course=aa-sl&scope=2.3&q=graph&view=list',wait_until='load')
        roll=page.locator('#test-lucky' if args.stub else '.top #qb-lucky')
        assert roll.is_enabled()
        listed=cards(page).evaluate_all('nodes=>nodes.map(x=>x.href)')
        assert len(listed)>=2
        check_origin(params(listed[0]),'2.3','graph','list')
        roll.click()
        page.wait_for_url(lambda u:u in listed)
        title(page).wait_for()
        roll.wait_for()
        active=path(page.url)
        assert any(path(x)==active for x in listed)
        page.get_by_role('button',name='Try',exact=True).first.click()
        roll.click()
        page.wait_for_url(lambda u:path(u)!=active)
        check_origin(params(page.url),'2.3','graph','list')
        assert path(page.url) in {path(x) for x in listed if path(x)!=active}
        page.locator('main a[href*="skills.html"]').first.click()
        page.wait_for_url(lambda u:path(u).endswith('/skills.html'))
        q=params(page.url)
        assert (q.get('scope'),q.get('q'),q.get('view'))==(['2.3'],['graph'],['list'])
        assert cards(page).count()==len(listed)

        if label=='phone':page.locator('#skills-filter-toggle').click()
        page.locator('#search').fill('zz no match 999')
        assert roll.is_disabled() and cards(page).count()==0
        page.locator('#search').fill('graph')
        if label=='phone':page.locator('#filters-done').click()
        assert roll.is_enabled()

        # Scoped variant in a direct catalogue result.
        page.goto(source+'skills.html?course=ai-sl&scope=4.8&q=coefficient',wait_until='load')
        expect_path=path(source+'counting-ai/index.html')
        assert cards(page).count()==1 and path(cards(page).first.get_attribute('href'))==expect_path
        roll.click()
        page.wait_for_url(lambda u:path(u)==expect_path)
        assert params(page.url)['course']==['ai-sl']
        roll.wait_for()
        assert roll.is_enabled()

        # Preserve a native scoped route preset, not guessed defaults from the Watch source.
        page.goto(source+'skills.html?course=ai-sl&scope=4.11&q=pooled',wait_until='load')
        test_path=path(source+'t-tests/index.html')
        assert cards(page).count()==1
        assert path(cards(page).first.get_attribute('href'))==test_path
        assert params(cards(page).first.get_attribute('href'))['mode']==['try']
        roll.click()
        page.wait_for_url(lambda u:path(u)==test_path)
        assert params(page.url)['mode']==['try']
        roll.wait_for()
        assert roll.is_enabled()

        # Course changes keep search but do not reinterpret a different course's syllabus number.
        page.locator('.course-pick').select_option('aa-sl')
        assert roll.is_disabled()
        page.locator('main a[href*="skills.html"]').first.click()
        page.wait_for_url(lambda u:path(u).endswith('/skills.html'))
        q=params(page.url)
        assert q.get('course')==['aa-sl'] and q.get('q')==['pooled'] and 'scope' not in q

        # A direct published Try session with no origin uses the current course.
        page.goto(source+'trace-table/?course=ai-hl&mode=try',wait_until='load')
        old=path(page.url)
        roll.wait_for()
        roll.click()
        page.wait_for_url(lambda u:path(u)!=old)
        assert params(page.url)['course']==['ai-hl']

        # Unlisted routes must not claim to have an eligible catalogue adapter.
        for url in ('scratchpad/index.html','recurring-loan-payments/index.html'):
            page.goto(source+url,wait_until='load')
            page.wait_for_timeout(300)
            assert not roll.is_visible(),url
        assert not errors,errors
        print(f'{label}: exact course/scope/search, native Try → different Watch, scoped alternate route, catalogue return and unsupported exclusions passed')
        page.close()
    browser.close()
