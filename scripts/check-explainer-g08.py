#!/usr/bin/env python3
"""Check G08's drawn geometry and its real Question Bank student journey in Chromium."""
import argparse
import json
import math
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base')
parser.add_argument('--browser', default='/usr/bin/chromium')
parser.add_argument('--screens', type=Path)
args = parser.parse_args()
if args.screens:
    args.screens.mkdir(parents=True, exist_ok=True)
base = args.base.rstrip('/') + '/explainers/'
sites = {'A': (0, 0), 'B': (6, 0), 'C': (0, 8)}

def seek(page, t):
    page.locator('#exp-seek').evaluate(
        '(e,t)=>{e.value=t;e.dispatchEvent(new Event("input",{bubbles:true}))}', t)
    page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')

def art(page, attribute):
    return page.locator(f'#exp-stage [{attribute}]')

def shown(page, attribute, name):
    return page.locator(f'#exp-stage [{attribute}="{name}"]')

def screenshot(page, name):
    if args.screens:
        page.locator('#exp-player').screenshot(path=args.screens / (name + '.png'))

def edges(page, sources, expected):
    targets = art(page, 'data-voronoi-edge')
    assert set(targets.evaluate_all(
        'x=>x.map(e=>e.getAttribute("data-voronoi-edge"))')) == set(expected)
    for pair in expected:
        segments = json.loads(shown(page, 'data-voronoi-edge', pair).get_attribute('data-endpoints'))
        assert {tuple(p) for p in segments} == set(expected[pair]), (pair, segments)
        for q in range(11):
            p = [a + (b-a)*q/10 for a,b in zip(*segments)]
            distances = {name: math.dist(p, point) for name, point in sources.items()}
            assert math.isclose(distances[pair[0]], distances[pair[1]], abs_tol=1e-8)
            assert all(distances[pair[0]] <= d + 1e-8 for d in distances.values())

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.browser, args=['--no-sandbox'])
    for name,w,h,course in [('desktop',1280,800,'ai-sl'),('phone',320,640,'ai-hl'),('short',640,320,'ai-sl')]:
        errors = []
        page = browser.new_page(viewport={'width':w,'height':h},
                                has_touch=name!='desktop', color_scheme='dark' if name=='short' else 'light')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(base+f'?course={course}&scope=3.6',wait_until='load')
        page.locator('#exp-collection-results a[data-lesson=G08]').click()
        page.wait_for_function('document.fonts.status==="loaded"')
        assert parse_qs(urlparse(page.url).query).get('lesson') == ['G08']
        if name=='short':
            page.locator('#exp-full').click()
            page.wait_for_function("document.fullscreenElement?.id==='exp-player'")
        nearest = []
        for t in (9,15,21):
            seek(page,t)
            nearest.append(art(page,'data-moving-house').get_attribute('data-nearest-site'))
        assert nearest == ['A','B','C'], nearest
        edges(page,sites,{'AB':[(3,-2),(3,4)],'AC':[(-6,4),(3,4)],'BC':[(3,4),(11,10)]})
        seek(page,65)
        assert art(page,'data-boundary-candidate').count()==3
        assert art(page,'data-corner-candidate').count()==4
        seek(page,124)
        edges(page,{'A':(1,2),'B':(5,10)},{'AB':[(-5,10),(11,2)]})
        assert art(page,'data-squared-distance').evaluate_all(
            'x=>x.map(e=>Number(e.getAttribute("data-squared-distance")))') == [37,13]
        assert shown(page,'data-nearest','B').count()==1
        screenshot(page,name+'-worked')
        seek(page,160)
        assert art(page,'data-voronoi-site').count()==3
        assert art(page,'data-voronoi-vertex').count()==0 and art(page,'data-voronoi-edge').count()==0
        page.get_by_role('button',name='Hint',exact=True).click()
        assert 'midpoint' in page.locator('.exp-hint').inner_text()
        seek(page,239)
        v = tuple(map(float, art(page,'data-voronoi-vertex').get_attribute('data-voronoi-vertex').split(',')))
        assert v==(3,4) and all(math.dist(v,site)==5 for site in sites.values())
        assert art(page,'data-empty-circle').get_attribute('data-empty-circle')=='5'
        assert art(page,'data-closer-site-distance').get_attribute('data-closer-site-distance')=='2'
        edges(page,sites,{'AB':[(3,-2),(3,4)],'AC':[(-6,4),(3,4)],'BC':[(3,4),(11,10)]})
        screenshot(page,name+'-reveal')
        seek(page,276)
        assert page.locator('.exp-replay-lcd').get_by_text('5',exact=True).count()>0
        page.get_by_role('button',name='Full calculator',exact=True).click()
        screenshot(page,name+'-calculator')
        page.get_by_role('button',name='Screen-only',exact=True).click()
        seek(page,293)
        assert art(page,'data-voronoi-vertex').count()==1
        page.emulate_media(reduced_motion='reduce')
        seek(page,0)
        assert art(page,'data-moving-house').get_attribute('data-nearest-site')=='C'
        assert not errors,errors
        print(f'{name} {w}×{h} {course}: browser journey, true Voronoi edges, geometry and calculator passed')
        page.close()
    page = browser.new_page()
    page.goto(base+'?course=aa-sl&library=1',wait_until='load')
    assert page.locator('#exp-collection-results a[data-lesson=G08]').count()==0
    browser.close()
