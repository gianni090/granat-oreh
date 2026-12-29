"""LV 05–10 and 30–31. Dimensions and anchors from Web 10, in metres."""
def welt(m,curve,count,r=.003):
 # Follow the same cut edge as the upholstery, including its compression.
 def point(u,v):
  def path(t):return np.stack(np.broadcast_arrays(*curve(t)),axis=-1)
  def unit(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1.e-10)
  t=unit(path(u+.0001)-path(u-.0001))
  b=unit(np.cross(t,[0,0,1]))
  return tuple(np.moveaxis(path(u)+r*(C(2*pi*v)[...,None]*b+S(2*pi*v)[...,None]*np.cross(t,b)),2,0))
 surface(m,point,count,6,-1)

def lounge():
 for i,(x,w) in enumerate([(2.10,1.02),(3.22,1.21),(4.415,1.16)]):
  def module(u,v,back=False):
   t=2*pi*u;b=(v-.5)*pi
   # Superellipse in plan. Independent height profile avoids a spherical
   # silhouette. Keep narrow reveals even in the middle of the long edges.
   k=.245 if not back else .29
   X=powabs(C(t),k);Y=powabs(S(t),k)
   R=np.abs(C(b))**.27;Z=powabs(S(b),.66)
   width=w*.50
   p=X*width*R
   ripple=(.0031*S(51*p+1.6*Z+i)+.0018*S(92*p-2.4*Z+2*i))*Y**8
   if back:
    return x+p,4.596+.188*R*Y-.028*Z+ripple,.553+.271*Z-.009*(1-X*X)+.003*S(11*p+i)
   sag=.021*np.exp(-4*(X*X+(Y+.19)**2))
   puckers=.0035*S(44*p+i+Y*4)*Y**8+.0023*S(32*Y+i)*X**8
   return x+p,5.025+.527*R*Y+ripple,.284+.183*Z+(puckers-sag)*np.maximum(0,Z)
  for back in (False,True):
   surface(50,lambda u,v:module(u,v,back),96,28)
   welt(50,lambda u:module(u,.762,back),96,.0036)
  welt(50,lambda u:module(u,.236),96,.0031)
 # Upholstered end panel with a recessed piped reveal facing the coffee table.
 def arm(u,v):
  t=2*pi*u;b=(v-.5)*pi
  X=powabs(C(t),.67);Z=powabs(S(t),.67)
  return 5.028+.184*X*abs(C(b))**.32,4.994+.54*powabs(S(b),.52),.417+.323*Z*abs(C(b))**.29
 surface(50,arm,64,32)
 for side in (.115,.885):
  def rim(u,v):
   a=2*pi*u;b=(side-.5)*pi;h=2*pi*v
   return (5.028+(.184*abs(cos(b))**.32+.0035*C(h))*powabs(C(a),.67),
           4.994+.54*powabs(sin(b),.52)+.0035*S(h),
           .417+(.323*abs(cos(b))**.29+.0035*C(h))*powabs(S(a),.67))
  surface(50,rim,64,6)
 # Backing is concealed in the 3 module joints. Same recessed brass plinth.
 box(50,3.32,4.624,.441,3.302,.18,.507,.035)
 box(50,3.32,5.006,.246,3.302,.866,.225,.046)

def curtains():
 for l,g,name,m,lo,hi in parts:
  if name!='Folded textile' or g not in (8,40):continue
  x,y,z=(np.array(lo)+hi)*.5
  if m==51 and x<0 and (1.55<y<2.48 or 18.25<y<19):continue
  w,d,h=np.subtract(hi,lo)
  cross=w<d
  span=max(w,d);depth=min(w,d)*.43
  folds=round(span/(.112 if m==10 else .09))
  seed=x*7+y*13
  def pleat(u,v):
   a=2*pi*folds*u+.29*S(u*9+seed)+.32*S(u*17+2.7*v+seed)*(1-v)
   t=span*(u-.5)+.011*S(6*u+seed+v*3.4)*(1-v)
   s=depth*(.89*C(a)+.11*C(2*a+.35)+.12*S(16*u+3*v+seed))
   s+=.007*C(a*2+v*5)*np.exp(-v*5)
   height=lo[2]+h*v+.009*S(a+.52)*(1-v)**8
   return (x+s,y+t,height) if cross else (x+t,y+s,height)
  surface(m,pleat,folds*12,18,-1 if cross else 1)
  if m==10:
   for h0 in [.012,.977]:welt(10,lambda u:pleat(u,u*0+h0),folds*12,.0026)
  if m==51:
   a,mat,gid,flags,seed=pieces[-1];pieces[-1]=(a,mat,gid,0,seed)

