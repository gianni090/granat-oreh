"""LV 06 and 09. Coordinates in metres, origin and openings from the existing shell.
Run after furniture.py and joinery.py. Never remove dressing rooms 07 and 10."""
ROSE,NAVY,HIDE,PINK,GLASS,CHARCOAL,BRONZE,PLASTER,SIENNA=range(61,70)
def strip(m,x,y,z,w,d,h,bevel=.004):
 box(m,x,y,z,w,d,h,bevel)
def frame(x,y,z,w,h,m=8):
 for s in (-1,1):
  strip(m,x+s*(w-.027)/2,y,z,.027,.023,h)
  strip(m,x,y,z+s*(h-.027)/2,w-.05,.023,.027)
def corner(x,y,z,sign,depth):
 # carved corner scroll in relief
 for k in range(3):
  a0=np.array([x,y,z])
  for j in range(1,14):
   u=j/13; a=2.7*pi*u; rad=(.069-.055*u)*(1-k*.19)
   a1=(x+sign*(.063*k+rad*sin(a)+.11*u),y-depth*.013,z-.024*k+rad*(cos(a)-1))
   bar(8,a0,a1,.0065);a0=a1
def bookcase(x,y,d,w):
 box(54,x,y,1.53,w,.032,3.05)
 for s in [-1,1]:strip(53,x+s*(w-.025)/2,y+.151*d,1.54,.025,.303,3.07)
 for j,z in enumerate([.08,.56,1.08,1.60,2.1,2.61,3.045]):
  strip(52,x,y+.151*d,z,w,.30,.029)
  if j:box(55,x,y+.196*d,z-.017,w-.055,.014,.006)
  if j in [1,3,4]:
   for i in range(5):
    h=.205+.052*cos(i*5+j*3);X=x+(i-2.4)*.053
    strip([49,40,52,10,6][(i+j)%5],X,y+d*.135,z+.016+h/2,.048,.148,h,.002)
    box(7,X,y+d*.211,z+.067,.046,.004,.006)
  if j in [2,5]:
   lathe(49,x,y+.15*d,[(.039,z+.016),(.081,z+.105),(.041,z+.163),(.025,z+.21),(.03,z+.225)],24)
   if j==5:
    for k in range(6):
     t=k*2.42
     stem=[x,y+.15*d,z+.209]
     for n in range(1,6):
      b=[x+.092*sin(t)*n/5,y+d*(.15+.043*cos(t)*n),z+.21+.099*sin(n*.86)-.01*k]
      bar(30,stem,b,.002);soft(30,*b,.066,.037,.021,1,ang=t,tilt=t);stem=b
 strip(53,x,y+.308*d,.318,w-.018,.021,.46)
def console(x,y,d,w,girl):
 # Media plane and brass bezel share one centreline with the mattress.
 z=1.475;sw=1.33 if girl else 1.236
 strip(2,x,y+d*.108,z,sw+.026,.052,sw*9/16+.026,.011)
 strip(28,x,y+d*.137,z,sw,.008,sw*9/16,.003)
 if girl:
  # semicircular end returns on a veneered case, with matching stone cap
  for mat,h,Z in [(52,.278,.682),(7,.009,.826),(46,.028,.844)]:
   strip(mat,x,y+.178,Z,w-.29,.338,h,.004)
   for s in [-1,1]:
    X=x+s*(w-.29)/2
    cyl(mat,X,y+.178,Z,.168,h)
  for s in [-1,1]:box(54,x+s*.31,y+.348,.682,.004,.004,.268)
  box(55,x,y+.17,.536,w-.4,.016,.009)
 else:
  strip(54,x,y-.155,.621,w,.298,.306,.009)
  for s in [-1,1]:strip(52,x+s*w/4,y-.308,.621,w/2-.006,.026,.29)
 for j in range(2):strip([40,49][j],x-.42,y+d*.16,(.877 if girl else .793)+.038*j,.245,.155,.037,.003) 
 z=.857 if girl else .774
 lathe(2 if not girl else 49,x+.47,y+d*.163,[(.036,z),(.11,z+.071),(.11,z+.08),(.10,z+.08),(.045,z+.019),(0,z+.018)],32)
