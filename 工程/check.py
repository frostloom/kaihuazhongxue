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
 errors=[]
 def console(m):
  if m.type in ('error','warning'):log(m.type,m.text[:500])
  if 'Shader Error' in m.text:errors.append(m.text)
 page.on('console',console)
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
  elif arg=='cinema':
   from journey import FRAMES,LAP,FPS,chapters
   marks=chapters()
   page.locator('#film').click()
   page.wait_for_function("()=>document.querySelector('#movie').currentTime>.15",timeout=20000)
   meta=page.locator('#movie').evaluate('v=>[v.duration,v.videoWidth,v.videoHeight]')
   log('Playing',meta)
   assert abs(meta[0]-(len(marks)*(FRAMES-LAP)+LAP)/FPS)<.05 and meta[1:]==[1920,1080]
   page.locator('#movie').evaluate('v=>v.pause()')
   assert page.locator('#chapter option').count()==len(marks)
   plaza=next(i for i,c in enumerate(marks) if c['name']=='广场南缘')
   page.locator('#chapter').select_option(str(plaza))
   page.wait_for_function("start=>document.querySelector('#movie').currentTime>=start",arg=marks[plaza]['start'])
   page.locator('#here').click()
   sync()
   assert page.locator('#spot strong').inner_text()=='广场南缘'
   assert page.locator('#movie').evaluate('v=>v.paused')
   x,z,y=page.evaluate('window.__pos()')
   assert -54<x<-45 and -36<y<-33 and 1.45<z<2.8,(x,z,y)
   page.locator('#film').click()
   page.keyboard.press('Escape')
   page.wait_for_selector('#cinema',state='hidden')
   log('Film to campus',page.evaluate('window.__pos()'))
  elif arg=='versions':
   page.locator('#film').click()
   movie=page.locator('#movie')
   buttons=page.locator('#versions button')
   def version(name,paused):
    page.wait_for_function("""paused=>{
     let v=document.querySelector('#movie')
     return !v.seeking&&v.readyState>=2&&v.paused===paused&&!document.querySelector('#chapter').disabled
    }""",arg=paused,timeout=15000)
    assert page.locator('#versions [aria-pressed=true]').inner_text()==name
    src,t,d=movie.evaluate('v=>[decodeURI(v.currentSrc),v.currentTime,v.duration]')
    assert src.endswith('清水湾的风'+('·UE5' if name=='UE5' else '')+'.mp4')
    assert abs(d-48.8)<.05
    log(name,'paused',paused,t)
    return t
   version('Blender',False)
   movie.evaluate('v=>{v.pause();v.currentTime=9.7}')
   buttons.nth(1).click()
   assert abs(version('UE5',True)-9.7)<.04
   assert page.locator('#chapter').input_value()=='2'
   assert page.locator('#strip').evaluate('el=>el.scrollWidth<=el.clientWidth')
   page.wait_for_timeout(1000) # Let the native seek indicator fade before capturing.
   shot('testUE5SwitchPhone' if phone else 'testUE5Switch')
   movie.evaluate('v=>v.play()')
   buttons.first.click()
   assert 9.69<=version('Blender',False)<11.9
   movie.evaluate('v=>{v.pause();v.currentTime=9.7}')
   buttons.nth(1).click()
   version('UE5',True)
   movie.evaluate('v=>v.src=URL.createObjectURL(new Blob(["invalid"],{type:"video/mp4"}))')
   page.locator('#missing').wait_for(state='visible')
   assert 'UE5.mp4' in page.locator('#missing').inner_text()
   buttons.first.click()
   assert abs(version('Blender',True)-9.7)<.04
   buttons.nth(1).click()
   version('UE5',True)
   page.locator('#here').click()
   sync()
   assert page.locator('#spot strong').inner_text()=='雨后大道'
   assert movie.evaluate('v=>v.paused')
   log('UE5 to campus',page.evaluate('window.__pos()'))
  elif arg=='chapters':
   from journey import chapters
   for i,cut in enumerate(chapters()):
    page.locator('#film').click()
    page.wait_for_function("()=>!document.querySelector('#chapter').disabled")
    movie=page.locator('#movie')
    movie.evaluate('v=>v.pause()')
    page.locator('#chapter').select_option(str(i))
    page.wait_for_function("()=>{let v=document.querySelector('#movie');return !v.seeking&&v.readyState>=2}")
    frame=int(movie.evaluate('v=>v.currentTime')*cut['fps'])-cut['first']
    assert 0<=frame<len(cut['track']),(i,frame)
    page.locator('#here').click()
    sync()
    x,z,y=page.evaluate('window.__pos()')
    assert max(abs(a-b) for a,b in zip((x,y,z),cut['track'][frame][0]))<.015,(i,frame,x,y,z)
    assert page.locator('#places button.on b').text_content()==str(cut['place']+1).zfill(2)
    if cut['name']=='银杏大道':shot('testFilmAvenue')
    log('Chapter',i+1,cut['name'],x,y,z)
  elif arg=='coverage':
   labels=page.locator('#places button').all_text_contents()
   assert len(labels)==49 and len(set(labels))==49
   for i in range(len(labels)):
    go(i)
    sync()
    assert page.locator('#places button.on b').text_content()==str(i+1).zfill(2)
    assert page.locator('#spot strong').inner_text() in labels[i]
    log('View',i+1,page.locator('#spot strong').inner_text(),page.evaluate('window.__pos()'))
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
