import os,json,math,gzip,ctypes
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from math import sin,cos,pi
G=Path('walk')
parts=json.load(open('parts.json')); raw=np.fromfile('blender.float','f').reshape(-1,6)
pieces=[];q=0
doors=[[8.25,5.845,0,-.7],[9.505,9.12,-.82,0],[6.985,9.71,0,.81],[5.40,10.905,-.75,0],[4.96,14.855,-.75,0],[6.20,16.125,0,-.82],[6.945,17.25,-.86,0],[5.235,19.625,.78,0],[-.38,1.95,0,-1.03],[-.38,19,0,1.51]]
def obj(a,mat,gid=0,flags=3,seed=1):
 a=np.ascontiguousarray(a,dtype='f').reshape(-1,6)
 if mat==20 or mat==51 or mat==37:flags &= 2
 if gid:flags=0
 pieces.append((a,mat,gid,flags,seed%256))
def rot(v,x,y,X,Y,theta,sc=1,z=0):
 a=v.copy();c,s=cos(theta),sin(theta);R=np.array([[c,-s],[s,c]])
 a[:,:2]=(a[:,:2]-[x,y])@R.T*sc+[X,Y];a[:,2]=v[:,2]*sc+z;a[:,3:5]=a[:,3:5]@R.T
 return a