def bed(x,wall,d,w,m):
 # d goes from the headboard toward the foot
 girl=m==ROSE
 y=wall+d*1.235
 box(54,x,y,.095,w-.11,1.78,.169,.028)
 box(m,x,y,.231,w+.070,2.066,.258,.066)
 box(6,x,y,.473,w+.004,2.00,.274,.087)
 # Mattress piping, quilts draped over the edges and soft, separately sewn pillow faces.
 for j in [-1,1]:
  X=x+j*w*.49
  bar(6,(X,y-.939,.566),(X,y+.939,.566),.004)
 def blanket(u,v):
  a=u*2.-1.;side=np.maximum(0,(np.abs(a)-.75)/.25);end=np.maximum(0,(v-.79)/.21)
  X=x+w*.50*np.clip(a/.75,-1.,1.)+np.sign(a)*.060*(1-(1-side)**3)
  Y=wall+d*(1.17+1.062*np.minimum(v/.79,1.)+.064*(1.-(1.-end)**3))
  # Broad flowing folds with local compression at the corners and a weighted hem.
  phase=17*a+2.6*S(3.2*v+2*a)+1.4*C(6*a-2*v)
  fold=(.016*C(phase)+.008*C(2*phase+.3)+.004*S(44*a+10*v)+.008*C(10*v+3*a))
  drop=np.maximum(side,end)
  billow=fold*(1.15-.32*drop)+.022*S(7*a-4*v+.68)*C(v*4)
  Z=.665+billow*(1.-drop)+.012*C(6*a+v*5)-.453*drop**1.44+.019*C(16*a)*drop
  X+=np.sign(a)*side*(.018+.016*S(16*v+3*a)+fold*.47)
  Y+=d*(.023*C(7*a+1.6*v)+(.013+fold)*end+.016*S(14*a)*np.maximum(0,1-v*4))
  return X,Y,Z
 clothMat=6 if girl else m
 surface(clothMat,blanket,144,72,d)
 for j in [0,1]:
  welt(clothMat,lambda u:blanket(u,0*u+j),136,.004)
  welt(clothMat,lambda u:blanket(u*0+j,u),72,.003)
 if girl:
  def scarf(u,v):
   a=2*u-1;q=np.maximum(0,(abs(a)-.74)/.26)
   t=22*v+1.83*S(5*a+2.4*v)+.49*C(14*a)
   ripple=.029*(.5+.5*C(t))**2+.005*S(43*v+3*a)
   X=x+.722*np.clip(a/.74,-1,1)+np.sign(a)*(.115*(1-(1-q)**3)+q*(.016*S(t)+.045*q**6))
   Y=wall+d*(1.595+.51*v+.057*C(a*4+v)+.014*S(9*a+2*v)+.081*a)
   Z=.722+ripple+.009*S(7*a+v*2)-.604*q**1.31
   return X,Y,Z
  surface(ROSE,scarf,136,68,d)
  for side in [0,1]:
   welt(ROSE,lambda u:scarf(u,0*u+side),112,.004)
   for i in range(54):
    X,Y,Z=scarf(side,i/54);bar(ROSE,(X,Y,Z),(X+(2*side-1)*(.014+.013*C(i)),Y+.008*sin(i),Z-.061-.016*S(i*3.8)),.0024)
 for j in [-1,1]:
  tailored(6,x+j*w*.241,wall+d*.394,.856,w*.495,.54,.104,.022*j,.03*j,-.086,d,8+j,True)
  tailored(6 if girl else m,x+j*w*.219,wall+d*.613,.816,w*.439,.427,.094,-.054*j,.023*j,-.064,d,17+j,True)
 if girl:
  tailored(ROSE,x+.044,wall+d*.807,.748,.613,.277,.092,.02,-.029,-.035,d,23,True)
 else:
  cyl(HIDE,x,wall+.841,.735,.127,.728,0)
  for offset in [-.355,-.174,.174,.355]:
   surface(69,lambda u,v:(x+offset+.003*S(2*pi*v),wall+.841+(.127+.0025*C(2*pi*v))*C(2*pi*u),.735+(.127+.0025*C(2*pi*v))*S(2*pi*u)),52,6)
def lamp(x,y,z):
 cyl(3,x,y,z,.029,.225)
 end=(x-.177,y+.237,z-.027);bar(3,(x,y,z+.077),(x-.177,y+.237,z+.137),.01)
 bar(3,(x-.177,y+.237,z+.137),end,.012)
 bar(3,end,(x-.215,y+.263,z-.154),.038)
 bar(32,(x-.215,y+.263,z-.154),(x-.217,y+.264,z-.16),.031)
