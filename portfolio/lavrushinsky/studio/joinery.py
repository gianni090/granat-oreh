# Upholstered tub chairs aligned to the slab. Curved backs with vertical channels.
def chair(x,y,a):
 def pos(dx,dy,z):
  return x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a),z
 for sx in (-1,1):
  for sy in (-1,1):
   p=pos(sx*.211,sy*.192,.006);q=pos(sx*.205,sy*.188,.072)
   bar(3,p,q,.012);bar(2,q,pos(sx*.153,sy*.134,.447),.0145)
 soft(50,x,y,.448,.549,.504,.124,.58,a)
 welt(50,lambda u:pos(.261*powabs(C(2*pi*u),.58),.239*powabs(S(2*pi*u),.58),.485+0*u),48)
 def back(u,v):
  t=(u-.5)*3.54
  b=v*2*pi
  k=powabs(S(b),.39);z=.434+(.31+.105*C(t))*(k+.99)*.5
  r=.25+.032*k+.043*powabs(C(b),.35)-.0095*powabs(.5+.5*C(2*pi*u*25),3.1)*powabs(C(b),.66)
  return pos(S(t)*r,-C(t)*r,z)
 surface(50,back,150,20)
 welt(50,lambda u:back(u,.25+0*u),100,.0035)
 for j in (0,1):
  t=(j-.5)*3.54
  soft(50,*pos(S(t)*.249,-C(t)*.249,.577),.107,.092,.289,.55,a-.183*sin(t),-.12)
for x in [2.841,3.695,4.549]:
 chair(x,1.34,0);chair(x,2.88,pi)
chair(1.94,2.11,-pi/2);chair(5.45,2.11,pi/2)
# Curved column with a bronze foot
box(53,6.75,5.17,1.696,.671,.675,3.283,.167)
box(3,6.75,5.17,.061,.676,.677,.122,.056)
# Coved ceiling, continuous annular relief and restrained light slot
def cove(u,v):
 t=u*2*pi;r=1.+v*.086
 return 3.36+2.608*r*C(t),5.92+1.934*r*S(t),3.321-.157*v
surface(57,cove,192,6)
for r,z,th,m in [(.889,3.346,.019,8),(.921,3.341,.021,8),(.956,3.324,.018,55),(.97,3.303,.032,8),(.995,3.302,.022,8),(1.084,3.157,.022,8),(1.103,3.164,.018,8),(1.116,3.178,.026,8)]:
 ring(m,3.36,5.92,z,r,th*.52,2.608,1.934)
# Straight cornices. The strips are carried on profiled projecting geometry.
def trim(x,y,L,dir,mat=58):
 def band(m,z,h,d,offset):
  box(m,x+(0 if dir==0 else offset),y+(offset if dir==0 else 0),z,L if dir==0 else d,d if dir==0 else L,h,.003)
 band(mat,3.207,.182,.194,0)
 for z,h,w in [(3.104,.029,.212),(3.081,.017,.19),(3.306,.021,.232),(3.327,.025,.286),(3.345,.012,.338)]:band(8,z,h,w,0)
for x,y,L,d in [(5.43,.17,10.48,0),(.206,4.31,8.26,1),(3.625,8.40,6.85,0),(7.063,6.625,3.55,1),(8.929,4.887,3.69,0),(10.667,2.457,4.69,1)]:
 trim(x,y,L,d,58)
for x,y,L,d in [(9.141,11.563,2.001,0),(9.113,9.239,2.018,0),(10.115,10.393,2.335,1),(8.135,13.199,3.285,1),(7.908,16.01,2.23,1),(7.126,11.41,2.87,1),(6.314,14.58,2.71,1)]:trim(x,y,L,d)
for x,y,L,d in [(2.287,21.763,4.308,0),(2.294,17.402,4.338,0),(4.459,19.561,4.33,1),(.141,19.561,4.33,1)]:trim(x,y,L,d,59)
box(60,10.553,2.444,3.185,.047,1.157,.285,.007)
for inset in [.0,.055,.074]:
 for y in [.551+inset,4.358-inset]:
  box(8,8.76,y,3.338,3.18-inset*2,.021,.024,.004)
 for x in [7.174+inset,10.349-inset]:
  box(8,x,2.455,3.338,.023,3.806-inset*2,.024,.004)
# Kitchen plaster panels
for x,w in [(8.97,.992),(10.075,.967)]:
 for u in [0,.038]:
  for side in (-1,1):
   box(8,x+side*(w*.5-u),4.794,1.652,.022,.035,2.503-2*u,.005)
   box(8,x,4.794,1.652+side*(1.25-u),w-2*u,.035,.022,.005)
