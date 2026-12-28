"""Measure fixed TV and desk axes in a built Web 12 mesh, in metres. Run from studio/."""
import numpy as np
from pathlib import Path
import gzip,json
nv=json.loads(Path('scene.json').read_text())['nv']
v=np.frombuffer(gzip.decompress(Path('../assets/mesh12.bin').read_bytes()),dtype=np.uint8,count=nv*12).reshape(12,nv).T.copy()
p=v[:,:6].copy().view('<u2')/2400-3
def block(material,x,y,z):
 r=p[(v[:,9]==material)&np.all((p>=np.array([x,y,z])[:,0])&(p<=np.array([x,y,z])[:,1]),axis=1)]
 assert len(r),material
 return r
def midpoint(a,k):return (a[:,k].min()+a[:,k].max())*.5
def panel(r,normal,front,span,width,height):
 assert np.ptp(r[:,normal])<.009
 f=r[np.abs(r[:,normal]-front)<.00025]
 assert len(f)>=4
 assert abs(np.ptp(r[:,span])-width)<.001 and abs(np.ptp(r[:,2])-height)<.001
 assert np.ptp(f[:,span])>width-.006 and np.ptp(f[:,2])>height-.006
 for side in [np.min,np.max]:
  for end in [np.min,np.max]:
   assert np.min(np.hypot(f[:,span]-side(f[:,span]),f[:,2]-end(f[:,2])))<.006
 return midpoint(r,span)
for zone,head,console,tv,ax in [
 ('06',block(61,(.8,2.7),(12.54,12.76),(1.15,1.52)),block(52,(.55,2.90),(8.9,8.969),(.52,.84)),panel(block(28,(.9,2.6),(8.74,8.78),(1.,2.)),1,8.76083,0,1.330,.748),1.744),
 ('09',block(62,(.6,2.2),(13,13.2),(1.15,1.52)),block(52,(.55,2.3),(16.841,16.889),(.465,.79)),panel(block(28,(.5,2.5),(17.015,17.050),(1.,2.)),1,17.02917,0,1.236,.69525),1.383)]:
 axes=np.array([midpoint(head,0),midpoint(console,0),tv])
 print(zone, 'headboard, console, TV / mm',np.round(axes*1000,2))
 assert np.max(abs(axes-ax))<.001
for y1,y2,w,h,Y in [(13.55,13.89,.298,.511,13.721),(13.9,14.75,.817,.347,14.32)]:
 monitor=block(65,(3.43,3.46),(y1,y2),(.84,1.4))
 centre=panel(monitor,0,3.44167,1,w,h)
 assert abs(centre-Y)<.001
 print('monitor Y, Z / mm',round(1000*centre),round(1000*midpoint(monitor,2)))
