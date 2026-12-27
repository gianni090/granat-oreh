from pathlib import Path
import hashlib
f=Path('LV119_geometry_10.blend')
a=f.read_bytes();s=7700000
for i in range(0,len(a),s):Path('blender/LV119.blend.part%02d'%(i//s)).write_bytes(a[i:i+s])
Path('blender/checksum.sha256').write_text(hashlib.sha256(a).hexdigest()+'  '+f.name+'\n')
