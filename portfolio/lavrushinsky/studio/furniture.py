# Geometry in metres. Front of TV at y=8.20, view from TV towards windows.
def surface(m,f,nu,nv,flip=1):
 u,v=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1),indexing='ij')
 def pt(u,v):return np.stack(np.broadcast_arrays(*f(u,v)),axis=2)
 p=pt(u,v);e=.00001
 n=np.cross(pt(u+e,v)-pt(u-e,v),pt(u,v+e)-pt(u,v-e))*flip
 n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1.e-14)
 a=np.concatenate((p,n),axis=2)
 obj(np.stack([a[:-1,:-1],a[1:,:-1],a[1:,1:],a[:-1,:-1],a[1:,1:],a[:-1,1:]],axis=2),m)
C=np.cos;S=np.sin
def powabs(x,k):return np.sign(x)*np.abs(x)**k
def soft(m,x,y,z,w,d,h,k=.45,ang=0,tilt=0,wr=0):
 def point(u,v):
  a=u*pi*2;t=(v-.5)*pi
  X=w/2*powabs(C(a)*C(t),k);Y=d/2*powabs(S(a)*C(t),k);Z=h/2*powabs(S(t),k)
  Y+=wr*S(X*56+Z*8)*C(26*Z)
  A=Y*cos(tilt)-Z*sin(tilt)
  return x+X*cos(ang)-A*sin(ang),y+X*sin(ang)+A*cos(ang),z+Y*sin(tilt)+Z*cos(tilt)
 surface(m,point,40 if k<.9 else 20,20 if k<.9 else 12)
def bar(m,st,end,r):
 A=np.array(st);B=np.array(end);v=B-A;v=v/np.linalg.norm(v);d=np.cross(v,[0,0,1] if abs(v[2])<.9 else [1,0,0]);d=d/np.linalg.norm(d);b=np.cross(v,d)
 surface(m,lambda u,w:tuple(A[i]+(B[i]-A[i])*w+r*(C(u*2*pi)*d[i]+S(u*2*pi)*b[i]) for i in range(3)),10,1)
def ring(m,x,y,z,r,thick,w=1,d=1):
 surface(m,lambda u,v:(x+w*C(2*pi*u)*(r+thick*C(2*pi*v)),y+d*S(2*pi*u)*(r+thick*C(2*pi*v)),z+thick*S(2*pi*v)),80,8)
# Lounge
box(3,3.36,4.975,.083,3.365,.902,.101,.024)
exec(open('textiles.py').read())
exec(open('upholstery.py').read())
# Blue glass occasional tables and asymmetrical walnut top
for x,h,r in [(1.26,.577,.219),(5.567,.477,.181)]:
 lathe(45,x,5.023,[(0,.03),(.138,.03),(.15,.048),(.135,h-.176),(.083,h-.096),(.082,h-.071),(r-.018,h-.039),(r,h-.014),(r-.014,h),(0,h)])
ring(3,1.26,5.023,.042,.145,.004)
for x,w in [(2.898,.572),(3.769,.762)]:
 soft(53,x,6.484,.159,w,.63,.304,.265)
def topPt(u,v):
 a=2*pi*u;t=(v-.5)*pi
 return 3.36+1.018*powabs(C(a)*C(t),.714),6.47+.432*powabs(S(a)*C(t),.72)*(1+.175*C(a))+.051*C(a),.337+.037*powabs(S(t),.54)
surface(52,topPt,88,22)
# TV with continuous thin reveal
box(46,3.36,8.377,1.686,3.27,.125,3.282,.009)
for s in (-1,1):
 box(53,3.36+s*2.222,8.376,1.685,1.175,.19,3.28,.082)
 box(55,3.36+s*1.63,8.298,1.83,.012,.021,2.50)
