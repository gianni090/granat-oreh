import os,json,numpy as np,bpy
from pathlib import Path
base=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
cols=json.loads((base/'scene.json').read_text())['pal']
data=np.load(base/'editable.npz')
exec((base/'materials.py').read_text())
for key in sorted(data.keys()):
 if not key.endswith('_v'):continue
 label=key[:-2];section,name=label.split('/')
 c=bpy.data.collections.get(section)
 if c is None:
  c=bpy.data.collections.new(section);sc.collection.children.link(c)
 tag=int(name.split('_')[-1])
 m=bpy.data.materials.get('LV%02d'%tag)
 if not m:
  m=bpy.data.materials.new('LV%02d'%tag)
  color={50:[.4,.066,.11],5:[.527,.63,.684],45:[.03,.12,.25],16:[.095,.19,.3],61:[.80,.594,.552],62:[.197,.267,.367],63:[.608,.334,.171],64:[.845,.684,.621],65:[.045,.065,.09],66:[.151,.134,.125],67:[.226,.176,.141],68:[.885,.815,.743],69:[.377,.212,.109]}.get(tag,cols[tag] if tag<57 else [.92,.86,.784])
  m.diffuse_color=tuple(float(x)**2.2 for x in color)+(0.24 if tag in (20,37,51) else 1.,)
  m.roughness=.28 if tag in (2,3,7,37,45) else .55
  if tag in (2,3,7):m.metallic=.82
  dress(m,tag)
 pts=data[key];faces=data[label+'_f'];center=pts.mean(axis=0)
 mesh=bpy.data.meshes.new(name)
 mesh.vertices.add(len(pts));mesh.vertices.foreach_set('co',(pts-center).ravel())
 mesh.loops.add(faces.size);mesh.loops.foreach_set('vertex_index',faces.ravel())
 mesh.polygons.add(len(faces));mesh.polygons.foreach_set('loop_start',np.arange(0,faces.size,3,dtype='i4'))
 mesh.validate();mesh.update(calc_edges=True);mesh.materials.append(m)
 if tag in (50,1,31,6,33,45,61,62,63):mesh.polygons.foreach_set("use_smooth",np.ones(len(mesh.polygons),dtype=bool))
 ob=bpy.data.objects.new(name,mesh);c.objects.link(ob);ob.location=center;ob["LV_material_id"]=tag
bpy.data.collections['Ceilings'].hide_viewport=True
sc['Readme']='LV119 / Web12. Geometry proxy, metres, -Y down the plan. Show Ceilings for the full assembly. WebGL materials and lighting are in studio/main.frag. See README.md.'
print('objects',len(sc.objects),'faces',sum(len(o.data.polygons) for o in sc.objects))
bpy.ops.wm.save_as_mainfile(filepath=str(base/'LV119_geometry_12.blend'),compress=True)