def curtainsLV(y0,y1):
 for m in [10,51]:
  for side in [-1,1]:
   length=.385 if m==10 else .78
   def pleat(u,v):
    a=2*pi*u*(4 if m==10 else 7)+.42*C(4*u+v*3)+.18*C(14*u+1.2*v)
    z=.035+3.16*v+.008*C(a)*(1-v)**8
    return (.052 if m==10 else -.065)+.047*(S(a)+.14*S(a*2)+.18*C(18*u+v*2)),(y0 if side==-1 else y1)-side*(u*length+.018*S(10*u+v)),z
   surface(m,pleat,88,22,-side)
   if m==51:
    a,mat,gid,flags,seed=pieces[-1];pieces[-1]=(a,mat,gid,0,seed)
def perimeter(a,b):
 for y,d in [(a,1),(b,-1)]:
  trim(1.85,y+d*.111,3.7,0,58)
  box(8,1.85,y+d*.017,.082,3.70,.033,.164)
  strip(8,1.85,y+d*.023,.166,3.70,.044,.023)
 for x in [.138,3.572]:trim(x,(a+b)*.5,b-a-.06,1,58)
perimeter(8.62,12.82);perimeter(12.98,17.17)
curtainsLV(9.56,12.63);curtainsLV(14.06,17.14)
# 06 · dusty rose, upholstered channels, a framed abstract print.
box(56,1.741,11.459,.012,2.143,2.57,.022)
strip(PINK,1.744,12.787,1.581,1.702,.052,3.12)
frame(1.744,12.749,2.044,1.562,1.858)
for s in [-1,1]:corner(1.744+s*.754,12.726,2.933,-s,1)
strip(54,1.744,12.722,2.155,.793,.032,.984)
box(49,1.744,12.702,2.155,.764,.009,.957)
for x,z,m,w,h,Y in [(1.74,2.314,64,.576,.448,12.695),(1.785,2.084,11,.394,.326,12.691),(1.654,1.942,54,.36,.33,12.687)]:
 cyl(m,x,Y,z,h/2,.003,1,ratio=w/h)
for i in range(12):box(ROSE,1.744+(i-5.5)*.131,12.652,.862,.135,.185,1.158,.059)
bed(1.744,12.82,-1,1.40,ROSE)
bookcase(.567,12.797,-1,.442);bookcase(3.236,8.65,1,.418)
strip(53,.605,12.531,.476,.548,.49,.35,.042)
strip(52,.605,12.277,.486,.528,.027,.295)
cyl(7,.605,12.248,.486,.019,.036,1)
cyl(3,.58,12.377,2.19,.006,2.25)
soft(32,.58,12.377,1.533,.139,.139,.139,1);cyl(3,.58,12.377,1.616,.029,.045)
for i in range(6):
 X=.59+.05*sin(i*2.4);Y=12.40+.049*cos(i*2.4)
 bar(30,(.59,12.4,.74),(X,Y,.944+.02*sin(i)),.0025)
 soft(ROSE,X,Y,.945+.02*sin(i),.083,.076,.059,.76)
lathe(40,.59,12.4,[(.045,.65),(.068,.742),(.039,.812)],24)
# Vanity with a planar mirror, brass trim and two independent drawers.
for j in range(32):box(53,2.605+j*.034,12.768,1.57,.032,.059,3.04,.006)
strip(11,3.07,12.559,.726,1.05,.447,.177,.019)
for x in [2.811,3.329]:
 strip(11,x,12.328,.724,.511,.021,.153)
 cyl(3,x,12.304,.724,.016,.031,1)
for m,Y,r in [(55,12.723,.433),(3,12.706,.414),(43,12.691,.397)]:cyl(m,3.068,Y,1.457,r,.012,1)
for i in range(4):
 x=2.735+i*.070;h=.072+.022*(i%3)
 cyl([49,40,49,11][i],x,12.558,.816+h*.5,.027,h);cyl(7,x,12.558,.822+h,.017,.026)
def moved(gid,fn):
 t=len(pieces);fn()
 for k in range(t,len(pieces)):
  a,m,_,_,s=pieces[k];pieces[k]=a,m,gid,0,s
def pouf():
 lathe(7,3.07,11.992,[(0,.009),(.194,.009),(.194,.071)],48)
 lathe(61,3.07,11.992,[(.18,.06),(.212,.073),(.219,.099),(.22,.37),(.213,.43),(.197,.448),(.162,.455),(0,.457)],64)
 ring(61,3.07,11.992,.431,.210,.0035)
