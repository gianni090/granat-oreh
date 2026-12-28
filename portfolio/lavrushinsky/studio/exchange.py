"""Reopen the generated Web 12 proxy in Blender and export a Z-up FBX for Max."""
import bpy, numpy as np
from pathlib import Path
src=Path(__file__).resolve().parent
sc=bpy.context.scene
assert sc.unit_settings.system=='METRIC' and sc.unit_settings.scale_length==1
assert sc['Readme'].startswith('LV119 / Web12')
bpy.data.collections['Ceilings'].hide_viewport=False
def points(ob):
 a=np.empty(3*len(ob.data.vertices),np.float32)
 ob.data.vertices.foreach_get("co",a)
 mat=np.asarray(ob.matrix_world)
 return a.reshape(-1,3)@mat[:3,:3].T+mat[:3,3]
assert all(np.isfinite(points(o)).all() for o in sc.objects)
v=points(sc.objects['Walls_18'])*1000
for axis,target in [(0,11370),(0,7960),(1,-21920),(2,3350)]:
 for t in (0,target):
  assert np.min(np.abs(v[:,axis]-t))<.5,(axis,t)
 print('Wall control / mm',axis,target)
assert len([o for o in bpy.data.collections['Doors'].objects if o.name.startswith('0')])>=8
print('Web 12',len(sc.objects),sum(len(o.data.polygons) for o in sc.objects))
bpy.ops.export_scene.fbx(filepath=str(src/'LV119_Web12.fbx'),object_types={'MESH'},
  use_selection=False,axis_forward='-Y',axis_up='Z',apply_unit_scale=True,
  apply_scale_options='FBX_SCALE_UNITS',bake_anim=False,add_leaf_bones=False)
