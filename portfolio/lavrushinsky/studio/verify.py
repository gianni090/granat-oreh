"""Check packed geometry, Web 10 architectural invariants and runtime assets."""
from pathlib import Path
import numpy as np, gzip,json
from PIL import Image
info=json.load(open('scene.json'))
def mesh(version):
 blob=gzip.decompress(Path('../assets/mesh%d.bin'%version).read_bytes())
 # Packed vertex count for base revision aa5e656. No recompilation of v10 needed.
 count=796651 if version==10 else info['nv']
 rows=np.frombuffer(blob,'u1',count*12).reshape(12,count).T.copy()
 return rows
a,b=mesh(10),mesh(12)
assert np.array_equal(b,np.fromfile('v.bin','u1').reshape(-1,12))
idx=np.fromfile('i.bin','<u4')
assert len(idx)==info['ni'] and idx.max()<len(b) and idx.size%3==0
assert sum(r[2] for r in info['ranges'])==len(idx)
def positions(v):
 return v[:,:6].copy().view('<u2')/2400-3
def fixed(v,ids):
 # Ignore randomized seed but include normals, material and movement group.
 r=v[np.isin(v[:,9],ids),:11].copy()
 return np.sort(r.view('V11').ravel())
for label,ids in [('walls, slab, floors',[4,18,35,41]),('glazing',[20])]:
 assert np.array_equal(fixed(a,ids),fixed(b,ids)),label
 print('Unchanged vertices:',label,len(fixed(a,ids)))
for gid in range(1,15):
 assert np.array_equal(fixed(a[a[:,10]==gid],range(61)),fixed(b[b[:,10]==gid],range(61)))
assert set(range(15,19)).issubset(set(b[:,10]))
print('Doors preserved. Four secretary groups found.')
assert np.isfinite(positions(b)).all()
for k in ['rooms','night','contact']:
 with Image.open('../assets/'+k+'12.jpg') as im:
  print(k,im.size)
  im.verify()
assert len(gzip.decompress(Path('../assets/light12.bin').read_bytes()))==4*144*256*40