for i,(l,g,name,mat,lo,hi) in enumerate(parts):
 a=raw[q:q+l];q+=l;x,y,z=(np.array(lo)+hi)*.5
 if g in (51,52,53,54,55,56):continue
 if g in (8,40) and name=="Folded textile":continue
 if g==41 and name in ("Duvet","Cashmere","Folded edge"):continue
 if "pillow" in name.lower() or name=="Velvet cushion":continue
 if g in (7,14,15,18,43):continue
 if mat==35 and hi[2]<.032:continue
 if g==9 and name=='Cornice':continue
 if g==2 and name=='Column':continue
 if g==10:
  if name not in ('Plinth','Tower','Panel','Carcass','Worktop','Stone splash','Tap','Sink base','Sink','Coffee tray','LED','Flush opening profile'):continue
  if name=='LED':continue
  if mat in (9,14):mat=53
 if g==12 and name in ('Marble top','Inlay','Side','Walnut island'):continue
 if g==13:continue
 if g==15:
  if name=='Foot':continue
  if name not in ('Tapered leg','Foot','Ferrule','Spine','Bentwood seat','Seat cushion','Upholstered curved back'):continue
  if mat==1:mat=50
  if mat==53:mat=2
 if g==16 and name not in ('Swivel base','Base trim','Armchair','Seat cushion','Upholstered curved back','Rug underlay','Rug','Woven border'):continue
 if g==17 and name=='Screen':continue
 if g==40 and name in ('Inset','Walnut fluting','Bed wall'):continue
 if g==41:
  if name in ('Channel headboard','Sconce','Backplate','Arm','Cap'):continue
  if mat==31:mat=1
  if name in ('Rug border','Cashmere','Folded edge'):mat=11
 if g in (59,60) and name in ('Vanity A','Vanity B','Front','Edge pull','Mirror','Mirror case','Opal'):continue
 if g==60 and name in ('Tall storage','Concealed door'):mat=16
 if g==9 and name in ('Flute','Wall mould') and 8.36<y<8.5:continue
 if g==9 and name=='Column detail':continue
 if g in (46,59,60) and name.startswith('Vanity ') and name!='Vanity drawer':
  a=a.copy();a[:,2]=lo[2]+(a[:,2]-lo[2])*.825
 if g==15 and name in ('Dish','Charger'):continue
 if g==15 and name in ('Bentwood seat','Tapered leg','Foot','Ferrule','Seat cushion','Upholstered curved back','Underframe','Spine') and min(abs(x-2.809),abs(x-4.581))<.37:
  L=x<3.695;top=y<2.11
  a=rot(a,2.809 if L else 4.581,1.379 if top else 2.841,2.89 if L else 4.5,1.36 if top else 2.86,(1 if L==top else -1)*.187)
 if g==42 or (g==15 and name=='Cutlery'):continue
 if g==16 and name=='Curved back' and mat==50:
  a=a.copy();a[:,2]=.23+(a[:,2]-.23)*.816
  a[:,1]+=np.maximum(abs(a[:,0]-3.36)-1.25,0)**2*.56
 if g==16 and name=='Back cushion':
  a=a.copy();a[:,1]-=.059
 if g==46 and name in ('Control','Wall tap','Spout','Basin','Waste','Stone ledge'):continue
 if g in (59,60) and (name in ('Knob','Countertop basin','Waste','Basin outlet','Basin spout') or (name=='Ledge' and z<1)):continue
 if (g in (57,58) and name=='Lift handle') or (g==44 and name=='Brass handle'):
  a=a.copy();a[:,2]=z+(a[:,2]-z)*.20
  a[:,1]=y+(a[:,1]-y)*.38+(-.012 if (g==57 and y<9.72) or (g==58 and y<16.125) or (g==44 and y<18.45) else .012)
 if g==52 and name in ("Frame","Paper mat","Graphic","Line","Graphic sun"):continue
 if g==44 and y>18.90 and 6.32<x<7.412 and name in ('Clothes storage','Outline','Brass handle') and z<2.52:continue
 if g==44 and name=='Wardrobe carcass' and y>18.90:continue
 gid=0;flags=3
 if g==4 and name in ('Flush leaf','Handle','Jamb') and x<10:continue
 if g==6 and name in ('Glass','Latch') and x<-.30:
  if 1.49<y<2.48:gid=9
  if 18.25<y<19.75:gid=10
 if g==8 and mat==51 and x<0 and (1.55<y<2.48 or 18.25<y<19):continue
 if g==40 and mat==51 and x<0 and 18.25<y<19:continue
 if g==18:gid=11 if x<3.36 else 12
 if g==50:gid=13 if x<5.087 else 14
 if g==16 and x<1.8 and name in ('Swivel base','Base trim','Armchair','Seat cushion','Upholstered curved back'):
  for X,Y,t in ((-.96,-.38,1.05),(.58,-.97,1.89),(-1.16,18.16,1.06)):
   obj(rot(a,1.202,6.55,X,Y,t,.71,-.028),mat if mat!=1 else 49)
 if g==16 and name=="Upholstered curved back":continue
 if g==48:obj(rot(a,6.204,19.70,8.94,6.85,pi),mat)
 if g==30 and name=='Ceiling':
  # custom slab follows actual outline
  continue
 if g==5:continue
 if g==6 and name=='Balcony plate':flags=1
 if mat==20 and g!=6:flags=2
 if g==10 and y>3.598 and mat in (9,14):mat=53 if mat==9 else 54
 if g==59 and mat==16:mat=15
 if g==60 and mat==15:mat=16
 if g==7 and name=='Chevron':mat=23+int(i*13.127%5)
 if name=='Folded textile' and mat==51:flags=0
 obj(a,mat,gid,flags,i*101)
def box(m,x,y,z,w,d,h,b=.0,g=0,ang=0,seed=0):
 b=min(b,min(w,d,h)*.47);r=np.array([w,d,h])*.5;aa=[]
 for i in range(3):
  j=(i+1)%3;k=(i+2)%3
  for s in (-1,1):
   if b>0:
    vals=[-1,-.60,-.28,0,1,1.28,1.60,2] if b>.03 else [-1,-.35,0,1,1.35,2]
    def coord(n):return [(-r[n]+b+t*b if t<=0 else r[n]-b+(t-1)*b) for t in vals]
   else:
    def coord(n):return [-r[n],r[n]]
   u,v=coord(j),coord(k);p=np.zeros((len(u),len(v),3));p[:,:,i]=r[i]*s;p[:,:,j]=np.array(u)[:,None];p[:,:,k]=v
   if b:
    inside=np.clip(p,-r+b,r-b);n=p-inside;n/=np.linalg.norm(n,axis=2,keepdims=True);p=inside+n*b
   else:n=np.zeros_like(p);n[:,:,i]=s
   a=np.concatenate((p,n),axis=2);aa.extend([a[:-1,:-1],a[1:,:-1],a[1:,1:],a[:-1,:-1],a[1:,1:],a[:-1,1:]])
 a=np.stack(aa,axis=2).reshape(-1,6)
 obj(rot(a,0,0,x,y,ang,1,z),m,g,3,seed or int(117*x+31*y))