def suite():
 # Channel-quilted cover and separate softly folded throw (LV 30).
 def quilt(u,v):
  a=u*2-1
  side=np.maximum(abs(a)-.86,0)/.14
  foot=np.maximum(.22-v,0)/.22
  x=2.31+1.148*a-np.sign(a)*.134*side**1.57
  y=19.594+1.557*np.maximum(0,(v-.22)/.78)+.004*S(16*a)
  # rounded corner into the vertical skirt at the foot of the mattress
  y-=.051*(1-(1-foot)**3)
  drop=np.maximum(side,foot)
  wave=.009*S(41*a+7*v)+.004*S(73*a-3*v)
  z=.691-.285*drop**1.27+.006*C(5*a+11*v)+.005*S(18*a+v*9)
  z+=.002*C(2*pi*(x-2.31)/.054)
  return x+side*.01*S(33*v+a),y+foot*wave,z+wave*drop
 surface(6,quilt,184,64)
 welt(6,lambda u:quilt(u,1+0*u),128)
 def throw(u,v):
  a=2*u-1
  q=np.maximum(0,(abs(a)-.71)/.29)
  k=.5+.5*C(2*pi*(v*3.85+.22*S(4*a+5*v)+.088*S(8*a-3*v)+.11*C(9*v+2*a)))
  wave=.057*k**1.65+.011*S(23*v+a*7)+.006*S(45*v-a*8)+.014*C(8*v-7*a)
  x=2.31+1.448*np.clip(a,-.71,.71)+np.sign(a)*(.041*(1-(1-q)**3)+.115*q**10)
  z=.726+wave*(1-q)-.658*q**1.2+.013*q*S(v*13)
  y=19.956+.574*v+.082*S(3*a+v*2)+.074*a+.035*q*C(12*v+2*a)
  return x+np.sign(a)*wave*q,y,z
 surface(11,throw,128,70)
 for side in [0,1]:
  welt(11,lambda u:throw(u,u*0+side),112,.0045)
  for v in np.linspace(.006,.994,64):
   x,y,z=throw(float(side),v)
   bar(11,(x,y,z),(x+(2*side-1)*(.081+.014*cos(75*v)),y+.012*sin(42*v),.036),.0025)
 # Short brass arms on the headboard, as on frame 30.
 for s in (-1,1):
  x=2.31+s*1.012
  cyl(3,x,21.565,1.081,.021,.287)
  a=(x,21.565,1.224)
  for k in range(1,13):
   t=pi*k/12;b=(x-s*.095*(1-cos(t)),21.565-.09*t/pi,1.224+.119*sin(t))
   bar(3,a,b,.009);a=b
  cyl(3,*a,.028,.098)
  cyl(32,a[0],a[1],a[2]-.05,.024,.004)
lounge()
curtains()
suite()
# Take the welt directly from each noncircular seat instead of fitting a torus.
for cx,hand in [(1.202,1),(5.518,-1)]:
 a=next(p for p,m,g,flags,seed in pieces if m==1 and abs(p[:,0].mean()-cx)<.02
        and abs(p[:,2].max()-.424)<.002)
 rim=np.unique(a[abs(a[:,2]-.316)<.0005,:2],axis=0)
 angle=np.arctan2(rim[:,1]-6.55,rim[:,0]-cx)
 def edge(u):
  return (*(np.interp(u*2*pi,angle,r,period=2*pi) for r in rim.T),.316+0*u)
 welt(1,edge,96,.0038)
 # Rounded end returns and tapered arms on the tub back.
 def tub(u,v):
  t=(u-.5)*3.94
  a=2*pi*v
  end=np.minimum(u,1-u)*10.
  cap=np.sqrt(np.clip(1.-np.maximum(0.,1.-end)**2,.00001,1.))
  h=.205+.091*C(t)
  r=.407+cap*(.082+.017*C(t))*powabs(C(a),.83)
  z=.232+h+cap*h*powabs(S(a),.88)
  return cx+hand*r*(-.79*C(t)+.613*S(t)),6.55+r*(.613*C(t)+.79*S(t)),z
 surface(1,tub,80,40,hand)
