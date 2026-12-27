import numpy as np,gzip
from scipy.ndimage import gaussian_filter as gf
s=(40,256,144)
def field(n):return np.fromfile(n+'.bin','f').reshape(s)
a=field('sky');b=field('soft');c=field('dim');l=np.fromfile('light.bin','u1').reshape(s)
def fill(v,r):return gf(v*(c>.08),r)/np.maximum(.17,gf((c>.08).astype('f'),r))
g=np.sqrt(.69*fill(a,1.35)+.31*fill(a,4.1))
t=.74*fill(b,1.1)+.26*fill(b,2.4)
h=fill(c,1.5)
print('probes',[(n,*(round(np.percentile(v,i),3) for i in [40,75,90,99,100])) for n,v in [('g',g),('t',t),('h',h)]])
p=np.uint8(np.clip(np.stack([l,g*255,t*920,h*255],3),0,255))
p.tofile('field.bin')
open('walk/lights.gz','wb').write(gzip.compress(p.tobytes(),compresslevel=5,mtime=0))
