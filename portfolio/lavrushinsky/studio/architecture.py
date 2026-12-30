"""LV119 finished faces (metres). Closed ceiling paths, interrupted skirtings.
Positive XY winding means the left of each run is the interior. All corners,
including the two exterior corners on the way to the foyer, use a common mitre.
"""
def rect(x,y,X,Y):return [(x,y),(X,y),(X,Y),(x,Y)]

# Includes the whole passage. No invented beam across an open room.
salon=[(0,0),(10.75,0),(10.75,4.87),(8.17,4.87),(8.17,9.20),
       (10.17,9.20),(10.17,11.64),(8.17,11.64),(8.17,14.89),
       (7.96,14.89),(7.96,16.58),(7.49,16.58),(7.49,17.17),
       (6.28,17.17),(6.28,13.60),(7.06,13.60),(7.06,8.45),(0,8.45)]
# Slight setback for curtain pockets, existing wall treatments and cabinetry.
ceil_main=salon.copy()
ceil_main[0:3]=[(.146,.10),(10.734,.10),(10.734,4.87)]
# The two projecting TV walls and the headboard have their own finished depths.
ceil_main[-2:]=[(7.06,8.279),(.146,8.279)]
shells={
 1:salon,2:rect(8.33,5.03,10.75,6.86),
 3:[(8.33,7.02),(10.75,7.02),(10.75,7.79),(9.92,7.79),(9.92,9.04),(8.33,9.04)],
 6:rect(0,8.62,3.7,12.82),7:rect(3.86,8.62,6.91,10.83),
 8:rect(3.86,10.98,6.91,12.82),9:rect(0,12.98,3.7,17.17),
 10:rect(3.86,14.93,6.12,17.17),11:rect(3.86,12.98,6.12,14.78),
 12:rect(0,17.33,4.51,21.92),
 13:[(4.68,17.33),(7.49,17.33),(7.49,18.07),(7.96,18.07),(7.96,19.54),(4.68,19.54)],
 14:rect(4.68,19.70,7.96,21.92)
}
upper={**shells,1:ceil_main,2:rect(8.33,5.059,10.706,6.822),6:rect(.141,8.62,3.7,12.82),
       9:rect(.141,12.98,3.7,17.17),12:rect(.142,17.418,4.51,21.824)}
lower={**shells,2:rect(8.33,5.088,10.681,6.795),14:rect(4.68,19.70,7.931,21.891)}
for table in (upper,lower):
 table[8]=rect(3.897,10.98,6.91,12.787)
 table[11]=rect(3.897,13.013,6.12,14.78)
 table[14]=rect(4.68,19.70,7.931,21.891)
# Drop, projection, surface of arriving strip. A stepped cavetto, bead,
# plaster frieze, ogee and fillet. The last horizontal lip meets the ceiling.
def crown(zone):
 if zone in (3,7,8,10,11,13,14):
  return [(3.218,-.004,75),(3.218,.026,75),(3.224,.035,75),(3.233,.035,75),
          (3.238,.024,77),(3.248,.024,76),(3.259,.029,76),(3.277,.044,76),
          (3.286,.062,75),(3.305,.086,75),(3.313,.098,76),(3.325,.098,75),
          (3.328,.09,77),(3.34,.09,77),(3.34,.112,75),(3.353,.112,75)]
 return [(3.069,-.005,75),(3.069,.043,75),(3.073,.051,76),(3.081,.059,75),
         (3.090,.059,75),(3.094,.053,77),(3.099,.053,77),(3.099,.086,76),
         (3.105,.093,75),(3.114,.093,75),(3.120,.083,76),(3.120,.077,77),
         (3.292,.077,59 if zone==12 else 58),(3.298,.091,75),(3.307,.092,76),
         (3.312,.103,76),(3.321,.122,75),(3.325,.139,75),(3.334,.139,75),
         (3.336,.129,77),(3.341,.129,77),(3.341,.161,75),(3.352,.161,75)]
def foot(zone):
 if zone in (8,11,14):
  return [(-.002,.015,79),(.005,.015,77),(.008,.019,79),(.099,.019,79),(.105,.014,79),(.107,-.003,79)]
 if zone in (3,7,10,13):
  return [(-.002,.014,54),(.007,.014,2),(.01,.022,2),(.093,.022,53),(.098,.019,53),(.099,-.003,53)]
 return [(-.002,.015,76),(.007,.015,77),(.009,.027,77),(.015,.031,76),
         (.022,.031,75),(.026,.026,76),(.121,.026,76),(.126,.024,76),
         (.127,.021,77),(.131,.021,77),(.132,.031,75),(.137,.034,75),
         (.144,.034,75),(.149,.03,76),(.152,.022,76),(.157,.017,76),
         (.164,.016,75),(.168,.014,75),(.172,-.003,75)]
# Intersect the actual door casings, the three open portals, windows and
# fixed millwork. These coordinates refer to the untrimmed plane of the wall.
gaps=[(int(bool(dx)),y if dx else x,(x if dx else y)-abs(dx+dy)*.5-.076,
       (x if dx else y)+abs(dx+dy)*.5+.076) for x,y,dx,dy in doors[:8]]
gaps.extend([(0,3.78,9.30,10.12),(0,3.78,15.71,16.54),(0,4.595,18.06,18.92),
             (0,10.17,10.449,11.67),(0,10.75,.39,4.87),
             (0,0,0,2.45),(0,0,5.35,8.45),(0,0,9.55,12.65),
             (0,0,14.05,17.15),(0,0,18.25,21.25),(1,0,0,3.55),
             (1,0,4.95,7.15),(1,0,8.55,10.75)])
