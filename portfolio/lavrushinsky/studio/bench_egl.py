"""Frame timings in the reference rasterizer, NOT WebGL or hardware FPS."""
from render import *
import time,statistics
gl.glBindFramebuffer(36160,0)
print(gl.glGetString(0x1f01),W,H,flush=True)
for label,x,y,a in [('living',1.44,7.835,.642),('hall',7.55,11.78,pi)]:
 samples=[]
 for j in range(10):
  t=time.perf_counter()
  yaw=a+j*.006
  view([x,y,1.55],[cos(yaw),sin(yaw),0],[0,0,1],[sin(yaw),-cos(yaw),0],[.918,.918*W/H],0)
  gl.glFinish()
  if j>=2:samples.append(time.perf_counter()-t)
 print(label,'ms median',round(1000*statistics.median(samples),1),'fps',round(1/statistics.mean(samples),2),flush=True)
