from render import *
from pathlib import Path
import time,subprocess
clips=[
((2.535,7.925,3.825,4.522,-.052,1.322,.844),(1.39,7.892,3.98,4.526,-.023,1.392,.96)),
((5.667,4.24,3.427,2.1,-.267,1.702,1.12),(5.25,4.22,3.564,2.119,-.147,1.361,1.18)),
((6.01,3.646,10.279,2.31,-.004,1.352,1.035),(5.92,2.442,10.805,2.439,-.023,1.482,.923)),
((7.541,11.774,7.49,15.25,-.097,1.512,1.032),(7.582,12.67,7.30,16.28,-.078,1.474,1.032))]
N=96
start=time.time()
Path('film').mkdir(exist_ok=True)
for j,(a,b) in enumerate(clips):
 for i in range(N):
  t=i/(N-1)
  t=.32*t+.68*(3-2*t)*t*t
  x,y,tx,ty,tilt,z,zoom=np.array(a)*(1-t)+np.array(b)*t
  shot('../film/%04d'%(j*N+i),x,y,tx,ty,tilt,z=z,zoom=zoom)
 print(j,round(time.time()-start,1),flush=True)