def segments(poly):
 points=np.asarray(poly,dtype=float)
 vec=np.roll(points,-1,axis=0)-points
 length=np.linalg.norm(vec,axis=1);t=vec/length[:,None]
 normal=np.stack([-t[:,1],t[:,0]],1)
 mitres=normal+np.roll(normal,1,axis=0)
 assert np.allclose((mitres*normal).sum(axis=1),1)
 for i,p in enumerate(points):
  yield p,t[i],normal[i],mitres[i],mitres[(i+1)%len(t)],length[i]
def visible_runs(p,t,n,L):
 axis=int(abs(n[1])>.5);u=1-axis;runs=[(0.,L)]
 for a,c,A,B in gaps:
  if a!=axis or abs(c-p[a])>.113:continue
  start,end=sorted(((A-p[u])*t[u],(B-p[u])*t[u]))
  temp=[]
  for b,e in runs:
   if b<start:temp.append((b,min(start,e)))
   if e>end:temp.append((max(b,end),e))
  runs=temp
 return [(a,b) for a,b in runs if b-a>.024]
def mill(poly,profile,base=False):
 count=0
 for p,t,n,left,right,L in segments(poly):
  for start,end in (visible_runs(p,t,n,L) if base else [(0.,L)]):
   count+=1
   A,B=p+t*start,p+t*end
   v=left if start==0 else n
   w=right if end==L else n
   grouped={}
   def face(m,a,b,c,d,normal):
    buf=grouped.setdefault(m,[])
    for xyz in (a,b,c,a,c,d):buf.append((*xyz,*normal))
   for (z,d,_),(Z,D,mat) in zip(profile,profile[1:]):
    def pt(x,v,h,d):return (*np.round(x+v*d,6),h)
    normal=np.array([*(n*(Z-z)),d-D]);normal/=np.linalg.norm(normal)
    a,b,c,f=pt(A,v,z,d),pt(B,w,z,d),pt(B,w,Z,D),pt(A,v,Z,D)
    assert np.dot(np.subtract(b,a)[:2],t)>-.00001,(A,B,d)
    face(mat,a,b,c,f,normal)
    if base and Z>z:
     if start>0:face(mat,a,f,pt(A,v,Z,-.001),pt(A,v,z,-.001),(*(-t),0))
     if end<L:face(mat,b,c,pt(B,w,Z,-.001),pt(B,w,z,-.001),(*t,0))
   for mat,mesh in grouped.items():obj(mesh,mat,flags=0 if base else 1)
 return count

def build_finishes():
 count=0;total=0
 for zone in shells:
  total+=mill(upper[zone],crown(zone))
  count+=mill(lower[zone],foot(zone),True)
 print('Closed crown contours',len(upper),'segments',total,'skirting runs',count)
 # Back the overhangs with flush soffits. The exposed edges of the sweeps
 # are 2 mm in front of their backing, without coincident polygons.
 for x,y,X,Y in [(.143,8.281,7.06,8.451),(.14,17.328,4.51,17.416),
                 (.14,21.826,4.51,21.922)]:
  bounds(75,x,y,X,Y,3.070,3.349)
 # Recessed plinth of the wall panelling, below the walnut and stone.
 bounds(53,.603,17.341,4.017,17.403,-.001,.031)
 bounds(53,.655,8.33,6.065,8.446,-.001,.074)
 # Continuous plaster returns to the curtain tracks.
 for y,Y,x in [(.093,8.28,.146),(8.62,12.82,.141),(12.98,17.17,.141),(17.413,21.828,.142)]:
  bounds(75,-.021,y,x-.002,Y,3.205,3.349)
 bounds(75,.143,-.016,10.736,.098,3.207,3.349)
 bounds(75,10.735,.095,11.37,4.87,3.142,3.349)
 bounds(75,10.574,1.868,10.742,3.02,3.06,3.334)
 # Fine ceiling line inside the coved bedrooms, inset from the ornament.
 for room in (2,6,9,12):
  poly=upper[room]
  x,y=poly[0];X,Y=poly[2]
  inset=.296 if room!=2 else .25
  mill(rect(x+inset,y+inset,X-inset,Y-inset),
       [(3.352,0,76),(3.336,0,76),(3.331,.007,75),(3.331,.02,75),
        (3.336,.024,76),(3.343,.028,76),(3.343,.041,77),(3.351,.041,76)])
 # End panels on each side of the open entrance to the main room.
 for x,y,axis,side,w in [(7.06,8.829,0,1,.494),(6.485,8.45,1,-1,.826),
                         (8.625,9.20,1,1,.55)]:
  panel_beads(elevation(x,y,axis,side),0,w,.327,2.928,0,1,large=True)
 # Refine the blind pilasters either side of the two glazed banks.
 for y,w in [(3.9,1.81),(9.085,.658),(13.51,.748),(17.798,.555),(21.583,.402)]:
  panel_beads(elevation(0,y,0,1),0,w,.332,2.916,0,1,large=True)
 # Slender stone and brass transition, stopped at the jambs. No raised sill.
 for i in [0,3,4,7]:
  x,y,dx,dy=doors[i];L=abs(dx+dy)-.047
  elevation(x,y,0 if dy else 1,1)(3,0,.0012,.0014,L,.009,.0026)
 # Ceiling escutcheons around existing downlights, with a dark baffle.
 for x,y in spots:
  cyl(75,x,y,3.341,.091,.016);cyl(2,x,y,3.325,.071,.016)
  cyl(3,x,y,3.313,.064,.006);cyl(2,x,y,3.309,.06,.005)
build_finishes()
