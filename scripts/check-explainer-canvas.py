#!/usr/bin/env python3
"""Real Chromium canvas-fit gate. Serve the repo, then pass its base URL."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('base', help='HTTP URL serving the repository root')
parser.add_argument('--browser', default='/usr/bin/chromium')
parser.add_argument('--screens', type=Path)
parser.add_argument('--lessons', help='Comma-separated lesson IDs; default: all loaded catalogue entries')
parser.add_argument('--profile', action='append', help='Limit to one or more named viewport profiles')
parser.add_argument('--baseline', action='store_true', help='Record failures without returning non-zero')
args = parser.parse_args()
if args.screens:
    args.screens.mkdir(parents=True, exist_ok=True)
metrics = """() => {
  const b=document.querySelector('#exp-board'), s=document.querySelector('#exp-stage');
  const box=e=>e.getBoundingClientRect();
  const shown=e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
  const inner=box(b), cap=document.querySelector('#exp-caption'), st=box(s);
  const violations=[];
  const measure=(e,within,name)=>{
    const a=box(e), d=[within.left-a.left,a.right-within.right,within.top-a.top,a.bottom-within.bottom];
    if(Math.max(...d)>1.5) violations.push([name,...d.map(x=>Math.round(x))]);
  };
  measure(s,inner,'stage');
  if(shown(cap)) {
    measure(cap,inner,'caption');
    if(st.bottom-box(cap).top>1.5) violations.push(['caption overlap',Math.round(st.bottom-box(cap).top)]);
  }
  for(const e of s.querySelectorAll('h3,.exp-notes,.exp-line,.katex-html,.exp-ink,.exp-motion-art,.exp-actions,.exp-actions button,.exp-hint,.exp-replay,.exp-replay-guide,.exp-replay-try,.exp-key-steps,.hh-body,.exp-replay-lcd,.exp-lcd-row,.exp-lcd-input,.exp-replay-graph')) {
    if(!shown(e)) continue;
    measure(e,inner,e.className?.baseVal ?? e.className ?? e.tagName);
    if(e.matches('.katex-html')) measure(e,box(e.closest('.exp-math')),'math row');
    if(e.matches('.exp-replay-graph')) measure(e,box(e.closest('.exp-replay-screen')),'Graphs LCD');
    if(e.matches('.exp-lcd-row,.exp-lcd-input')) measure(e,box(e.closest('.exp-replay-lcd')),'LCD row');
  }
  for(const e of [b,s,...s.querySelectorAll('.exp-math,.exp-replay,.exp-replay-lcd,.exp-replay-guide')]) {
    const styles=getComputedStyle(e);
    if(['auto','scroll'].includes(styles.overflowX) && e.scrollWidth>e.clientWidth+1)
      violations.push([e.className||e.id,'horizontal scroller',e.clientWidth,e.scrollWidth]);
    if(['auto','scroll'].includes(styles.overflowY) && e.scrollHeight>e.clientHeight+1)
      violations.push([e.className||e.id,'vertical scroller',e.clientHeight,e.scrollHeight]);
  }
  for(const bar of s.querySelectorAll('.frac-line.exp-ink-rule[data-ink="on"]')){
    const frac=bar.getBoundingClientRect(),style=getComputedStyle(bar);
    if(bar.querySelector('svg')||style.clipPath!=='none'||style.borderBottomStyle!=='solid'||style.visibility!=='visible')
      violations.push(['fraction rule','completed fraction is not a continuous KaTeX rule']);
    const cells=[...bar.closest('.vlist').children].filter(e=>e.firstElementChild?.classList.contains('pstrut')&&!e.contains(bar));
    for(const cell of cells){
      const range=document.createRange();range.selectNodeContents(cell);
      if(range.getBoundingClientRect().width-frac.width>2)violations.push(['fraction rule','rule is shorter than its contents']);
    }
  }
  const controls=document.querySelector('.exp-controls'), player=document.querySelector('#exp-player');
  measure(controls,box(player),'transport');
  for(const item of controls.children) if(shown(item)) measure(item,box(player),item.id);
  if(box(player).height>innerHeight+1.5) violations.push(['player taller than viewport',Math.round(box(player).height),innerHeight]);
  if(document.documentElement.scrollWidth>innerWidth+1) violations.push(['page horizontal overflow',document.documentElement.scrollWidth,innerWidth]);
  return {violations, board:[Math.round(inner.width),Math.round(inner.height)], stage:[Math.round(st.width),Math.round(st.height)], fit:s.style.zoom};
}"""
def seek(page,t):
    page.locator('#exp-seek').evaluate("(el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))}",t)
def settled(page):
    page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
def capture(page,name):
    if args.screens:
        page.locator('#exp-player').screenshot(path=args.screens / (name+'.png'))
failures=[]
checks=0
profiles = [
    ('desktop',1440,900,'light'),('short-laptop',1280,640,'dark'),
    ('phone',390,844,'light'),('small-phone',320,640,'dark'),
    ('landscape',844,390,'light'),('short-landscape',640,320,'dark'),
    ('sidebar',1024,760,'light'),
]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-overlay-scrollbar','--disable-features=OverlayScrollbar'])
    for name,w,h,theme in profiles:
        if args.profile and name not in args.profile: continue
        page=browser.new_page(viewport={'width':w,'height':h},color_scheme=theme,has_touch='phone' in name)
        js_errors=[]
        page.on('pageerror',lambda error: js_errors.append(str(error)))
        page.goto(args.base.rstrip('/')+'/explainers/',wait_until='load')
        lessons=page.evaluate("QB_EXPLAINERS.catalogue.filter(row=>QB_EXPLAINERS.lessons[row.id]).map(row=>[row.id,Object.keys(row.codes)[0]])")
        if args.lessons:
            requested=set(args.lessons.split(','))
            lessons=[(ident,course) for ident,course in lessons if ident in requested]
            assert {ident for ident,_ in lessons}==requested,'Unknown requested lesson IDs'
        assert lessons,'No explainer lessons found'
        for lesson,course in lessons:
            page.goto(f'{args.base.rstrip("/")}/explainers/?lesson={lesson}'+(f'&course={course}' if course else ''),wait_until='load')
            page.wait_for_function('document.fonts.status==="loaded"')
            if name=='sidebar':
                page.add_style_tag(content='.exp-layout {grid-template-columns:270px minmax(0,1fr)}')
            beats=page.evaluate(f'QB_EXPLAINERS.lessons.{lesson}.beats.map((b,i,a)=>({{at:b.at,voice:b.voiceEnd,stop:a[i+1]?.at||QB_EXPLAINERS.lessons.{lesson}.duration,challenge:!!b.challenge,calculator:!!b.calculator}}))')
            mode_list=['normal','native'] if name!='sidebar' else ['normal']
            if name in ('phone','short-landscape'): mode_list+=['fallback']
            for mode in mode_list:
                fs=mode!='normal'
                if mode=='fallback':
                    page.locator('#exp-player').evaluate("""e=>Object.defineProperty(e,'requestFullscreen',{configurable:true,value:()=>Promise.reject(new Error('Use fallback test'))})""")
                if fs:
                    page.locator('#exp-full').click()
                    page.wait_for_function("document.fullscreenElement?.id==='exp-player'||document.querySelector('#exp-player').classList.contains('watch-fullscreen-fallback')")
                    state=page.evaluate("()=>document.fullscreenElement?.id==='exp-player'?'native':document.querySelector('#exp-player').classList.contains('watch-fullscreen-fallback')?'fallback':'normal'")
                    if state!=mode:
                        raise AssertionError((name,mode,state))
                page.locator('#exp-cc').click()
                canvas_height=None
                for i,beat in enumerate(beats):
                    times=sorted({beat['at'], max(beat['at'],beat['voice']-0.1),max(beat['at'],beat['stop']-0.1)})
                    for t in times:
                        seek(page,t);settled(page)
                        variants=['default']
                        if beat['challenge'] and t==times[-1]: variants+=['hint']
                        if beat['calculator'] and t==times[-1]:
                            variants+=['full-handset'] if page.locator('.exp-replay-frames').count() else ['evaluation']
                        for variant in variants:
                            if variant=='hint': page.get_by_role('button',name='Hint',exact=True).click()
                            if variant=='evaluation': page.get_by_role('button',name='Evaluate',exact=True).click()
                            if variant=='full-handset': page.get_by_role('button',name='Full calculator',exact=True).click()
                            settled(page)
                            result=page.evaluate(metrics)
                            checks+=1
                            if canvas_height is None: canvas_height=result['board'][1]
                            elif result['board'][1]!=canvas_height: result['violations'].append(['frame height changed',canvas_height,result['board'][1]])
                            if result['violations']:
                                failures.append((name,mode,lesson,i+1,t,variant,result))
                                if len(failures)<21: print('FAIL',failures[-1])
                            if args.screens and t==times[-1] and (beat['calculator'] or (lesson=='N01' and beat['challenge'])):
                                capture(page,f'{name}-{mode}-{lesson}-{i+1}-{variant}')
                            if variant=='full-handset': page.get_by_role('button',name='Screen-only',exact=True).click()
                            if variant=='hint': page.get_by_role('button',name='Hint',exact=True).click()
                page.locator('#exp-cc').click()
                # Keyboard Play/Pause and seek without needing to scroll a scene.
                seek(page,0)
                page.locator('#exp-player').focus()
                page.keyboard.press('Space')
                assert page.locator('#exp-play').get_attribute('aria-label')=='Pause'
                page.keyboard.press('Space')
                assert page.locator('#exp-play').get_attribute('aria-label')=='Play'
                page.keyboard.press('ArrowRight')
                assert float(page.locator('#exp-seek').input_value())>=5
                settled(page)
                result=page.evaluate(metrics); checks+=1
                if result['violations']: failures.append((name,mode,lesson,'CC off after key seek',result))
                if fs:
                    page.locator('#exp-full').click()
                    page.wait_for_function("!document.fullscreenElement&&!document.body.classList.contains('watch-fullscreen-open')")
                print(f'{name} {lesson} {mode} canvas {result["board"]}, stage {result["stage"]}')
        page.close()
        assert not js_errors,js_errors
    browser.close()
print(f'{checks} measured states; {len(failures)} with clipping or overflow')
if failures:
    from collections import Counter
    print(dict(Counter(str(v[1]) for failure in failures for v in failure[-1]['violations'] if len(v)>1 and isinstance(v[1],str))))
for failure in failures[:100]: print(json.dumps(failure))
if failures and not args.baseline:
    raise SystemExit(1)
