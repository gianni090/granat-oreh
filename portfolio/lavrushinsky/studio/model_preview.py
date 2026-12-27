"""Orthographic still for devices without WebGL 2, in the same frame as the live model."""
import os
os.environ.update(WH="2048 3584",OAK="1")
from render import *
gl.glBindFramebuffer(36160,0)
view([4.83,10.45,22],[1,0,0],[0,-1,0],[0,0,-1],[2/16,2/28],0,mode=1)
pixels=np.empty((H,W,4),'u1')
gl.glReadPixels(0,0,W,H,6408,5121,P(pixels.ctypes.data))
err()
Image.fromarray(pixels[::-1,:,:3]).save('../assets/plan111.webp',quality=94,method=5)
