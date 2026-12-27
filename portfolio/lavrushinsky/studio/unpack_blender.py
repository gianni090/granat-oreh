"""Reassemble the optional, editable Blender proxy. No pip dependencies."""
import hashlib
from pathlib import Path
src=Path(__file__).resolve().parent/'blender'
out=src.parent/'LV119_geometry_10.blend'
sha=(src/'checksum.sha256').read_text().split()[0]
data=b''.join(p.read_bytes() for p in sorted(src.glob('LV119.blend.part*')))
if hashlib.sha256(data).hexdigest()!=sha:raise SystemExit('Incomplete Blender parts. Download the whole studio/blender folder.')
if out.exists() and out.read_bytes()!=data:raise SystemExit('Keep your edited .blend. Move it before unpacking another copy.')
out.write_bytes(data)
print('SHA256 OK',out)
