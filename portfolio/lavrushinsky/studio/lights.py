import numpy as np, gzip,json
from scipy import ndimage as nd
V=np.fromfile('v.bin','u1').reshape(-1,12)
P=V[:,:6].copy().view('<u2')/2400-3
S=[40,256,144]
L=np.zeros(S,'f');Q=np.zeros(S,'f')
for m in [55,32]:
 p=P[V[:,9]==m]
 l=L if m==55 else Q
 for x,y,z in p:
  ix,iy,iz=np.floor((np.array([x,y,z])+[2.5,2,.4])*10).astype(int)
  if min(ix,iy,iz)>=0 and ix<144 and iy<256 and iz<40:l[iz,iy,ix]=1
# linear lighting
for n,g,name,m,a,b in json.load(open('parts.json')):
 if m in (55,32) and max(np.array(b)-a)>.28 and g not in (19,42,52,53,55,56):
  for i in np.linspace(a,b,24):
   x,y,z=np.floor((i+[2.5,2,.4])*10).astype(int)
   if min(x,y,z)>=0 and x<144 and y<256 and z<40:L[z,y,x]=1
for i in [*np.arange(12.1,14.9,.05),*np.arange(15.1,17.1,.05)]:L[4,int((i+2)*10),106 if i>15 else 103]=1
for i in np.arange(8.4,10.7,.05):L[27,96,int((i+2.5)*10)]=1
a=nd.gaussian_filter(Q,2.4)*14+nd.gaussian_filter(Q,6.5)*58+nd.gaussian_filter(L,1.35)*5.5+nd.gaussian_filter(L,3.8)*20
a=np.uint8(np.clip(a*162,0,255))
a.tofile('light.bin')
open('walk/lights.gz','wb').write(gzip.compress(a.tobytes(),mtime=0))
