# The two cut faces share a pinched seam. Short tapered puckers radiate inward
# from individual tension points. Reuse coordinates on the edging and welting.
def tailored(m,x,y,h,w,H,d,yaw,roll,lean,direction,seed,bed=False):
 rng=np.random.default_rng(seed)
 folds=[(j,k+rng.uniform(-.082,.082),rng.uniform(-.62,.62),rng.uniform(.064,.094),rng.uniform(.22,.62),rng.uniform(.008,.025))
        for j in range(4) for k in (-.81,-.56,-.27,.26,.56,.81)]
 def shape(u,v,side):
  a=u*2-1;b=v*2-1
  X=w*.5*(a*(.94+.064*b**6)-.043*a**9*b**10)
  Z=H*.5*(b*(.922+.078*a**6)-.041*b**9*a**10)
  t=seed*.516
  Z+=.008*S(5*a+t)*b**4-.017*(b+.9)*np.exp(-((a+.15*S(t))/.24)**2)*b**4
  X+=.005*C(7*b+t)*a**4
  p=np.maximum(0,(1.-a*a)*(1.-b*b))
  loft=d*(p+.00004)**.435
  for j,k,s,sigma,falloff,amp in folds:
   dist=[1+a,1-a,1+b,1-b][j]
   cross=(a if j>1 else b)-k-s*dist
   q=cross/(sigma*(.64+1.5*dist))
   loft-=(.49 if bed else .69)*amp*(1.-1.48*q*q)*np.exp(-q*q-(dist/falloff)**2)*np.minimum(1.,dist*7.)
  loft+=.004*S(a*7+b*4+t)*S(7*b+t)*p
  D=side*loft+lean*b+.009*C(6*a+t)*b**6+.009*S(5*b-t)*a**6
  # bottom compresses on the seat, allow a little penetration for contact
  z=h+np.maximum(-.46*H,Z+roll*X)
  return x+X*cos(yaw)-D*sin(yaw),y+direction*(D*cos(yaw)+X*sin(yaw)),z
 for side in (-1,1):
  surface(m,lambda u,v:shape(u,v,side),32 if bed else 54,26 if bed else 48,-side*direction)
 for j in range(4):
  def seam(u,v):
   a,b=[(u*0,u),(1+u*0,u),(u,u*0),(u,1+u*0)][j]
   X,Y,Z=shape(a,b,0)
   t=v*2*pi;q=(.004 if bed else .0033)*S(t)
   return X+(q if j<2 else 0),Y+.007*C(t),Z+(q if j>=2 else 0)
  surface(m,seam,28 if bed else 48,8)
for args in [(50,2.447,4.935,.649,.569,.494,.115,.216,-.17,-.109,1,13),
             (50,4.153,4.894,.682,.565,.566,.124,-.208,.105,-.095,1,17),
             (1,4.645,5.002,.648,.501,.481,.105,-.15,-.18,-.106,1,11)]:
 tailored(*args)
for i,(l,g,name,m,lo,hi) in enumerate(parts):
 if g in (52,53,55,56):continue
 if 'pillow' not in name.lower() and name!='Velvet cushion':continue
 x,y,z=(np.array(lo)+hi)*.5
 w,d,h=np.array(hi)-lo
 front=g==55
 tailored(m,x,y-.02 if front else y+.02,z-(.075 if m==31 else .008),w,h,d*.396,.034*sin(i),.046*cos(i),-.095,1 if front else -1,i,True)