box(2,3.36,8.254,1.638,2.18,.093,1.243,.022)
box(28,3.36,8.204,1.638,2.156,.009,1.215,.004)
# layered cornice above sitting group and folded petals
box(3,3.36,6.318,3.321,.74,.275,.052,.018)
# LV05. Folded glass kites, each suspended at its apex.
for i in range(12):
 t=i*pi/6+.08
 X=3.36+.818*cos(t);Y=6.318+.348*sin(t);Z=2.49+.049*sin(3*t+.4)
 ang=.52*cos(t)+.25*sin(t*4)
 ex,ey=cos(ang),sin(ang)
 def fold(u,v):
  a=u*2-1;b=2*v-1
  span=1.-abs(b)
  dx=.226*a*span+.018*b
  dy=.106*(1.-abs(a))*span+.018*b+.0031*S(44*a)*span
  return X+ex*dx-ey*dy,Y+ey*dx+ex*dy,Z+.236*b
 surface(37,fold,32,12)
 for edge in [0.,1.]:
  for j in [0,.5]:bar(37,fold(edge,j),fold(edge,j+.5),.0042)
 bar(37,fold(.5,0),fold(.5,.5),.0035)
 bar(37,fold(.5,.5),fold(.5,1),.0035)
 top=fold(.5,1.)
 src=(3.36+.316*cos(t),6.318+.11*sin(t),3.309)
 bar(2,src,top,.0027)
 cyl(3,src[0],src[1],3.29,.009,.032)
 cyl(3,*top,.01,.028)
 bar(3,top,(X,Y,Z+.045),.003)
 cyl(3,X,Y,Z+.046,.014,.026)
 soft(32,X,Y,Z,.032,.032,.081,1)
def prism(x,y,z,r,h):
 # Flat normals per cut rather than a smooth cylinder. Bevel both ends.
 pts=[]
 for j in range(8):
  a=j*pi/4;b=a+pi/4
  for rr,zz,r2,z2 in [(.37,-.5,1,-.38),(1,-.38,1,.43),(1,.43,.65,.5)]:
   def at(t,q,H):return np.array([x+r*q*cos(t),y+r*q*sin(t),z+H*h])
   face=[at(a,rr,zz),at(b,rr,zz),at(b,r2,z2),at(a,r2,z2)]
   n=np.cross(face[1]-face[0],face[3]-face[0]);n/=np.linalg.norm(n)
   pts.extend([list(face[k])+list(n) for k in (0,1,2,2,3,0)])
 obj(pts,37,flags=0)
# irregular slab and two cups of apples
for x in [2.786,4.604]:
 box(54,x,2.11,.377,.191,.729,.741,.05)
 box(3,x,2.11,.027,.221,.748,.042,.006)
box(52,3.695,2.11,.744,3.035,1.046,.066,.013)
slab=pieces[-1][0]
xx=slab[:,0]
slab[:,1]+=np.sign(slab[:,1]-2.11)*(.019*np.sin(xx*5)+.013*np.sin(xx*3.1)+.007*np.cos(xx*13))
for x in [2.89,4.50]:
 lathe(3,x,2.11,[(0,.777),(.081,.777),(.067,.864),(.221,.909),(.23,.932),(.209,.926),(.069,.878),(0,.878)])
 for k in range(10):
  dx=.147*sin(k*pi/3.5) if k<7 else .055*sin(k*2.094)
  dy=.147*cos(k*pi/3.5) if k<7 else .055*cos(k*2.094)
  z=.947 if k<7 else 1.012
  def apple(u,v):
   a=u*2*pi;b=pi*(v-.5);r=.055*C(b)*(1+.11*S(b)+.03*C(5*a))
   return x+dx+r*C(a),2.11+dy+r*S(a),z+.056*S(b)-.014*np.exp(-((v-.995)/.085)**2)+.002*C(a*5)*C(b)
  surface(34,apple,24,16)
  bar(54,(x+dx,2.11+dy,z+.042),(x+dx+.01*sin(k),2.11+dy+.01*cos(k),z+.068),.002)
