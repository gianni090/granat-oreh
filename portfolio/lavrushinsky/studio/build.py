"""From this directory run python build.py [--mesh] [--offline]."""
import base64,json,sys,os,lzma,re,subprocess,shutil
from pathlib import Path
from data import rooms
from icons import icons,ic
os.chdir(Path(__file__).resolve().parent)
def txt(path):return Path(path).read_text()
def enc(path):return base64.b64encode(Path(path).read_bytes()).decode()
def dump(t):return json.dumps(t,ensure_ascii=False,separators=(',',':'))
def run(*a):subprocess.run(a,check=True)
root=Path('inputs')
web=Path('..')
A=web/'assets'
W=Path('walk')
W.mkdir(exist_ok=True)
Path('qa').mkdir(exist_ok=True)
assets=dict(art='art',botany='botany',sky='moscow',veneer='wood',fabric='cloth',toile='toile',ornament='relief',stone='stone')
for key,v in assets.items():shutil.copyfile(A/(v+'09.jpg'),W/(v+'.jpg'))
if '--mesh' in sys.argv:
 Path('blender.float').write_bytes(lzma.decompress((root/'blender.float.xz').read_bytes()))
 run('g++','-O3','-fPIC','-shared','voxel.cpp','visibility.cpp','-fopenmp','-o','voxel.so')
 run(sys.executable,'geometry.py')
 run(sys.executable,'lights.py')
 run('g++','-O3','-ffast-math','-fopenmp','field.cpp','-o','field')
 run('./field')
 run(sys.executable,'bake.py')
 shutil.copyfile(W/'scene.gz',A/'mesh12.bin')
 shutil.copyfile(W/'lights.gz',A/'light12.bin')
 shutil.copyfile(W/'info.json','scene.json')
engine=txt('engine.js')
route=txt('route.js').replace('__ROOMS__',dump(rooms))
ctrl=txt('controller.js')
model=txt('model.js')
photos=json.loads(txt(root/'album.json'))
pairs=[5,7,8,6,12,3,1,14,16,20,21,23,27,28,30,33,34,11,32,35,3,19,26,9,10,7]
assert len(photos)==36 and len(pairs)==26
gallery=txt('gallery.js').replace('__FRAMES__',dump(photos)).replace('__PAIRS__',dump(pairs))
glsl={p.name:p.read_text() for p in Path('.').iterdir() if p.suffix in ('.vert','.frag')}
albumPaths=['album%d/%02d.webp'%(4 if room in (6,9) else 3,i+1) for i,(room,_) in enumerate(photos)]
def page(online):
 html=txt('walk.html').replace('__ALBUM__','<button id="album" aria-label="Альбом IV" title="Сравнить с альбомом">__album__<span class="collapse">Альбом IV</span></button>').replace('__BACK__','<button id="fallbackGallery">Смотреть альбом</button>')
 link='compare11/' if online else 'LV119_Review_11.html'
 html=html.replace('__REVIEW__','<a class="review" href="'+link+'">Архив · сравнить Web 10 и 11 ↗</a>' if online else '')
 html=html.replace('<noscript>',txt('gallery.inc')+'<noscript>')
 html=html.replace('</style>',txt('gallery.css')+'\n'+'\n'.join('/* '+p.read_text()+' */' for p in (root/'fonts').glob('*.txt'))+'\n</style>')
 for i in icons:html=html.replace('__'+i+'__',ic(i))
 for key,val in {'MARK':txt(root/'mark.svg'),'CG':enc(root/'fonts/cormorant-garamond.woff'),'MAN':enc(root/'fonts/manrope.woff'),'PLAN':enc(root/'plan12.png'),'COVER':enc(web/'v09/cover.webp')}.items():html=html.replace('__'+key+'__',val)
 e=engine;g=gallery
 paths={k:'assets/'+v+'09.jpg' for k,v in assets.items()}
 paths.update(nightMaps='assets/night12.jpg',contactMap='assets/contact12.jpg',roomMaps='assets/rooms12.jpg',scene='assets/mesh12.bin',lights='assets/light12.bin')
 if online:
  e=e[:e.index('function bytes(')]+"""async function inflate(k){
   const r=await fetch(assets[k]);if(!r.ok)throw Error('Не удалось получить '+assets[k]);
   return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  }
  """+e[e.index('function unpack('):]
  e=e.replace("im.src='data:image/jpeg;base64,'+assets[k]","im.src=assets[k]")
  g=g.replace("'data:image/webp;base64,'+$('view'+page).textContent",dump(albumPaths)+"[page]")
  urls={k:v+'?v=12' for k,v in paths.items()}
 else:
  urls={k:enc(web/v) for k,v in paths.items()}
  html=html.replace('<script>', ''.join('<script type="application/octet-stream" id="view%d">%s</script>'%(i,enc(web/albumPaths[i])) for i in range(36))+'<script>')
 still='assets/plan12.webp' if online else 'data:image/webp;base64,'+enc(web/'assets/plan12.webp')
 js='\n'.join([e,route,model,ctrl.replace('__PLAN_STILL__',still),g,'start()']).replace('__INFO__',txt('scene.json')).replace('__ASSETS__',dump(urls)).replace('__SHADERS__',dump(glsl))
 Path('check.cjs').write_text(js)
 run('node','--check','check.cjs')
 html=html.replace('__CODE__',js)
 assert not re.search(r'__[A-Za-z]+__',html)
 return html
dest=web/'tour.html'
dest.write_text(page(True))
if '--offline' in sys.argv:Path('LV119_3D_12.html').write_text(page(False))
print('Built', dest.resolve())
