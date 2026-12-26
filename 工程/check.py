from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
def log(*a):print(*a,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=[] if 'normal' in sys.argv else ['--enable-unsafe-swiftshader'])
 phone='phone' in sys.argv
 viewport={'width':390,'height':844} if phone else {'width':1440,'height':900}
 page=b.new_page(viewport=viewport,device_scale_factor=1,has_touch=phone)
 page.on('console',lambda m:log(m.type,m.text[:500]) if m.type in ('error','warning') else None)
 errors=[]
 def report(e):
  log('pageerror',str(e),e.stack[:500] if e.stack else '')
  errors.append(str(e))
 page.on('pageerror',report)
 page.context.set_offline(True)
 file=root.parent/'开化中学.html' if 'standalone' in sys.argv else root/'开化中学·四季.html'
 page.goto(file.as_uri(),wait_until='load',timeout=90000)
 page.wait_for_selector('#load',state='hidden',timeout=60000)
 log('Offline load',page.title(),'views',page.locator('#places button').count())
 def sync():
  page.evaluate('''()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))''')
 def shot(name):
  page.wait_for_timeout(420)
  sync()
  page.screenshot(path=str(root/('考据/过程截图' if name.startswith('test') else '预览')/(name+'.png')),timeout=60000)
  log('capture',name,page.evaluate('()=>window.__pos?.()'))
 def go(i):
  if page.locator('body.immersive').count():page.keyboard.press('Escape')
  page.locator('#menu').click(timeout=30000)
  page.locator('#places button').nth(i).click(timeout=30000)
  page.wait_for_timeout(1450)
 for arg in sys.argv[1:]:
  if arg in ('normal','standalone','phone'):continue
  elif arg.isdigit():go(int(arg))
  elif arg.startswith('s='):page.locator('footer button').nth(int(arg[2:])).click()
  elif arg.startswith('#'):page.locator(arg).click()
  elif arg=='small':page.set_viewport_size({'width':960,'height':600})
  elif arg=='mobile':page.set_viewport_size({'width':390,'height':844})
  elif arg=='climb':
   page.evaluate("""()=>new Promise(resolve=>{
    let prev=performance.now(),distance=0
    function run(t){
     if(distance===0)document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',bubbles:true}))
     else distance+=4.7*Math.min(.12,(t-prev)/1000)
     prev=t
     if(distance<15.4){distance=Math.max(.001,distance);requestAnimationFrame(run)}
     else{document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',bubbles:true}));resolve()}
    }
    requestAnimationFrame(run)
   })""")
  elif arg=='touchcheck':
   page.locator('#fly').click()
   start=page.evaluate('window.__pos()')
   box=page.locator('#alt [data-key=KeyE]').bounding_box()
   if phone:
    touch=page.context.new_cdp_session(page)
    touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+20,'y':box['y']+15}]})
   else:
    page.mouse.move(box['x']+20,box['y']+15)
    page.mouse.down()
   page.wait_for_function('a=>window.__pos()[1]>a+2.8',arg=start[1],timeout=15000)
   if phone:touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:page.mouse.up()
   page.wait_for_timeout(900)
   assert page.locator('body.immersive').count()
   assert page.locator('nav').evaluate('el=>getComputedStyle(el).opacity')=='0'
   (page.touchscreen.tap if phone else page.mouse.click)(155,330)
   assert not page.locator('body.immersive').count()
   page.keyboard.press('Escape')
   log('Touch buttons recovered')
  elif arg=='flight':
   page.locator('#fly').click()
   start=page.evaluate('window.__pos()')
   page.keyboard.down('e')
   page.wait_for_function('start=>window.__pos()[1]>start[1]+1.5',arg=start,timeout=12000)
   page.keyboard.up('e')
   assert page.locator('body.immersive').count()
   shot('testFreeFly9')
   peak=page.evaluate('window.__pos()')
   page.keyboard.down('q')
   page.wait_for_function('p=>window.__pos()[1]<p[1]-.8',arg=peak,timeout=12000)
   page.keyboard.up('q')
   page.keyboard.press('Escape')
   assert not page.locator('body.immersive').count() and page.locator('#fly.on').count()
   page.keyboard.press('Escape')
   assert not page.locator('#fly.on').count()
  elif arg=='walkcheck':
   page.locator('#walk').click()
   start=page.evaluate('window.__pos()')
   page.keyboard.down('w')
   page.wait_for_function('p=>Math.hypot(window.__pos()[0]-p[0],window.__pos()[2]-p[2])>3',arg=start,timeout=12000)
   page.keyboard.up('w')
   page.wait_for_timeout(820)
   assert page.locator('body.immersive').count()
   assert page.locator('h1').is_visible()
   assert page.evaluate("""()=>[...document.querySelectorAll('nav,footer,#spot,#tags,#pad,#alt,#credit,.tools,#places,header small,.seal')].every(el=>{
    const style=getComputedStyle(el)
    return style.display==='none'||style.opacity==='0'||!el.getClientRects().length
   })""")
   log('Walking',start,'to',page.evaluate('window.__pos()'))
   page.keyboard.press('Escape')
   assert not page.locator('body.immersive').count() and page.locator('#walk.on').count()
   page.keyboard.press('Escape')
   assert not page.locator('#walk.on').count()
  elif arg=='move':
   page.keyboard.down('w');page.wait_for_timeout(900);page.keyboard.up('w')
   page.mouse.move(730,443);page.mouse.down();page.mouse.move(865,455,steps=3);page.mouse.up()
  else:shot(arg)
 b.close()
 if errors:raise RuntimeError('\n'.join(errors))