# K09 kitchen
for j in range(5):box(5,10.99,1.395+.49*j,2.341,.712,.486,1.579,.006)
box(55,10.932,2.375,1.542,.033,2.439,.012)
box(55,10.884,2.428,3.161,.031,4.566,.032)
box(53,8.946,2.47,.47,.684,2.32,.815,.072)
box(46,8.798,2.47,.892,1.057,2.397,.06,.027)
# curved cap sweeps under the stone
soft(53,8.781,1.464,.459,1.00,.384,.843,.286)
box(53,8.448,3.571,.444,.338,.129,.827,.047)
for y in [1.69,2.47,3.25]:
 for d in [-1,1]:
  cyl(3,7.867,y+.196*d,.424,.012,.824)
  cyl(3,8.241,y+.196*d,.294,.012,.568)
 def shoe(u,v):
  t=u*2*pi;f=v*2*pi
  return 8.054+(.187+.014*C(f))*powabs(C(t),.67),y+(.196+.014*C(f))*powabs(S(t),.67),.024+.014*S(f)
 surface(3,shoe,44,7)
 cyl(3,8.241,y,.226,.012,.388,1)
 def stool(u,v):
  a=u*2*pi;b=(v-.5)*pi
  return 8.069+.24*C(a)*abs(C(b))**.31,y+.246*S(a)*abs(C(b))**.31,.605+.066*powabs(S(b),.68)
 surface(11,stool,48,20)
 for side in [.206,.794]:welt(11,lambda u:stool(u,side+u*0),48,.003)
 def rest(u,v):
  t=u*2*pi;b=(v-.5)*pi;Y=.244*powabs(C(t)*C(b),.58)
  return 7.838+.056*powabs(S(t)*C(b),.41)+1.25*Y*Y,y+Y,.849+.125*powabs(S(b),.45)
 surface(11,rest,64,24)
 for side in [.17,.83]:welt(11,lambda u:rest(u,side+u*0),64,.003)

box(3,8.799,2.47,3.302,.184,1.312,.075,.025)
for y in [1.939,3.001]:cyl(3,8.799,y,2.771,.009,1.028)
box(3,8.799,2.47,2.27,.255,1.53,.053,.024)
box(32,8.799,2.47,2.219,.133,1.42,.065,.018)
for d in [-1,1]:
 for j in range(40):
  prism(8.799+.103*d,1.733+.0378*j,2.139,.019,.221+.012*sin(j*3.54))
 for j in range(5):prism(8.723+j*.038,2.47+.744*d,2.139,.018,.218)
 box(3,8.799+.101*d,2.47,2.061,.012,1.50,.008,.003)
# Entrance console under mirror clear of door and thresholds
for X in [8.674,9.264]:
 lathe(54,X,11.377,[(.001,0),(.116,0),(.077,.481),(.06,.537),(.129,.691),(.111,.774),(.003,.781)])
 for j in range(14):
  t=j*2*pi/14
  bar(54,(X+.108*cos(t),11.377+.108*sin(t),.007),(X+.071*cos(t),11.377+.071*sin(t),.493),.012)
box(2,8.963,11.374,.807,1.043,.31,.053,.02)
lathe(36,8.802,11.40,[(.001,.834),(.065,.834),(.091,.907),(.083,.959),(.029,1.022),(.031,1.067),(.024,1.067)])
for i in range(5):
 x=8.802+.136*sin(i*3.6);z=1.38+i*.031
 bar(54,(8.802,11.40,1.038),(x,11.4,z),.0025)
 for j in range(4):soft(36,x+.015*cos(j*1.57),11.40+.014*sin(j*1.57),z,.024,.021,.027,1)
# guest powder room
for x,y,w,d in [(9.54,5.076,2.38,.025),(10.694,5.95,.027,1.795),(9.552,6.807,2.382,.03)]:
 box(18,x,y,.541,w,d,1.09)
 for Z,T,H in [(1.116,.01,.095),(1.063,.022,.022),(1.177,.023,.019),(1.201,.016,.018),(.076,.014,.137)]:
  box(8,x,y,Z,w+T,d+T,H,.005)