def cyl(m,x,y,z,r,h,axis=2,g=0,ratio=1):
 p=[];j=(axis+1)%3;k=(axis+2)%3
 def pt(t,s,cap=False,l=1):
  a=[x,y,z,0,0,0];a[j]+=cos(t)*r*l;a[k]+=sin(t)*r*ratio*l;a[axis]+=s*h/2
  if cap:a[axis+3]=s
  else:a[j+3]=cos(t);a[k+3]=sin(t)
  return a
 for i in range(24):
  t=i*pi/12;u=t+pi/12
  p.extend((pt(t,1),pt(t,-1),pt(u,-1),pt(t,1),pt(u,-1),pt(u,1)))
  for s in [-1,1]:p.extend([pt(t,s,True),pt(u,s,True),pt(0,s,True,0)])
 obj(p,m,g)
def bounds(m,a,b,c,d,e,f):box(m,(a+c)/2,(b+d)/2,(e+f)/2,c-a,d-b,f-e)
for a,b,c,d in [(-.38,-.35,11.38,7.88),(-.38,7.88,10.27,11.76),(-.38,11.76,8.27,15),(-.38,15,8.05,22)]:
 bounds(4,a,b,c,d,3.35,3.50)
 bounds(41,a,b,c,d,-.18,-.017)
 bounds(35,a,b,c,d,-.017,0)
# floor and wall decorations in entry
box(3,8.19,10.405,.001,.012,2.52,.002)
first=len(pieces)
# Entry: flush full-height mirror and fluted cheeks, everything beyond the swing
box(8,9.15,11.603,.078,1.97,.063,.151)
box(8,9.15,11.60,.159,1.97,.078,.016,.004)
box(3,9.15,11.591,1.616,1.095,.055,2.89,.008);box(43,9.15,11.56,1.616,1.07,.02,2.865,.004)
for s in (-1,1):
 box(8,9.15+s*.769,11.596,1.622,.417,.045,2.91)
 box(55,9.15+s*.556,11.568,1.622,.012,.014,2.90)
 for i in range(13):box(8,9.15+s*(.585+.031*i),11.567,1.624,.021,.022,2.91,.008)

for a,*_ in pieces[first:]:
 a[:,0]=8.963+(a[:,0]-9.15)*.785
# art in hall
box(3,8.102,13.32,1.61,.083,1.67,.88,.012)
box(19,8.055,13.32,1.61,.015,1.62,.83)
box(3,8.05,13.32,2.175,.18,.052,.044);cyl(3,7.956,13.32,2.17,.023,.82,1);box(32,7.95,13.32,2.145,.021,.78,.01)
for x,y in [(9,10.45),(7.53,10.4),(7.58,12.41),(7.47,14.2),(7.1,16.03),(9.32,8.37),(9.5,5.9),(6.9,7.2),(1.2,6.46),(5.43,6.46),(10.02,1.37),(10.02,3.64)]:
 cyl(2,x,y,3.33,.069,.037);cyl(32,x,y,3.308,.054,.01)
