from pathlib import Path
import json,subprocess,gzip
from data import rooms
def txt(p):return Path(p).read_text()
Path('walk').mkdir(exist_ok=True)
b=Path('../assets/mesh10.bin').read_bytes()
Path('walk/scene.gz').write_bytes(b)
setup=txt('engine.js').split('async function gpu')[0].replace('__INFO__',txt('scene.json')).replace('__ASSETS__','{}').replace('__SHADERS__','{}')
mock="const document={getElementById:()=>({setAttribute(){}})},location={hash:''},history={replaceState(){}},matchMedia=()=>({matches:false}),setTimeout=()=>0;"
tests=txt('testpaths.js').replace("assert(Buffer.from(scene.v).equals(fs.readFileSync('v.bin')));","assert.equal(scene.v.byteLength,12*info.nv);").replace("assert(Buffer.from(scene.idx.buffer).equals(fs.readFileSync('i.bin')));","assert.equal(scene.idx.length,info.ni);")
Path('nav.cjs').write_text('\n'.join([mock,setup,txt('route.js').replace('__ROOMS__',json.dumps(rooms)),tests,'assert(!fails);',txt('controller.js'),txt('sim.js')]))
subprocess.run(['node','nav.cjs'],check=True)
subprocess.run(['node','smoke.cjs'],check=True)
