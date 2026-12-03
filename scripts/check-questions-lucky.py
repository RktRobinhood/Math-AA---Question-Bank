"""Verify the shared banner dice from actual Questions results and archive details."""
import argparse
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base', help='HTTP URL serving the repository root')
parser.add_argument('--browser', default='/usr/bin/chromium')
parser.add_argument('--screens', type=Path)
args = parser.parse_args()
root = args.base.rstrip('/') + '/'
if args.screens:
    args.screens.mkdir(parents=True, exist_ok=True)

def current_id(page):
    return page.evaluate('AASL_Q.id')

def last_scope(page):
    return page.evaluate("JSON.parse(sessionStorage.getItem('qb-list'))")

def activate(page, touch):
    btn = page.get_by_role('button', name='Are you feeling lucky?', exact=True)
    (btn.tap if touch else btn.click)()
    page.wait_for_url('**/questions/**')
    page.wait_for_load_state('load')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.browser, args=['--no-sandbox', '--disable-dev-shm-usage'])
    for name, width, height, touch in [('desktop', 1280, 800, False), ('phone', 390, 844, True)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=touch,
                                      color_scheme='dark' if touch else 'light')
        context.add_init_script("""Object.defineProperty(window.crypto, 'getRandomValues', {
          value(array) { array[0] = window.__draws?.length ? window.__draws.shift() : 0; return array; }
        });""")
        page = context.new_page()
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        requests = []
        page.on('request', lambda request: requests.append(request.url))
        personal = 'ai-hl' if touch else 'aa-sl'
        url = root + ('question-bank/?course=ai-hl&and=4.8&q=binomial&paper=P2' if touch else '?course=aa-sl&and=3.2&q=triang&paper=P2')
        page.goto(url, wait_until='load')
        dice = page.get_by_role('button', name='Are you feeling lucky?', exact=True)
        expect(dice).to_have_count(1)
        assert dice.evaluate("(e)=>!!e.closest('header.top') && !e.closest('.rbar')")
        expect(dice).to_be_enabled()
        expect(dice).to_have_accessible_description('Jump to something that matches the filters on this page.')
        tip = page.locator('#qb-lucky-tip')
        if not touch:
            dice.hover()
            expect(tip).to_be_visible()
            if args.screens: page.screenshot(path=args.screens / 'questions-dice.png')
            page.keyboard.press('Escape')
            expect(tip).to_be_hidden()
            page.locator('header.top nav a').last.focus()
            page.keyboard.press('Tab')
            expect(dice).to_be_focused()
            expect(tip).to_be_visible()
            page.keyboard.press('Escape')
            expect(tip).to_be_hidden()
        else:
            assert dice.bounding_box()['width'] >= 44 and dice.bounding_box()['height'] >= 44
        assert page.evaluate('window.__draws=[4294967295,5]; QBLucky.randomIndex(3)===2 && !__draws.length')
        rows = page.locator('main [data-id]').evaluate_all('(rows)=>rows.map(e=>e.dataset.id)')
        assert len(rows) >= 3, rows
        page.evaluate('window.__draws=[1]')
        activate(page, touch)
        first = current_id(page)
        assert first == rows[1], (first, rows)
        filtered = last_scope(page)
        assert filtered['ids'] == rows and filtered['course'] == personal
        expect(page.get_by_role('link', name=f'Back to {len(rows)} results')).to_have_attribute('href', filtered['url'])
        assert page.locator('#q-crumb a[rel=prev]').get_attribute('href').endswith(rows[0] + '/')
        assert page.locator('#q-crumb a[rel=next]').get_attribute('href').endswith(rows[2] + '/')
        assert not any('question-lucky-index.json' in x for x in requests)
        page.evaluate('window.__draws=[1]')
        activate(page, touch)
        page.wait_for_function(f'window.AASL_Q?.id!=={first!r}')
        assert current_id(page) == rows[2] and last_scope(page) == filtered
        page.get_by_role('link', name=f'Back to {len(rows)} results').click()
        page.wait_for_load_state('load')
        assert parse_qs(urlparse(page.url).query) == parse_qs(urlparse(url).query)
        expect(dice).to_be_enabled()

        # Unfiltered picks use the complete course pool, including unseen cards.
        page.goto(root + '?course=' + personal, wait_until='load')
        pool = page.evaluate('QB_ROWS().map(q=>q.id)')
        window_cards = page.locator('main [data-id]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.id)')
        assert len(pool) > len(window_cards) + 10
        page.evaluate('window.__draws=[100]')
        activate(page, touch)
        full = last_scope(page)
        assert set(full['ids']) == set(pool) and current_id(page) == full['ids'][100]
        assert current_id(page) not in window_cards
        assert parse_qs(urlparse(full['url']).query)['course'] == [personal]

        # A direct detail without prior context lazily loads the correct corpus.
        request_size = len(requests)
        direct = root + 'questions/' + full['ids'][0] + '/?course=' + personal
        page.evaluate("sessionStorage.removeItem('qb-list')")
        page.goto(direct, wait_until='load')
        initial_id = current_id(page)
        assert not any('question-lucky-index.json' in x for x in requests[request_size:])
        page.evaluate("""() => {
          sessionStorage.setItem('qb-list', JSON.stringify({url: location.origin+'/?course=aa-hl&and=3.1',
            course:'aa-hl', ids:[AASL_Q.id,'bogus-stale'], label:'stale scope'}));
        }""")
        page.reload(wait_until='load')
        activate(page, touch)
        page.wait_for_function(f'window.AASL_Q?.id!=={initial_id!r}')
        assert current_id(page) == full['ids'][1]
        assert sum('question-lucky-index.json' in x for x in requests[request_size:]) == 1
        assert last_scope(page)['ids'] == full['ids'] and last_scope(page)['course'] == personal

        # A current-course search with only this question must not reload itself.
        page.evaluate("""() => {
          const base = document.querySelector('.top .brand').href;
          const course = QB_COURSE.get();
          sessionStorage.setItem('qb-list',JSON.stringify({url:base+'?course='+course,course,ids:[AASL_Q.id]}));
        }""")
        page.reload(wait_until='load')
        expect(dice).to_be_disabled()

        # A live search input update immediately changes eligibility; a tap on
        # the disabled dice can explain why without navigating on phones.
        page.goto(root + '?course=' + personal, wait_until='load')
        if touch:
            page.locator('main .filters-btn').tap()
        page.get_by_role('searchbox', name='Search questions', exact=True).fill('zz_no_archived_question_314159')
        if touch:
            page.get_by_role('button', name='Show 0 questions').tap()
        expect(dice).to_be_disabled()
        expect(page.get_by_text('No questions match these filters.')).to_be_visible()
        before = page.url
        dice.dispatch_event('click')
        expect(tip).to_contain_text('Nothing else to jump to with these filters.')
        assert page.url == before

        for route in ['statistics/', 'syllabus/']:
            page.goto(root + route, wait_until='load')
            expect(page.locator('#qb-lucky')).to_have_count(0)
        assert not errors, errors
        print(f'{name}: same filtered course/paper/search, full result model, filtered Back/Prev/Next, stale-scope fallback, one/none and unrelated routes')
        context.close()

    for width in [320, 640, 860, 861, 1024, 1141, 1280, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 820}, has_touch=width <= 860)
        page.goto(root + '?course=aa-hl', wait_until='load')
        assert page.locator('header.top').evaluate("""e => {
          const end = e.getBoundingClientRect().right;
          return [...e.children].filter(x=>x.getClientRects().length)
            .every(x=>x.getBoundingClientRect().right<=end+1);
        }"""), width
        page.close()
    print('Banner fits all 8 responsive widths (320–1440 px).')
    browser.close()
