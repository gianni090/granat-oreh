# Blender look development. Independent Principled surfaces at world scale.
def dress(m,tag):
 m.use_nodes=True
 nodes=m.node_tree.nodes
 link=m.node_tree.links.new
 core=nodes.get('Principled BSDF')
 core.location=(400,0)
 def put(k,x):
  if k in core.inputs:core.inputs[k].default_value=x
 clr=tuple(m.diffuse_color[:3])+(1.,)
 put('Base Color',clr)
 put('Metallic',m.metallic)
 put('Roughness',m.roughness)
 velvet=tag==50
 fabric=tag in (1,5,6,10,11,12,31,33,39,42,44,49,50,56,61,62,63)
 walnut=tag in (52,53,54,21,22)
 metal=tag in (2,3,7,17)
 if tag in (20,37,45):
  put('Transmission Weight',.95 if tag!=45 else .47)
  put('Roughness',.076)
  put('IOR',1.494)
  if tag!=45:put('Base Color',(.95,.976,.998,1))
  return
 if tag in (32,55):
  put('Emission Color',(1.,.693,.414,1.));put('Emission Strength',3.3)
  return
 if tag in (28,43):
  put('Metallic',.95 if tag==43 else .24)
  put('Roughness',.035 if tag==43 else .132)
  if tag==43:put('Base Color',(.92,.9,.88,1.))
  return
 if fabric:
  put('Sheen Weight',.39 if velvet else .19);put('Sheen Roughness',.52)
  put('Roughness',.77)
 if walnut:
  put('Coat Weight',.19);put('Coat Roughness',.28)
 if metal:
  put('Metallic',.93);put('Roughness',.245);put('Anisotropic IOR Level',.36)
 if not (fabric or walnut or metal or tag in [18,8,46,40]):return
 def node(kind,x,y):
  o=nodes.new('ShaderNode'+kind);o.location=(x,y);return o
 tex=node('TexCoord',-950,0)
 scale=node('VectorMath',-740,0);scale.operation='MULTIPLY'
 scale.inputs[1].default_value=(1,1,.081) if walnut else (1,1,.25) if metal else (1,1,1)
 link(tex.outputs['Object'],scale.inputs[0])
 N=node('TexNoise',-510,0)
 N.inputs['Scale'].default_value=38 if walnut else 432 if fabric else 870 if metal else 185
 N.inputs['Detail'].default_value=4.2
 N.inputs['Distortion'].default_value=.87 if walnut else .14
 link(scale.outputs[0],N.inputs['Vector'])
 R=node('ValToRGB',-252,60)
 for i,t in enumerate(R.color_ramp.elements):
  t.position=.195+.61*i
  f=(.49,1.46) if walnut else (.77,1.22) if fabric else (.94,1.04)
  t.color=tuple(min(1,v*f[i]) for v in clr[:3])+(1.,)
 link(N.outputs[0],R.inputs[0]);link(R.outputs[0],core.inputs['Base Color'])
 B=node('Bump',42,-203);B.inputs['Strength'].default_value=.32 if fabric else .135
 B.inputs['Distance'].default_value=.0011 if fabric else .00038
 link(N.outputs[0],B.inputs['Height']);link(B.outputs[0],core.inputs['Normal'])
