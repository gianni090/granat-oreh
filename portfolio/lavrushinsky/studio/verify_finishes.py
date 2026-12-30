"""Check actual packed vertex positions and clearance, after build.py --mesh."""
import numpy as np
import runpy,json,gzip
from pathlib import Path
from collections import Counter
import itertools
info=json.loads(Path('scene.json').read_text())
raw=gzip.decompress(Path('../assets/mesh15.bin').read_bytes())
packed=np.frombuffer(raw,'u1',count=12*info['nv']).reshape(12,-1).T.copy()
assert packed.tobytes()==Path('v.bin').read_bytes()
xyz=packed[:,:6].copy().view('<u2')
def noop(*args,**kwargs):pass
settings=dict(np=np,doors=info['doors'],spots=[],obj=noop,bounds=noop,
              elevation=lambda *args:noop,panel_beads=noop)
spec=runpy.run_path('architecture.py',init_globals=settings)
def key(p):
 return tuple(np.rint((np.asarray(p,'f')+3)*2400).astype(int))
indices=Counter(tuple(map(int,p)) for p in xyz[(xyz[:,2]>=round(6.068*2400))|(xyz[:,2]<=round(3.18*2400))])
def check(p):
 q=key(p)
 assert q in indices,('missing vertex',p,q)
count=0;returns=0;runs=0
for zone,poly in spec['upper'].items():
 edges=list(spec['segments'](poly))
 for i,(p,t,n,v,w,L) in enumerate(edges):
  nxt=edges[(i+1)%len(edges)]
  assert np.allclose(nxt[0],p+t*L) and np.array_equal(nxt[3],w)
  for z,d,m in spec['crown'](zone):
   end=tuple(np.round(p+t*L+w*d,6))+(z,)
   start=tuple(np.round(nxt[0]+nxt[3]*d,6))+(z,)
   assert key(end)==key(start)
   check(end);count+=1
  returns+=1
for zone,poly in spec['lower'].items():
 for p,t,n,v,w,L in spec['segments'](poly):
  for a,b in spec['visible_runs'](p,t,n,L):
   assert 0<=a<b<=L
   for z,d,m in spec['foot'](zone):
    for pt in [p+t*a+(v if a==0 else n)*d,p+t*b+(w if b==L else n)*d]:
     check((*np.round(pt,6),z))
   runs+=1
# No skirting at the centre or either shoulder of an interior doorway.
clear=np.frombuffer(raw[-288*512:],'u1').reshape(512,288)
for x,y,dx,dy in info['doors'][:8]:
 for s in np.linspace(-.11,.11,9):
  X,Y=(x,y+s) if dx else (x+s,y)
  assert clear[int((Y+2)*20),int((X+2.5)*20)]>=68,(x,y)
  assert not np.any((np.abs(xyz[:,0].astype(int)-round((X+3)*2400))<.075*2400)&
                    (np.abs(xyz[:,1].astype(int)-round((Y+3)*2400))<.075*2400)&
                    np.isin(packed[:,9],[76,77,79]))
print('Verified',len(spec['upper']),'loops,',returns,'mitres,',count,'paired profile points,',runs,'skirting runs, 8 door openings')
