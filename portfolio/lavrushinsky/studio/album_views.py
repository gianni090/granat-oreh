"""Use the walk's own tested camera positions without the HUD. Run after smoke.cjs."""
import json,sys,os
from pathlib import Path
from render import *
positions={t[0]:t[1:] for l in Path('poses.log').read_text().splitlines() if l.startswith('pose ') for t in [json.loads(l[5:])]}
mirrors={1:[0,-1,0,11.55],2:[0,-1,0,11.55],12:[-1,0,0,10.614],13:[-1,0,0,10.614],16:[0,-1,0,12.685],21:[0,-1,0,12.637],22:[0,-1,0,12.637],28:[0,1,0,-13.16],29:[0,1,0,-13.16],33:[-1,0,0,7.867],34:[0,-1,0,21.741]}
for i in list(map(int,sys.argv[1:])) or list(positions):
 x,y,a,b,zoom,wash,desk,dark=positions[i]
 os.environ['DESK']=str(int(desk))
 os.environ.pop('wash',None)
 if wash:os.environ['wash']='1'
 shot('LV%02d'%i,x,y,x+sin(a),y-cos(a),b,z=1.55,plane=mirrors.get(i),zoom=zoom,dusk=dark)
 print(i,flush=True)
