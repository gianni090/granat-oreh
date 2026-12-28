"""Generate Blender proxy from the very same object list, in metres. Call with python editable.py after build.py --mesh."""
from pathlib import Path
import numpy as np,json,subprocess
from collections import defaultdict
scene=Path("geometry.py").read_text().split("# Combine indexed surfaces")[0]
exec(scene)
groups=defaultdict(list)
for a,mat,gid,flags,seed in pieces:
 x,y,z=a[:,:3].mean(axis=0)
 if gid==18:
  a=a.copy();a[:,:2]+=[-.197,-1.047]
 if gid>=15:label='Girl/'+{15:'Flap',16:'Stays',17:'Laptop',18:'Ottoman'}[gid]
 elif gid:label=f"Doors/{gid:02d}"
 elif 57<=mat<=60:label="Ceilings/Relief_"+str(mat)
 elif z>3.055:label="Ceilings/Cornice" if mat!=4 else "Ceilings/Slab"
 elif z<.015:label="Architecture/Floor"
 elif 4.26<y<5.693 and 1<x<5.8 and z<1.23 and mat in [3,50,45,1]:
  label='Living/Sofa' if mat!=45 else 'Living/Side_table_'+str(int(x))
 elif 5.85<y<7.12 and 2.1<x<4.64 and z<.45 and mat in [52,53]:label='Living/Coffee_table'
 elif 5.61<y<7.22 and 2.04<x<4.76 and z>1.92:label='Living/Pendant'
 elif y<3.54 and x>1.45 and x<5.84 and z<1.42:
  label='Dining/Chair_'+str(round(x))+'_'+('north' if y<2.11 else 'south') if mat in (2,50) else 'Dining/Table'
 elif y<4.86 and x>7.065:label='Kitchen/'+('Island' if 8.27<x<9.43 and z<1.344 else 'Stools' if 7.59<x<8.27 and z<1.21 else 'Pendant' if 8.5<x<9.45 and z>1.91 else 'Joinery')
 elif y>17.25:label='Suite/'+('Bedroom' if x<4.6 else 'Bathroom' if y>19.65 else 'Wardrobe')
 elif y<8.53:label='Living/Media' if 8.04<y and x<6.35 else 'Living/Surround' if x<8.25 else 'Entrance/WC' if y<6.94 else 'Entrance/Closet'
 elif x>6.97 or (6.24<x<8.19 and 13.57<y<17.27 and mat in (8,32,55,3)):label='Entrance/Hall'
 else:label=('Girl/' if y<12.91 else 'Boy/')+('Bedroom' if x<3.78 else 'Services')
 if np.ptp(a[:,2])>2.95 and mat in [18,9,20]:label="Architecture/Walls"
 groups[label+'_'+str(mat).zfill(2)].append(a)
groups2={}
for name,arr in groups.items():
 pts=np.vstack(arr)[:,:3].copy();pts[:,1]*=-1
 v,i=np.unique(pts,axis=0,return_inverse=True)
 f=i.reshape(-1,3)[:,::-1]
 ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])
 groups2[name+'_v']=v;groups2[name+'_f']=f[ok].astype('i4')
np.savez('editable.npz',**groups2)
subprocess.run(['blender','-b','--factory-startup','--python-exit-code','2','--python','blender_export.py'],check=True)
