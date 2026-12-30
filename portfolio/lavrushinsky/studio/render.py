from egl import *
from PIL import Image
from math import *
prefix='still/' if 'final' in os.environ else ''
ma,sk,sh=[program(prefix+n+'.vert',prefix+n+'.frag') for n in ('main','sky','shadow')]
info=json.load(open('walk/info.json'))
def err():
 e=gl.glGetError()
 if e:raise Exception(hex(e))
def gen(kind):
 id=U();getattr(gl,'glGen'+kind)(1,byref(id));return id.value
def buf(kind,path):
 b=gen('Buffers');gl.glBindBuffer(kind,b);a=open(path,'rb').read();gl.glBufferData(kind,len(a),S(a),0x88e4)
def mesh():
 vao=gen('VertexArrays');gl.glBindVertexArray(vao);buf(34962,'v.bin');buf(34963,'i.bin')
 for i,typ,ofs in [(0,5123,0),(1,5121,6),(2,5121,9)]:gl.glEnableVertexAttribArray(i);gl.glVertexAttribPointer(i,3,typ,0,12,P(ofs))
 return vao
vao=mesh()
def uni(p,k):return gl.glGetUniformLocation(p,S(k.encode()))
def floats(p,k,a,l=3):
 a=np.array(a,'f');getattr(gl,'glUniform'+str(l)+'fv')(uni(p,k),a.size//l,P(a.ctypes.data))
def f(p,k,v):gl.glUniform1f(uni(p,k),F(v))
def tex(unit,k,src,w=0,h=0,z=0,wrap=33071,mips=True):
 t=gen('Textures');target=32879 if z else 3553;gl.glActiveTexture(33984+unit);gl.glBindTexture(target,t)
 for which,v in [(10241,9987 if mips else 9729),(10240,9729),(10242,wrap),(10243,33071 if k=='sky' else wrap)]:gl.glTexParameteri(target,which,v)
 if z:gl.glTexParameteri(target,32882,33071);gl.glTexImage3D(target,0,32856 if k=="lamps" else 33321,w,h,z,0,6408 if k=="lamps" else 6403,5121,S(open(src,'rb').read()))
 elif k=='shade':
  gl.glTexImage2D(target,0,33190,w,h,0,6402,5125,None);gl.glTexParameteri(target,34892,34894);gl.glTexParameteri(target,34893,515)
 elif k=='mirror':gl.glTexImage2D(target,0,32856,w,h,0,6408,5121,None)
 elif k=='noiseMap':gl.glTexImage2D(target,0,33321,256,256,0,6403,5121,S(np.random.default_rng(42).integers(0,256,(256,256),dtype='u1').tobytes()))
 else:
  im=Image.open(src).convert('RGB');gl.glTexImage2D(target,0,6407,*im.size,0,6407,5121,S(im.tobytes()))
 if mips:gl.glGenerateMipmap(target)
 for p in (ma,sk):gl.glUseProgram(p);gl.glUniform1i(uni(p,k),unit)
 err();return t
gl.glPixelStorei(3317,1)
tex(11,'ornament','walk/relief.jpg');tex(12,'stone','walk/stone.jpg');tex(10,'toile','walk/toile.jpg');tex(8,'veneer','walk/wood.jpg');tex(9,'fabric','walk/cloth.jpg');tex(2,'sky','walk/moscow.jpg');tex(7,'botany','walk/botany.jpg');tex(0,'art','walk/art.jpg');tex(1,'noiseMap',None,wrap=10497);
tex(3,'density','vox.bin',288,512,80);tex(4,'lamps','field.bin',144,256,80,mips=False)
capture='CAPTURE' in os.environ
tex(13,'roomMaps','walk/stone.jpg' if capture else '../assets/rooms15.jpg')
tex(15,'nightMaps','walk/stone.jpg' if capture else '../assets/night15.jpg')
tex(14,'contactMap','../assets/contact15.jpg')
gl.glUseProgram(ma);f(ma,'localSpec',0 if capture else 1)
shadow=tex(5,'shade',None,4096,2048,mips=False);mirror=tex(6,'mirror',None,W,H,mips=False)
def fb(t,depth=False):
 b=gen('Framebuffers');gl.glBindFramebuffer(36160,b)
 gl.glFramebufferTexture2D(36160,36096 if depth else 36064,3553,t,0)
 if depth:gl.glDrawBuffers(1,byref(U(0)));gl.glReadBuffer(0)
 else:
  r=gen('Renderbuffers');gl.glBindRenderbuffer(36161,r);gl.glRenderbufferStorage(36161,33190,W,H);gl.glFramebufferRenderbuffer(36160,36096,36161,r)
 assert gl.glCheckFramebufferStatus(36160)==36053
 return b
sf=fb(shadow,True);mf=fb(mirror)
outfb=0
if os.getenv("AA")=="4":
 def target(samples):
  b=gen("Framebuffers");gl.glBindFramebuffer(36160,b)
  for kind,idx in ((32856,36064),(33190,36096)):
   r=gen("Renderbuffers");gl.glBindRenderbuffer(36161,r)
   gl.glRenderbufferStorageMultisample(36161,samples,kind,W,H)
   gl.glFramebufferRenderbuffer(36160,idx,36161,r)
  assert gl.glCheckFramebufferStatus(36160)==36053
  return b
 outfb=target(4);resolve=target(0)

gl.glEnable(2929);gl.glDepthFunc(515)
def capture_groups(cam,fwd):
 groups=[]
 axis=np.argmax(np.abs(fwd))
 for chunk in info['ranges']:
  a,s,l,x,y,z,X,Y,Z,g=chunk
  center=np.array([(x+X)/2,(y+Y)/2,(z+Z)/2])-cam
  ext=np.array([X-x,Y-y,Z-z])*.5
  far=center@fwd+ext[axis]
  if far<=0 or any(abs(center[t])-ext[t]>far for t in range(3) if t!=axis):continue
  if z>=-.03 and Z<=3.37:
   hidden=False
   for i,plane,low,high in info['walls']:
    j=1-i
    d=plane-cam[i]
    if abs(center[i])<=ext[i] or d*center[i]<=0 or abs(center[i])-ext[i]<=abs(d):continue
    values=[cam[j]+d*(center[j]+e*ext[j])/(center[i]+f*ext[i]) for e in (-1,1) for f in (-1,1)]
    if min(values)>low and max(values)<high:hidden=True;break
   if hidden:continue
  groups.append((center@fwd-ext[axis],chunk))
 return [q for _,q in sorted(groups)]
def draw(alpha=0,groups=None):
 for a,s,l,*_ in info['ranges'] if groups is None else groups:
  if a==alpha:gl.glDrawElements(4,l,5125,P(s*4))
gl.glBindFramebuffer(36160,sf);gl.glViewport(0,0,4096,2048);gl.glClear(256);gl.glUseProgram(sh);floats(sh,'hinges',info['hinges'],4);draw();err()
def view(cam,right,up,fwd,lens,dusk,mirrorplane=[0]*4,clip=[0]*4,mode=0,rise=0):
 gl.glViewport(0,0,W,H);gl.glClearColor(F(.95),F(.925),F(.87),F(1));gl.glClear(16640)
 for p in (sk,ma):
  gl.glUseProgram(p);floats(p,'eye',cam);floats(p,'rightV',right);floats(p,'upV',up);floats(p,'fwd',fwd);floats(p,'lens',lens,2);f(p,'dusk',dusk);f(p,'rise',rise)
  if p==sk and not mode:gl.glDrawArrays(4,0,3)
 floats(ma,'palette',info['pal']);floats(ma,'viewport',[W,H],2);floats(ma,'clipper',clip,4);floats(ma,'mirrorPlane',mirrorplane,4);f(ma,'mapMode',mode);f(ma,'hallOak',float(os.environ.get('OAK','1')))
 shift=np.zeros((16,2),'f')
 if 'tv' in os.environ:shift[11:13,0]=[-1.194,1.194]
 shift[15,0]=float(os.environ.get('DESK','0'))
 if 'wash' in os.environ:shift[13:15,0]=[1,1]
 if mode or 'open' in os.environ:
  for i,t in enumerate(info['doors']):shift[i+1]=t[2:]
 shift[1:9,:]=[float(os.environ.get('doors',int(mode or 'open' in os.environ))),0]
 floats(ma,'hinges',info['hinges'],4);f(ma,'moving',float(os.environ.get('MOVING',0)))
 floats(ma,'shift',shift,2)
 groups=capture_groups(cam,fwd) if capture else None
 draw(0,groups);gl.glEnable(3042);gl.glBlendFunc(770,771);gl.glDepthMask(0);draw(1,groups);gl.glDepthMask(1);gl.glDisable(3042);err()
def shot(name,x,y,tx,ty,tilt=-.1,dusk=0,z=1.56,mode=0,plane=None,zoom=1):
 if 'doors' in os.environ:
  gl.glBindFramebuffer(36160,sf);gl.glViewport(0,0,4096,2048);gl.glClear(256);gl.glUseProgram(sh)
  shift=np.zeros((16,2),'f');shift[1:9,0]=float(os.environ['doors']);floats(sh,'shift',shift,2);draw();err()
 a=atan2(tx-x,y-ty)
 q=max(0.,min(1.,(abs(tilt)-.235)/.51))
 b=tilt if mode else tilt*q*q*(3-2*q)
 rise=tan(b-tilt)*zoom*W/H
 params=np.array([[x,y,z],[cos(a),sin(a),0],[-sin(a)*sin(b),cos(a)*sin(b),cos(b)],[sin(a)*cos(b),-cos(a)*cos(b),sin(b)]])
 lens=[zoom,W/H*zoom] if not mode else [.126,.077]
 if plane:
  gl.glBindFramebuffer(36160,mf);gl.glActiveTexture(33990);gl.glBindTexture(3553,0)
  rr=params.copy();n=np.array(plane[:3]);rr-=2*((rr@n)+np.array([plane[3],0,0,0]))[:,None]*n
  view(*rr,lens,dusk,rise=rise,clip=plane[:3]+[plane[3]-.028]);gl.glBindTexture(3553,mirror)
 gl.glBindFramebuffer(36160,outfb)
 view(*params,lens,dusk,mode=mode,rise=rise,mirrorplane=plane or [0]*4)
 if outfb:
  gl.glBindFramebuffer(36009,resolve)
  gl.glBlitFramebuffer(0,0,W,H,0,0,W,H,16384,9728);err()
  gl.glBindFramebuffer(36160,resolve)
 buf=np.empty((H,W,4),'u1');gl.glReadPixels(0,0,W,H,6408,5121,P(buf.ctypes.data));err()
 im=Image.fromarray(buf[::-1,:,:3])
 if 'final' in os.environ:
  im.resize((W//2,H//2),Image.Resampling.LANCZOS).save('portfolio/lavrushinsky/pictures/'+name+'.webp',quality=94,method=4)
 else:im.save('qa/'+name+'.jpg',quality=95)
if __name__=='__main__':
 shot('living',6.82,7.36,3.8,4.4);shot('kitchen',6.3,2.4,11.3,2.4);shot('hall',8.2,9.73,9.06,11.5,-.19,plane=[0,-1,0,11.55])
 shot('master',.68,18.55,2.3,21.5,-.17);shot('teen',3.24,9.84,1.66,12.77,-.16);shot('bal',-.93,1.74,-.35,-1.34,-.23)
 shot('clothes',9.52,8.94,9.52,7.2,-.12);shot('wc',8.49,5.87,10.43,5.86,-.11,plane=[-1,0,0,10.62])
 shot('tv',3.41,5.64,3.36,8.22,.01)