# coat closet
box(53,9.53,7.05,1.562,2.36,.055,3.12)
for x in [8.37,9.08,9.985,10.69]:box(53,x,7.343,1.56,.049,.635,3.12)
for z in [.075,2.39,3.08]:box(52,9.53,7.342,z,2.34,.62,.066)
box(55,9.53,7.601,2.347,2.31,.014,.017)
for i,x in enumerate([8.72,9.55,10.34]):
 box(49,x,7.39,2.661,.60,.46,.425,.025);box(3,x,7.63,2.68,.112,.012,.034)
 if i==2:continue
 cyl(7,x,7.38,2.18,.015,[.655,.85][i],0)
 for k in range(4 if i==1 else 0):
  c=[29,6,54,11,39,44][(k+i)%6];X=x+(k-2)*(.121+i*.028);h=(1.61 if i==0 else .98)-.043*(k%3)
  box(c,X,7.375,2.06-h/2,.116,.513,h,.056,ang=.095*(k-2))
  box(c,X,7.603,1.58,.11,.118,.794,.05,ang=.06*k)
  cyl(3,X,7.38,2.106,.011,.16)
for z in [.28,.58,.898]:
 box(52,9.535,7.356,z,.837,.57,.047,.01)
 for i in [2 if z<.5 else 0]:
  if z>.8:break
  for s in [-1,1]:
   X=9.271+i*.262+s*.056
   box([11,6,2][i],X,7.43,z+.087,.105,.27,.12,.049)
   box(2,X,7.43,z+.036,.107,.276,.02,.009)
mark=len(pieces)
for i in range(3):
 box(53,10.34,7.611,.228+i*.263,.647,.04,.254,.008);cyl(3,10.34,7.65,.228+i*.263,.01,.207,0)
for i in range(2):
 z=.895+i*.703;box(53,10.34,7.36,z,.656,.577,.035)
 box(55,10.34,7.53,z+.668,.591,.015,.013)
 if not i:
  box(46,10.34,7.362,.921,.663,.592,.034,.007)
  box(29,10.34,7.39,.958,.306,.23,.041,.013)
  box(54,10.34,7.39,.979,.281,.206,.006)
 else:
  for t in range(40):
   a=t*pi/20
   box(36,10.34+.141*sin(a),7.37,1.833+.153*cos(a),.067,.14,.069,.032)
  cyl(36,10.34,7.37,1.678,.107,.136);cyl(36,10.34,7.37,2.045,.055,.101)
for j in range(mark,len(pieces)):
 a,mat,gid,flags,seed=pieces[j]
 a=rot(a,10.34,7.36,8.57,8.36,-pi/2)
 a[:,0]=8.33+(a[:,0]-8.28)*.65
 pieces[j]=a,mat,gid,flags,seed
box(53,8.352,8.36,1.52,.038,.72,3.04)
for y in [8.,8.72]:box(53,8.55,y,1.52,.435,.032,3.04)
for z in [2.251,2.77,3.035]:box(52,8.55,8.36,z,.44,.72,.036)
box(55,8.72,8.36,2.221,.023,.642,.015)
box(53,10.338,7.652,1.241,.632,.058,2.217);cyl(3,10.29,7.702,1.21,.016,.312)
# guest powder room
for x,y,w,d in [(9.54,5.047,2.42,.03),(10.726,5.95,.04,1.815),(9.552,6.839,2.39,.034)]:
 box(9,x,y,1.675,w,d,3.34)
