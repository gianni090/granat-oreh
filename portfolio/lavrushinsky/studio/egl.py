import os,ctypes as ct,numpy as np,sys,json
os.environ['EGL_PLATFORM']='surfaceless'
from ctypes import c_int as I,c_uint as U,c_void_p as P,c_float as F,c_char_p as S,byref
egl=ct.CDLL('libEGL.so.1')
gl=ct.CDLL('libGLESv2.so.2')
def ef(n,ret,*args):f=getattr(egl,'egl'+n);f.restype=ret;f.argtypes=args;return f
d=ef('GetDisplay',P,P)(None)
assert ef('Initialize',I,P,P,P)(d,None,None)
a=(I*15)(0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038)
cfg=P();cnt=I()
assert ef('ChooseConfig',I,P,P,P,I,P)(d,a,byref(cfg),1,byref(cnt)) and cnt.value
W,H=map(int,os.getenv('WH','900 560').split())
surf=ef('CreatePbufferSurface',P,P,P,P)(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038))
ctx=ef('CreateContext',P,P,P,P,P)(d,cfg,None,(I*3)(0x3098,3,0x3038))
assert ef('MakeCurrent',I,P,P,P,P)(d,surf,surf,ctx)
gl.glGetString.restype=S
print(gl.glGetString(0x1f02))
def compile(name,t):
 s=gl.glCreateShader(t);src=S(open(name,'rb').read());gl.glShaderSource(s,1,byref(src),None);gl.glCompileShader(s)
 ok=I();gl.glGetShaderiv(s,0x8B81,byref(ok))
 if not ok.value:
  log=ct.create_string_buffer(2500);gl.glGetShaderInfoLog(s,len(log),None,log);print(name,log.value);sys.exit(1)
 return s
def program(v,f):
 p=gl.glCreateProgram();gl.glAttachShader(p,compile(v,0x8B31));gl.glAttachShader(p,compile(f,0x8B30));gl.glLinkProgram(p)
 ok=I();gl.glGetProgramiv(p,0x8B82,byref(ok))
 if not ok.value:
  log=ct.create_string_buffer(2500);gl.glGetProgramInfoLog(p,len(log),None,log);print(log.value);sys.exit(1)
 return p
