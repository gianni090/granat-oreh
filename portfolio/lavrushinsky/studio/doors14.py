"""Interior joinery, in metres. Pin positions are shared by navigation and both GPU passes."""
hinges=[]
def panel_beads(B,u,w,z0,z1,offset,sign,g=0,large=False):
 # Nested flat, proud bead and inner quirk. Mitred corners abut without overlapping faces.
 rows=[(0,.026,.008,75),(.004,.012,.016,75),(.038,.008,.006,75)] if large else [(0,.032,.003,73),(0,.026,.007,75),(.005,.011,.012,75),(.024,.006,.004,75)]
 for inset,d,r,m in rows:
  span=w-2*inset;h=z1-z0-2*inset;z=(z0+z1)/2
  for s in (-1,1):
   B(m,u+s*span/2,offset+sign*r/2,z,d,r,h+d,0,g)
   B(m,u,offset+sign*r/2,z+s*h/2,span-d,r,d,0,g)

def interior_door(i,n,side,half):
 x,y,dx,dy=doors[i-1]
 axis=0 if dy else 1
 w=abs(dx+dy)+.01
 B=elevation(x,y,axis,1)
 def xy(u,r):return (x+r,y+u) if axis==0 else (x+u,y+r)
 L=w-.055
 leaf=n*(half-.025)
 pin=xy(side*(L/2-.002),n*(half+.002))
 angle=(1 if dy else -1)*n*side*1.562
 hinges.append([*pin,angle,L])
 # Rebate, stops, square lining and return to existing hall casings.
 for s in (-1,1):
  B(72,s*(w/2-.010),0,1.22,.024,half*2+.004,2.44)
  B(75,s*(w/2-.026),n*(half-.055),1.209,.011,.016,2.418)
 B(72,0,0,2.429,w-.044,half*2+.004,.026)
 B(75,0,n*(half-.055),2.413,w-.041,.016,.009)
 for face in [-1,1]:
  if i in (3,6,7) and face==-n:continue
  start=len(pieces)
  for off,d,p in [(.028,.079,.018),(-.004,.012,.026),(.057,.025,.024),(.066,.011,.032)]:
   for s in (-1,1):
    B(75,s*(w/2+off),face*(half+p/2),1.22+off*.5,d,p,2.44+off)
   B(75,0,face*(half+p/2),2.44+off,w+2*off+d,p,d)
  for s in (-1,1):B(75,s*(w/2+.033),face*(half+.018),.096,.088,.036,.192,.002)
  for j in range(start,len(pieces)):
   a,m,g,f,k=pieces[j];pieces[j]=(a,m,g,1,k)
 # Continuous central core, projecting stiles and rails with recessed fields.
 B(72,0,leaf,1.21,L,.033,2.402,.002,i)
 for face in [-1,1]:
  offset=leaf+face*.022
  for s in [-1,1]:B(72,s*(L/2-.045),leaf+face*.019,1.21,.09,.006,2.402,0,i)
  for low,high in [(.009,.17),(.773,.887),(2.263,2.411)]:
   B(72,0,leaf+face*.019,(low+high)/2,L-.18,.006,high-low,0,i)
  for lo,hi in [(.17,.773),(.887,2.263)]:
   panel_beads(B,0,L-.18,lo,hi,offset,face,i)
  u=-side*(L/2-.065)
  for r,d,z,radius,mat in [(.003,.006,1.027,.031,2),(.007,.005,1.027,.028,3),(.029,.044,1.027,.011,3),(.004,.008,.937,.021,3),(.009,.003,.937,.011,2)]:
   cyl(mat,*xy(u,offset+face*r),z,radius,d,axis,i)
  cyl(3,*xy(u+side*.057,offset+face*.051),1.027,.010,.141,1-axis,i)
  for t in [-.008,.118]:cyl(2,*xy(u+side*t,offset+face*.051),1.027,.0107,.003,1-axis,i)
 for z in [.227,1.287,2.184]:
  cyl(3,*pin,z,.008,.103)
  for dz in [-.041,.041]:cyl(2,*pin,z+dz,.0085,.004)
for i,(normal,side,t) in enumerate([(1,-1,.08),(-1,1,.08),(-1,-1,.075),(1,1,.075),(-1,1,.075),(-1,1,.08),(1,-1,.08),(1,1,.08)],1):
 interior_door(i,normal,side,t)

# One flush finish across the original lintel and three living-room wall sections.
def plaster():
 B=elevation(8.17,0,0,-1)
 for lo,hi,z in [(4.87,5.49,0),(5.49,6.20,2.44),(6.20,9.20,0)]:
  B(74,(lo+hi)/2,.002,(3.35+z)/2,hi-lo,.004,3.35-z)
 for lo,hi in [(4.87,5.42),(6.27,9.20)]:
  for z,d,h in [(.075,.023,.144),(.149,.031,.013),(.162,.021,.014),(.174,.016,.007)]:
   B(75,(lo+hi)/2,.004+d/2,z,hi-lo,d,h)
 for center,width in [(5.155,.337),(6.87,.926),(7.932,.926)]:
  panel_beads(B,center,width,.325,2.923,.004,1,large=True)
 panel_beads(B,5.845,.76,2.629,2.923,.004,1,large=True)
plaster()