# A single scale for all four cast bodies. y points into the room.
def deck(X,Y,Z,angle,W,D,B):
 start=len(pieces)
 F=D-.050
 # slab around cutout and bowl
 r=.122; f=F-.012
 for a,b,c,d in [(-W/2,-.05,W/2,r),(-W/2,f,W/2,F+.053),(-W/2,r,-B/2,f),(B/2,r,W/2,f)]:
  bounds(46,a,b,c,d,-.059,0)
 # The inner bowl fits in the cut-out rather than intersecting the timber.
 depth=.070 if Y==21.834 else .121
 box(36,0,(f+r)/2,-depth-.009,B,f-r,.018,.006)
 for sign in [-1,1]:
  box(36,sign*(B/2-.006),(f+r)/2,-depth*.5-.002,.012,f-r,depth,.004)
  box(36,0,(f+r)/2+sign*((f-r)/2-.006),-depth*.5-.002,B,.012,depth,.004)
  box(36,sign*(B/2-.014),(f+r)/2,-depth+.006,.009,f-r-.018,.015,.004)
  box(36,0,(f+r)/2+sign*((f-r)/2-.014),-depth+.006,B-.018,.009,.015,.004)
 cyl(2,0,.209,-depth+.001,.026,.004)
 cyl(7,0,.209,-depth+.004,.021,.005)
 for k in range(6):
  cyl(2,.015*sin(k*pi/3),.209+.015*cos(k*pi/3),-depth+.007,.0018,.0015)
 if Y!=13.049:
  cyl(3,0,.055,.002,.025,.004)
  cyl(3,0,.055,.055,.0208,.103)
  cyl(2,0,.055,.107,.0202,.002)
  cyl(3,0,.055,.1255,.0208,.035)
  cyl(3,0,.138,.126,.0118,.132,1)
  cyl(3,0,.190,.113,.0093,.0066)
  cyl(28,0,.190,.1095,.0078,.001)
  box(28,0,.075,.057,.012,.0028,.025,.001)
 for i in range(start,len(pieces)):
  a,*args=pieces[i];pieces[i]=(rot(a,0,0,X,Y,angle,1,Z),*args)
deck(10.662,5.91,.897,pi/2,1.35,.49,.59)
deck(6.269,21.834,.808,pi,1.506,.464,.635)
deck(5.417,12.746,.804,pi,1.263,.442,.56)
deck(5.409,13.049,.804,0,1.042,.407,.54)
# bedroom, face TV due south
box(48,2.31,17.386,1.669,2.37,.056,3.319,.008)
for X in [.854,3.766]:box(53,X,17.385,1.669,.527,.064,3.319,.005)
box(2,2.31,17.433,1.38,1.236,.042,.705,.009)
box(28,2.31,17.456,1.38,1.221,.008,.689,.003)
box(54,2.31,17.585,.435,2.806,.347,.277,.011)
for x in [1.38,2.31,3.24]:box(52,x,17.76,.433,.922,.027,.265,.004)
# 4 places, table top 777mm. Only four side chairs move, each in its own bay.
def lathe(m,X,Y,profile,steps=64):
 a=[]
 for (r,z),(r2,z2) in zip(profile,profile[1:]):
  nr=z2-z;nz=r-r2;L=math.hypot(nr,nz)
  def p(i,r,z):
   s,c=sin(i*2*pi/steps),cos(i*2*pi/steps)
   return [X+c*r,Y+s*r,z,nr*c/L,nr*s/L,nz/L]
  for i in range(steps):
   v=p(i,r,z),p(i+1,r,z),p(i+1,r2,z2),p(i,r2,z2)
   a.extend([v[j] for j in [0,1,2,2,3,0]])
 obj(a,m)
def instrument(x,y,d,fork):
 # continuous loft around the longitudinal axis in millimetres
 def blade(rows):
  a=[]
  def p(row,i):
   t,w,z,h,b=row;u=i*pi/5;c,s=cos(u),sin(u)
   l=math.hypot(h*c,w*s)
   return [x+d*(w*c+b)/1000,y+d*t/1000,.777+(z+h*s)/1000,d*h*c/l,0,w*s/l]
  for r,q in zip(rows,rows[1:]):
   for i in range(10):
    pts=p(r,i),p(r,i+1),p(q,i+1),p(q,i)
    a.extend([pts[j] for j in [0,1,2,2,3,0]])
  obj(a,17)
 base=[(-111,.4,4,.4,0),(-110,5,4,2,0),(-107,8,4,3.8,0),(-99,8.5,4,3.8,0),(-56,6.6,4.45,3.6,0),(-20,5,5,3.2,0)]
 if fork:
  blade(base+[(10,3.9,5,2.4,0),(29,4.4,4,1.9,0),(42,10.8,2.3,1.5,0),(49,12.25,2.1,1.35,0),(54,12.5,2,1.25,0)])
  for i in [-1.5,-.5,.5,1.5]:blade([(53,3.15,2,1.28,i*6.28),(60,2.31,2,1,i*6.28),(76,1.8,3.4,1,i*6.2),(92,1.2,6.7,.85,i*6.1),(98,.35,8.4,.4,i*6.)])
 else:
  blade(base+[(-3,6,5,3.1,0),(0,6.4,5,3.6,0),(2,6.3,5,3.4,0),(3,5,5,1.3,0),(13,8,4.8,1.2,3),(94,9.1,2,1.05,4),(107,8,1.7,.9,3),(115,5,1.3,.8,1),(118,.5,1.3,.5,0)])
