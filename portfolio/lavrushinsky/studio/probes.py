"""Render 16 local HDR substitutes from the built scene using the GL ES renderer.
Run after a mesh build, then repackage the web page with build.py --offline.
Environment capture pass disables the room sampler so it cannot feed back.
"""
import os
os.environ['WH']='384 384'
os.environ['CAPTURE']='1'
from render import *
centers=[(3.43,5.95,1.43),(3.48,2.1,1.48),(8.64,2.4,1.47),(9.42,5.79,1.41),
(9.49,8.35,1.47),(8.67,10.48,1.37),(7.562,12.42,1.47),(7.075,15.34,1.47),
(2.14,10.75,1.55),(5.14,11.67,1.5),(1.96,15.33,1.46),(5.12,14.01,1.48),
(2.32,19.58,1.49),(6.36,18.42,1.53),(6.21,20.78,1.44),(5.,9.67,1.38)]
v,u=np.mgrid[0:512,0:1024]
phi=((u+.5)/1024-.5)*2*pi;el=(.5-(v+.5)/512)*pi
vec=np.stack([np.cos(phi)*np.cos(el),np.sin(phi)*np.cos(el),np.sin(el)],axis=-1)
atlas=np.empty((2048,4096,3),'u1')
gl.glBindFramebuffer(36160,0)
for dusk in (0,1):
 for i,c in enumerate(centers):
  out=atlas[(i//4)*512:(i//4+1)*512,(i%4)*1024:(i%4+1)*1024]
  for j in range(6):
   axis=j//2;sign=1-2*(j%2)
   fwd=np.eye(3)[axis]*sign;right=np.eye(3)[(axis+1)%3];up=np.cross(fwd,right)
   view(c,right,up,fwd,[1,1],dusk)
   buf=np.empty((H,W,4),'u1');gl.glReadPixels(0,0,W,H,6408,5121,P(buf.ctypes.data));err()
   mask=(np.argmax(np.abs(vec),axis=2)==axis)&(vec[:,:,axis]*sign>0.)
   points=vec[mask];depth=points@fwd
   xx=((points@right/depth+1.)*W*.5).astype(int).clip(0,W-1);yy=((points@up/depth+1.)*H*.5).astype(int).clip(0,H-1)
   out[mask]=buf[yy,xx,:3]
  print(i,c,flush=True)
 im=Image.fromarray(atlas)
 if dusk:im=im.resize((2048,1024),Image.Resampling.LANCZOS)
 im.save('../assets/'+('night11' if dusk else 'rooms11')+'.jpg',quality=91,subsampling=0)
