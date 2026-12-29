"""Small-scale details in metres. Only the core furnishings block the walking path."""
def studio_details():
 start=len(pieces)
 # Ribbed blue-grey vase and cherry blossom stems, LV08.
 X,Y=8.805,3.073
 def vessel(u,v):
  a=u*2*pi
  r=.061+.060*np.abs(S(pi*np.clip(v,0,1)**.78))**1.53
  r-=.02*S(pi*v/2)**7
  r+=.0023*C(38*a)*S(pi*v)
  return X+r*C(a),Y+r*S(a),.923+.286*v
 surface(70,vessel,152,34)
 ring(70,X,Y,1.209,.041,.004)
 cyl(2,X,Y,1.175,.044,.006)
 ring(70,X,Y,.926,.06,.004)
 for j in range(7):
  a=2.4*j
  h=.378+.098*sin(1.7*j)
  def node(v):
   return np.array([X+.193*cos(a)*v**1.4+.022*sin(7*v)*v,Y+.27*sin(a)*v**1.5+.029*cos(11*v+a)*v,1.172+h*v])
  for i in range(8):bar(54,node(i/8),node((i+1)/8),.0035-i*.000285)
  for i in range(4):
   p=node(.5+i/8);ang=a+1.63*(-1)**i
   end=p+[.057*cos(ang),.075*sin(ang),.089+.036*sin(j*5+i)]
   bar(54,p,end,.0016)
   for k in range(3):
    q=p+(end-p)*(.53+.22*k)
    for t in range(4):
     def floret(u,v):
      b=t*pi*.5+i+j+.5*(2*u-1);r=.017*v
      return q[0]+r*C(b),q[1]+r*S(b),q[2]+.016*v*v+.003*C(2*pi*u)
     surface(36,floret,4,3)
    cyl(7,*q,.003,.011)
 # Balconies. Leaves have a midrib and bend down at their tips.
 for x,y in [(2.78,-.788),(-1.,1.09),(-1.21,17.655)]:
  ring(40,x,y,.382,.161,.011);cyl(54,x,y,.385,.149,.007)
  for j in range(39):
   t=j*2.399963;h=.157+.219*(.5+.5*cos(j*1.12));L=.10+.22*(1.-h/.415)
   def leaf(u,v):
    a=2*v-1;w=.044*a*S(pi*u);l=L*(.18+.82*u)
    return x+l*cos(t)-w*sin(t),y+l*sin(t)+w*cos(t),.379+h*S(2.07*u)-.062*u**5+.015*abs(a)*S(pi*u)
   surface(30 if j%3 else 38,leaf,10,4)
 # Guest splashback and tap controls, LV12. The lip follows the mirror.
 def crest(u,v):
  a=2*u-1
  h=.089+.148*np.exp(-4.1*a*a)+.008*C(13*a)
  return 10.655,5.91+.642*a,.896+v*h
 surface(46,crest,72,3)
 welt(46,lambda u:crest(u,1+0*u),76,.009)
 for side in (-1,1):
  cyl(3,10.605,5.91+.114*side,.924,.019,.058)
  cyl(3,10.605,5.91+.114*side,.952,.028,.008)
  cyl(3,5.409+.115*side,13.191,.967,.024,.044,1)
  cyl(3,5.409+.115*side,13.219,.967,.021,.015,1)
  # paired handle stands
  cyl(3,10.196,5.91+.144*side,.65,.008,.036,0)
 # Hand soap on the guest counter. LV13.
 lathe(71,10.501,6.391,[(0,.898),(.043,.898),(.052,.908),(.052,1.006),(.046,1.019),(.018,1.029),(.017,1.037)],32)
 cyl(3,10.501,6.391,1.039,.019,.016)
 cyl(2,10.501,6.391,1.056,.007,.021)
 bar(3,(10.505,6.392,1.068),(10.468,6.349,1.068),.005)
 ring(3,10.501,6.391,1.034,.019,.002)
 # Kitchen cabinet reveals. Reveals cast into the stone and separate panels.
 for j in range(5):
  y=1.395+.49*j
  box(2,10.635,y,1.562,.005,.451,.004,.001)
  box(5,10.633,y,1.604,.006,.478,.071,.003)
 for d in (-1,1):
  box(3,8.799,2.47+.744*d,2.061,.214,.011,.008,.003)
 # Polished foot, coloured glass waist and lip of each side table
 for x,h,r in [(1.26,.577,.219),(5.567,.477,.181)]:
  ring(45,x,5.023,h-.011,r-.003,.006)
  ring(3,x,5.023,h-.083,.083,.003)
  ring(45,x,5.023,.048,.149,.005)
 for k in range(start,len(pieces)):
  a,m,g,flags,seed=pieces[k];pieces[k]=(a,m,g,flags&1,seed)
studio_details()