# balconies
for x,y in [(-.236,-.92),(-1.515,18.98)]:
 cyl(3,x,y,.208,.044,.46);cyl(2,x,y,.006,.173,.051);cyl(46,x,y,.442,.232,.034)
for x,y in [(2.78,-.788),(-1.00,1.09),(-1.21,17.655)]:
 cyl(40,x,y,.177,.169,.41)
# inset valet in the primary dressing room
for x in [6.054,7.682]:box(54,x,19.255,1.63,.546,.565,3.12)
box(53,6.87,19.512,1.62,1.085,.046,3.04)
for x in [6.341,7.398]:box(53,x,19.244,1.54,.034,.57,2.93)
for z in [.15,.37,.59,.79]:
 box(52,6.87,19.204,z+.043,1.02,.504,.207 if z<.79 else .169,.006)
 cyl(3,6.87,18.935,z+.066,.009,.235,0)
box(3,6.87,19.213,.938,1.02,.504,.016)
box(29,6.87,19.214,.951,1.005,.488,.018)
for x in np.linspace(6.375,7.364,6):box(3,x,19.215,.98,.009,.481,.064)
for y in [18.97,19.208,19.45]:box(3,6.87,y,.98,1.018,.013,.064)
box(20,6.87,19.215,1.022,1.02,.508,.016)
for z in [2.068,2.502]:
 box(53,6.87,19.223,z,1.053,.518,.026)
 box(55,6.87,19.012,z-.02,1.004,.012,.017)
for x in [6.368,7.37]:box(55,x,19.047,1.54,.014,.018,1.01)
for x in [6.59,7.145]:box(49,x,19.27,2.224,.416,.35,.274,.006)
exec(open('furniture.py').read())
exec(open('joinery.py').read())
exec(open('hall.py').read())
exec(open('bedrooms.py').read())
# Combine indexed surfaces
exec(open("atelier.py").read())
exec(open('doors14.py').read())
# Opaque full-height spans only. No holes are inferred from the voxel field.
walls=[]
for _,group,name,material,lo,hi in parts:
 if group!=3 or name!='Wall' or lo[2]>.01 or hi[2]<3.32:continue
 axis=int(hi[0]-lo[0]>hi[1]-lo[1])
 if hi[1-axis]-lo[1-axis]>.23:
  walls.append([axis,round((lo[axis]+hi[axis])/2,4),round(lo[1-axis]+.012,4),round(hi[1-axis]-.012,4)])
