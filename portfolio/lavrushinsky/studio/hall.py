# Face coordinates. Local u follows each wall, r measures projection.
def elevation(x,y,axis,sign):
 def detail(m,u,r,z,width,depth,height,b=0,g=0):
  if axis==0:box(m,x+sign*r,y+u,z,depth,width,height,b,g)
  else:box(m,x+u,y+sign*r,z,width,depth,height,b,g)
 return detail
def frame(B,width,base,top,at=0,g=0,tiny=False):
 # beveled bead, broad ogee and fine fillet with a shadow gap
 for inset,pr,d in ([(0,.009,.015),(.023,.007,.008)] if tiny else [(0,.011,.036),(.009,.020,.013),(.037,.009,.009)]):
  W=width-2*inset;h=top-base-2*inset;Z=(base+top)/2
  for s in (-1,1):
   B(8,at+s*W/2,pr/2,Z,d,pr,h+d,0,g)
   B(8,at,pr/2+.00065,Z+s*h/2,W-d,pr,d,0,g)
def opal(x,y):
 # Pierced brass backplate with a pair of fluted glass cylinders
 box(2,x+.026,y,1.687,.038,.086,.406,.008)
 box(3,x+.051,y,1.687,.048,.067,.102,.008)
 for s in [-1,1]:
  z=1.687+s*.141
  cyl(32,x+.075,y,z,.034,.187)
  for a in range(10):
   t=2*pi*a/10
   cyl(55,x+.075+.033*cos(t),y+.033*sin(t),z,.0042,.176)
  for zz,r in [(s*.105,.036),(-s*.089,.037),(s*.118,.022)]:
   cyl(3,x+.075,y,z+zz,r,.022)
def bay(x,y,axis,sign,W,panels,art=False):
 B=elevation(x,y,axis,sign)
 # lit skirting, low recessed dado with a cap moulding
 for z,D,H,m in [(.098,.033,.125,8),(.024,.031,.011,55),(.162,.043,.018,8),(.18,.028,.011,8),(.783,.023,.04,8),(.81,.036,.017,8),(.753,.016,.009,8)]:
  B(m,0,D*.5,z,W,D,H)
 for u,w in panels:
  frame(B,w,.946,2.927,u)
  frame(B,w,.287,.655,u,tiny=True)
 # crown return and fine shadow slot
 B(8,0,.022,3.051,W,.044,.032)
 B(8,0,.032,3.021,W,.064,.012)
bay(7.06,11.86,0,1,3.48,[(-.86,1.43),(.858,1.438)])
bay(6.675,13.6,1,1,.79,[(0,.559)])
bay(6.28,14.61,0,1,2.02,[(0,1.687)])
bay(8.17,13.265,0,-1,3.25,[(.055,2.75)],True)
bay(7.96,15.835,0,-1,1.49,[(0,1.227)])
bay(7.725,16.58,1,-1,.47,[(0,.281)])
bay(6.395,17.17,1,-1,.23,[])
for x,y in [(7.06,11.),(6.28,14.61)]:opal(x,y)
for x,y,L,d in [(6.674,13.616,.84,0),(7.093,17.146,1.67,0),(7.72,16.556,.478,0),(7.475,16.874,.60,1),(8.031,14.915,.252,0),(7.103,13.228,.746,1),(6.314,16.375,1.66,1)]:trim(x,y,L,d)
# Wrapped end of service riser and a walnut portal around master dressing door
box(53,7.471,16.885,1.532,.052,.61,3.064)
box(53,6.395,17.147,1.532,.23,.046,3.064)
for X,Y,axis,w in [(6.985,9.71,0,.82),(6.2,16.125,0,.82),(6.945,17.25,1,.87)]:
 sign=1 if axis==0 else -1
 B=elevation(X+(.084 if not axis else 0),Y-(.083 if axis else 0),axis,sign)
 end=axis==1
 for offset,r,thick,D in [(.043,.011,.085,.033),(.007,.027,.014,.028),(.085,.021,.013,.028)]:
  for side in (-1,1):B(53 if end else 8,(w/2+offset)*side,r,1.214+offset/2,thick,D,2.428+offset)
  B(53 if end else 8,0,r,2.428+offset,w+2*offset+thick,D,thick)
 frame(B,w+.157,2.635,2.925,tiny=True)
 if end:B(53,0,-.003,2.767,w+.18,.022,.614)
 # inner, moving trim follows the sliding leaf
 D=elevation(X+(.026 if not axis else 0),Y-(.026 if axis else 0),axis,sign)
 gid=7 if axis else 3 if Y<11 else 6
 for lo,hi in [(.196,.794),(.858,2.236)]:frame(D,w-.189,lo,hi,g=gid,tiny=True)
