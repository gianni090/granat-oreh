"""Indicative horizontal clearances in the current concept. Not site measurements."""
from pathlib import Path
import os
exec(Path('geometry.py').read_text().split("exec(open('bedrooms.py')")[0])
source=Path('bedrooms.py').read_text()
names=['bed(1.744,','console(1.744,','bed(BX,','console(BX,']
for n,key in enumerate(names):
 line=next(l for l in source.splitlines() if l.startswith(key))
 source=source.replace(line,f'bb{n}=len(pieces);'+line+f';ee{n}=len(pieces)')
source=source.replace('cx=2.692','chairBegin=len(pieces);cx=2.692')
base=len(pieces)
def pts(i,j):
 return np.concatenate([a[:,:3] for a,*_ in pieces[i:j]])
for width in ('1.20','1.40'):
 del pieces[base:]
 os.environ['LV_BOY_WIDTH']=width
 exec(source)
 chair=pts(chairBegin,None)
 b=pts(bb2,ee2)
 girlBed=pts(bb0,ee0)
 assert abs((b[:,0].max()+b[:,0].min())*.5-BX)<.04
 print('Width',width)
 print('Conservative envelope gaps, mm', np.round(1000*np.array([
   girlBed[:,1].min()-pts(bb1,ee1)[:,1].max(),2.873-.220-girlBed[:,0].max(),
   pts(bb3,ee3)[:,1].min()-b[:,1].max(),b[:,0].min(),
   chair[:,0].min()-b[:,0].max(),chair[:,0].min()-.15-b[:,0].max()
 ])))
 print('chair y',chair[:,1].min(),chair[:,1].max(),'bed y',b[:,1].min(),b[:,1].max())