box(53,10.447,5.91,.610,.444,1.222,.28,.021)
for d in (-1,1):box(53,10.447,5.91+.464*d,.786,.444,.294,.102,.018)
box(53,10.643,5.91,.783,.042,.687,.104,.008)
box(53,10.221,5.91,.797,.025,1.192,.076,.006)
box(52,10.219,5.91,.65,.028,1.187,.322,.009)
cyl(3,10.184,5.91,.65,.01,.317,1)
for m,x,r in [(3,10.65,.384),(43,10.623,.362)]:cyl(m,x,5.91,1.882,r,.022,0,ratio=1.545)
for y in [5.327,6.493]:
 cyl(2,10.628,y,1.685,.065,.09,0);cyl(3,10.544,y,1.747,.01,.207)
 cyl(32,10.544,y,1.916,.061,.215)
cyl(3,9.454,5.912,3.185,.012,.293)
lathe(32,9.454,5.912,[(.001,2.747),(.125,2.762),(.313,2.904),(.298,2.987),(.083,3.076),(.001,3.077)])
for i in range(9):
 t=pi*2*i/9;A=[(9.454+cos(t)*r,5.912+sin(t)*r,z) for r,z in [(.122,2.759),(.316,2.904),(.301,2.989),(.083,3.078)]]
 for j in range(3):bar(2,A[j],A[j+1],.005)
# girl's mirror in relief, champagne edging and a cascade of luminous glass flowers
def mirror(x,y,z,w,h,side,wave,frame):
 def loop(m,inner,outer,offset):
  def place(u,v):
   a=2*pi*u
   r=(inner+(outer-inner)*v)*(1-wave*C(4*a))
   return x+r*w*powabs(C(a),.51),y+offset*side+side*.008*S(pi*v),z+r*h*powabs(S(a),.51)
  surface(m,place,112,4)
 loop(55,.986,1.053,-.023)
 loop(3,.963,1.002,-.009)
 loop(frame,.817 if wave else .958,.972,-.004)
 loop(43,0,.82 if wave else .96,.002)
mirror(5.417,12.638,1.781,.401,.591,-1,.088,5)
mirror(5.409,13.16,1.757,.409,.581,1,0,3)
box(21,5.417,12.541,.491,1.243,.411,.29,.016)
for d in (-1,1):box(21,5.417+.455*d,12.541,.681,.333,.411,.127,.013)
box(21,5.417,12.711,.681,.608,.041,.127,.008)
for i in range(2):
 x=5.417+(i-.5)*.62
 box(21,x,12.326,.547,.614,.035,.40,.008)
 for off in [-.154,.154]:
  cyl(3,x+off,12.294,.628,.012,.036,1)
  soft(36,x+off,12.274,.628,.034,.027,.034,1)
for j in range(61):
 x=4.799+.0206*j
 box(46,x,12.305,.739+.015*cos(j*pi/5),.021,.034,.064,.005)
for i in range(4):
 x=5.932+.043*cos(i*3);z=1.307+.186*i
 cyl(3,x,12.483,(z+3.335)/2,.003,3.335-z)
 for j in range(7):
  t=j*pi*2/7
  def cup(u,v):
   a=t+.49*(u*2-1);r=.022+.063*v
   return x+r*S(a),12.491-.035*v*v+.013*C(pi*2*u)+.004*S(31*u)*v,z+r*C(a)
  surface(37,cup,16,6)
  welt(7,lambda u:cup(u,1+0*u),16,.0015)
  soft(37,x+.045*sin(t),12.489,z+.045*cos(t),.032,.043,.039,1)
 soft(32,x,12.46,z,.059,.059,.059,1)