moved(18,pouf)
console(1.744,8.62,1,2.125,True)
frame(1.744,8.664,1.765,2.276,2.241)
for s in [-1,1]:corner(1.744+s*1.112,8.69,2.854,-s,-1)
# Fold-down secretary. 900 x 200 mm closed, 560 mm in use. Pivot at x=3.50.
# Panel reveal beside the built-in laptop cabinet.
for sy in (10.268,11.632):strip(8,3.681,sy,1.63,.036,.028,2.786)
for hz in (.25,3.01):strip(8,3.681,10.95,hz,.036,1.34,.028)
strip(53,3.672,10.945,.937,.035,.90,.414)
for s in [-1,1]:
 strip(53,3.605,10.945+s*.435,.936,.166,.03,.410)
 strip(52,3.598,10.945,.934+s*.192,.184,.871,.024)
box(55,3.54,10.945,1.106,.013,.763,.006)
def leaf():
 strip(68,3.32,10.945,.750,.36,.894,.023,.004)
 strip(3,3.166,10.945,.735,.011,.16,.008,.003)
 box(52,3.32,10.945,.763,.356,.887,.004)
moved(15,leaf)
for s in [-1,1]:
 Y=10.945+s*.391
 moved(16,lambda:bar(3,(3.554,Y,1.075),(3.209,Y,.768),.005))
 cyl(3,3.554,Y,1.075,.012,.014,1)
def laptop():
 strip(17,3.37,10.945,.774,.214,.319,.015)
 strip(17,3.489,10.945,.887,.015,.319,.207)
 box(65,3.48,10.945,.887,.003,.302,.187)
 for j in range(6):
  for i in range(13):box(66,3.353+j*.019,10.816+i*.0215,.783,.016,.019,.003)
moved(17,laptop)
# Branching opal pendant and stepped ceiling medallion
for r,z in [(.364,3.342),(.317,3.331),(.233,3.324),(.137,3.307)]:ring(8,1.82,10.616,z,r,.011)
cyl(3,1.82,10.616,3.289,.106,.061);cyl(3,1.82,10.616,2.953,.010,.646)
for i in range(10):
 t=i*2.39996;u=.389+.101*sin(i*1.44);z=2.582+.096*cos(i*2.814)
 b=(1.82+u*cos(t),10.616+u*sin(t),z)
 bar(3,(1.82,10.616,2.687-i*.011),b,.009)
 soft(32,*b,.115,.115,.115,1)
# 09 · layout B. Width is a design variable, not a measured dimension.
BW=float(os.environ.get('LV_BOY_WIDTH','1.20'));BX=1.383
for x,w in [(.365,.624),(BX,1.333),(2.513,.748)]:
 frame(x,13.027,1.663,w,2.775)
frame(BX,17.119,1.629,2.422,2.771)
strip(NAVY,BX,13.104,.834,BW+.127,.205,1.309,.098)
strip(49,BX,13.21,1.251,BW-.106,.011,.012)
bed(BX,12.98,1,BW,NAVY)
for s in [-1,1]:lamp(BX+s*.566,13.065,1.788)
strip(53,.424,13.246,.331,.428,.485,.627,.016)
for Z in [.24,.502]:strip(52,.424,13.493,Z,.407,.022,.251)
for i in range(2):strip(49,.47,13.34,.667+.035*i,.226,.139,.032)
lathe(2,.31,13.237,[(.054,.651),(.058,.766),(.029,.835),(.027,.91)],28)
for i in range(11):
 t=2.4*i;p=(.31+.096*sin(t),13.237+.107*cos(t),1.01+.123*cos(t*4.3))
 bar(3,(.31,13.237,.829),p,.0017);soft(49,*p,.028,.022,.041,1)
console(BX,17.17,-1,1.458,False)
# Desk. Side gables, rolled corners and deep bronze upper doors.
Y=14.32
box(66,3.664,14.31,1.536,.047,2.20,3.07)
for k in range(73):box(66,3.623,13.235+k*.030,.975,.041,.016,1.925,.003)
for s in [-1,1]:
 strip(53,3.354,14.31+s*1.078,1.543,.682,.044,3.086)
 # radius 205 mm, continuous veneer into the horizontal soffit
 def bend(u,v):
  a=u*pi*.5
  return 3.025+v*.636,14.31+s*(.849+.207*C(a)),2.322+.207*S(a)
 surface(53,bend,32,1,s)
 for j in range(20):
  t=(j+.5)*pi/40
  h=.207*(1-sin(t))
  box(53,3.025,14.31+s*(.849+.207*cos(t)),2.529-h*.5,.014,.017,h+.015)
