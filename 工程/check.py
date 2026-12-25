from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
def log(*a):print(*a,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=[] if 'normal' in sys.argv else ['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 page.on('console',lambda m:log(m.type,m.text[:500]) if m.type in ('error','warning') else None)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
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
  page.locator('#menu').click(timeout=30000)
  page.locator('#places button').nth(i).click(timeout=30000)
  page.wait_for_timeout(1450)
 for arg in sys.argv[1:]:
  if arg in ('normal','standalone'):continue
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
  elif arg=='move':
   page.keyboard.down('w');page.wait_for_timeout(900);page.keyboard.up('w')
   page.mouse.move(730,443);page.mouse.down();page.mouse.move(865,455,steps=3);page.mouse.up()
  else:shot(arg)
 b.close()
 if errors:raise RuntimeError('\n'.join(errors))