# boy's vanity
box(16,5.409,13.253,.476,1.04,.441,.318,.042)
for d in (-1,1):box(16,5.409+.40*d,13.253,.669,.24,.441,.155,.029)
box(16,5.409,13.457,.668,.602,.031,.15,.008)
box(16,5.409,13.097,.668,.602,.044,.15,.008)
box(3,5.409,13.253,.321,1.026,.428,.079,.031)
for j in range(62):box(16,4.952+j*.015,13.476,.551,.012,.012,.36,.004)
box(3,5.409,13.489,.563,.561,.017,.013,.004)
box(46,5.409,13.143,.922,1.046,.044,.241,.006)
cyl(3,5.409,13.175,.972,.031,.023,1)
cyl(3,5.409,13.262,.972,.014,.189,1)
cyl(3,5.409,13.351,.953,.014,.039)
cyl(2,5.409,13.351,.932,.01,.005)
for x in [4.908,5.91]:
 cyl(3,x,13.143,1.726,.019,.414)
 for z in [1.617,1.854]:cyl(32,x,13.147,z,.022,.106)
# headboard and boiserie
box(18,2.31,21.866,1.556,4.31,.082,3.105)
for x,w in [(.91,.725),(2.31,1.868),(3.71,.725)]:
 for j in [0,.036]:
  for s in [-1,1]:
   box(8,x+s*(w*.5-j),21.811,2.131,.024,.029,1.741-j*2,.006)
   box(8,x,21.811,2.131+s*(.87-j),w-j*2,.031,.027,.006)
soft(1,2.31,21.701,.73,3.92,.221,1.406,.24,wr=.003)
for x in [.91,3.71]:
 cyl(3,x,21.753,1.892,.062,.141,1)
 cyl(3,x,21.626,1.891,.008,.319)
 for Z in [1.735,2.05]:soft(32,x,21.621,Z,.142,.142,.142,1)
cyl(8,2.31,19.614,3.32,.414,.051)
for j in range(32):
 t=pi*j/16
 soft(8,2.31+.301*cos(t),19.614+.301*sin(t),3.29,.19,.075,.062,.81,t)
cyl(3,2.31,19.614,3.168,.021,.282)
for r,z in [(.467,2.995),(.312,2.894)]:
 ring(3,2.31,19.614,z-.077,r,.006)
 cyl(3,2.31,19.614,z+.076,r,.033)
 ring(3,2.31,19.614,z+.055,r,.008)
 ring(32,2.31,19.614,z,r-.052,.021)
 if r<.4:
  lathe(32,2.31,19.614,[(0,z-.074),(r-.055,z-.067),(r-.04,z-.052),(r-.04,z+.05)],72)
  cyl(3,2.31,19.614,z-.079,.039,.017)
 for t in np.arange(0,2*pi,.039/r):
  prism(2.31+r*cos(t),19.614+r*sin(t),z,.019,.182)
# Detail of inside vestibule door, side panel and classical entablature
for x,y,w,z,h in [(10.233,11.065,.889,1.203,2.13),(10.149,9.84,1.04,1.617,2.685),(10.148,11.065,.86,2.813,.456)]:
 for j in [0,.045]:
  for s in [-1,1]:
   box(8,x,y+s*(w/2-j),z,.024,.021,h-j*2,.005)
   box(8,x,y,z+s*(h/2-j),.024,w-j*2,.021,.005)
box(8,10.15,9.84,.086,.05,1.266,.156,.01)
for y in [10.456,11.643]:
 box(8,10.142,y,1.272,.046,.078,2.541,.008)
for z,w,h in [(2.466,.056,.067),(2.513,.089,.036),(3.239,.09,.195),(3.145,.136,.035),(3.315,.17,.074)]:
 box(8,10.162,10.425,z,w,2.432 if z>3 else 1.26,h,.006) if z>3 else box(8,10.162,11.062,z,w,1.26,h,.006)
for y in [5.327,6.493]:cyl(3,10.544,y,1.805,.056,.013)