strip(52,3.341,14.31,2.544,.655,2.133,.033)
strip(53,3.335,14.31,3.034,.671,2.133,.044)
for j in range(5):
 y=13.469+j*.421
 strip(66,3.105,y,2.786,.034,.415,.452)
 strip(BRONZE,3.082,y,2.786,.016,.379,.405)
 for k in range(3):strip([52,11,54][k],3.071,y+.031,2.647+k*.044,.008,.204,.039)
strip(52,3.363,14.31,1.907,.568,2.127,.062)
box(55,3.344,14.31,1.872,.028,2.084,.008)
strip(52,3.35,14.31,.735,.700,2.139,.058,.013)
strip(66,3.265,14.31,.768,.482,1.974,.007)
strip(54,3.553,14.31,.639,.14,1.172,.108)
strip(54,3.349,13.505,.37,.584,.472,.664)
for j in range(3):
 z=.166+j*.212
 strip(52,3.039,13.505,z,.039,.461,.204)
 strip(2,3.013,13.505,z+.054,.017,.155,.018)
# Aligned displays, window on the chair side. Thin bezels, post, weighted foot.
for y,w,h in [(14.32,.817,.347),(13.721,.298,.511)]:
 z=1.123
 strip(66,3.467,y,z,.043,w+.023,h+.024,.008)
 box(GLASS,3.444,y,z,.005,w,h)
 strip(66,3.492,y,.784,.185,.217,.024)
 cyl(66,3.521,y,.952,.024,.335)
strip(66,3.158,Y,.784,.139,.39,.022)
for i in range(5):
 for j in range(15):box(17,3.105+.025*i,Y-.176+j*.025,.798,.021,.022,.006)
soft(2,3.157,Y+.333,.796,.122,.069,.056,.65)
strip(66,3.32,15.148,1.026,.49,.251,.508,.017)
strip(45,3.066,15.148,1.026,.014,.219,.464)
for z in [.957,1.142]:
 cyl(2,3.051,15.148,z,.088,.015,0)
 surface(7,lambda u,v:(3.04+.004*C(v*2*pi),15.148+(.078+.004*S(v*2*pi))*S(2*pi*u),z+(.078+.004*S(v*2*pi))*C(2*pi*u)),36,7)
 for i in range(7):
  a=i*2*pi/7;bar(2,(3.038,15.148,z),(3.038,15.148+.066*cos(a),z+.066*sin(a)),.008)
cyl(2,3.346,13.373,.794,.082,.026)
bar(2,(3.346,13.373,.801),(3.449,13.34,1.45),.011)
bar(2,(3.449,13.34,1.45),(3.188,13.655,1.64),.011)
bar(32,(3.33,13.485,1.545),(3.188,13.655,1.63),.004)
# Cognac task chair. Five spokes with caster pairs, wrapped seat shell, stitched back.
cx=2.692
for i in range(5):
 a=i*2*pi/5;x=cx+.289*cos(a);y=Y+.289*sin(a)
 bar(17,(cx,Y,.193),(x,y,.089),.019);cyl(17,x,y,.078,.013,.054)
 for s in [-1,1]:cyl(2,x,y+s*.016,.037,.036,.023,1)
cyl(17,cx,Y,.316,.032,.279);cyl(2,cx,Y,.396,.096,.083)
soft(HIDE,cx,Y,.485,.533,.521,.119,.45)
def shell(u,v):
 a=(u-.5)*2;q=(.254-.025*v)*a
 return cx-.26+.088*a*a-.068*v,Y+q,.486+.694*v-.039*a**6
surface(HIDE,shell,26,12,-1)
soft(HIDE,cx-.248,Y,.828,.460,.125,.712,.36,pi/2,-.081,.002)
for v in [.22,.615,.981]:
 welt(69,lambda u:(cx-.184-.064*v-.039*(2*u-1)**6,Y+.447*(u-.5),.489+.667*v+0*u),30,.0027)
for s in [-1,1]:soft(HIDE,cx-.061,Y+s*.243,.574,.415,.063,.20,.51)