vox=np.zeros((80,512,288),'u1');block=np.zeros((512,288),'u1')
ink=np.zeros_like(vox)
draw=ctypes.CDLL('./voxel.so').draw;draw.argtypes=[ctypes.c_void_p]*4+[ctypes.c_int]*3;draw.restype=None
from collections import defaultdict
groups=defaultdict(list)
for a,mat,gid,flags,seed in pieces:
 draw(vox.ctypes.data,block.ctypes.data,a.ctypes.data,ink.ctypes.data,len(a)//3,flags,mat)
 lo=a[:,:3].min(0);hi=a[:,:3].max(0);mid=(lo+hi)*.5
 group=(int(mat in (20,51,37)),int(mid[1]//1.65),int(mid[0]//1.65),gid) if (hi-lo)[:2].max()<2.75 else (0,-2,-2,gid)
 buf=np.empty((len(a),12),'u1')
 buf[:,:6].view('<u2')[:]=np.round((a[:,:3]+3)*2400).clip(0,65535)
 buf[:,6:9]=np.round(a[:,3:6]*127+127).clip(0,254)
 buf[:,9:]=[mat,gid,seed]
 groups[group].append(buf)
V=[];I=[];sidx=0;sv=0;meta=[]
for key,group in sorted(groups.items()):
 a=np.vstack(group)
 v,b=np.unique(a.view('V12').ravel(),return_inverse=True)
 p=v.view('u1').reshape(-1,12)[:,:6].view('<u2')/2400-3
 lo=np.round(p.min(0)-.02,3);hi=np.round(p.max(0)+.02,3)
 V.append(v);I.append(b.astype('<u4')+sv)
 meta.append([key[0],sidx,len(b),*lo,*hi,key[3]])
 sv+=len(v);sidx+=len(b)
print('totals',len(pieces),sv,sidx,vox.sum()//255)
# swept envelope of the pouf + extended writing flap, kept clear when routing
for X,Y in [(3.07,11.992),(2.873,10.945)]:
 yy,xx=np.indices(block.shape)
 block[((xx+.5)/20-2.5-X)**2+((yy+.5)/20-2-Y)**2 < .226**2]=255
block[248:268,112:124]=255
np.save('block.npy',block)
# avoid false openings into building and outside
y,x=np.indices(block.shape);X=(x+.5)/20-2.5;Y=(y+.5)/20-2
inside=((Y>-.38)&(Y<21.92)&(X>-.39)&(X<np.where(Y<7.79,11.37,np.where(Y<11.64,10.17,np.where(Y<14.89,8.17,7.96)))))
from scipy.spatial import ConvexHull
for (l,g,name,mat,a,b) in parts:
 if name!='Balcony plate':continue
 coords=next(p[0][:,:2] for p in pieces if p[1]==47 and abs(p[0][:,0].min()-a[0])<.01)
 hull=ConvexHull(coords)
 mask=np.ones_like(inside)
 for A,B,C in hull.equations:mask &= A*X+B*Y+C<=0
 inside |=mask
block[~inside]=255
clear=nd.distance_transform_edt(block==0)
np.save('clear.npy',clear)
V=np.concatenate(V);I=np.concatenate(I)
visibility=ctypes.CDLL("./voxel.so").bake_visibility
visibility.argtypes=[ctypes.c_void_p,ctypes.c_int]*2
visibility.restype=None
visibility(V.ctypes.data,len(V),I.ctypes.data,len(I))
raster=ctypes.CDLL("./voxel.so").floor_mask
raster.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p]
raster.restype=None
height=np.full((2048,1024),255,'u1')
raster(V.ctypes.data,I.ctypes.data,len(I),height.ctypes.data)
shadow=sum(nd.gaussian_filter((height<z*255).astype('f'),sigma)*weight
           for z,sigma,weight in [(.127,1.35,.34),(.31,5.,.28),(.695,12.,.22)])
from PIL import Image
Image.fromarray(np.uint8(shadow*255)).save('../assets/contact14.jpg',quality=95)
V.tofile('v.bin');I.tofile('i.bin');vox.tofile('vox.bin');ink.tofile('ink.bin')
# improve gzip locality
diff=np.diff(I.astype('i4'),prepend=0).astype('<i4')
payload=V.view('u1').reshape(-1,12).T.copy().tobytes()+diff.view('u1').reshape(-1,4).T.copy().tobytes()+vox.tobytes()+np.minimum(255,clear*20).astype('u1').tobytes()
(G/'scene.gz').write_bytes(gzip.compress(payload,compresslevel=5,mtime=0))
mats=json.load(open('mats.json'));pal=[[round(min(1,c**.4545),4) for c in col[:3]] for col,_,_,_ in mats.values()]
data=dict(nv=sv,ni=sidx,ranges=meta,pal=pal,doors=doors,hinges=hinges,walls=walls)
(G/'info.json').write_text(json.dumps(data,separators=(',',':')))
