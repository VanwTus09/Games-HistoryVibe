"""Bake short-range, bind-pose ambient occlusion in the source GLB vertex order.
Run with Blender 4.5 in background mode. No scene imports or mesh re-indexing.
"""
import json
import struct
from math import pi, sin, cos, sqrt
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

folder = Path(__file__).resolve().parents[1] / "public" / "models"
data = (folder / 'CasualMan.glb').read_bytes()
length = struct.unpack_from('<I', data, 12)[0]
doc = json.loads(data[20:20+length])
primitive = doc["meshes"][0]["primitives"][0]


def read(index, fmt):
    attribute = doc['accessors'][index]
    view = doc['bufferViews'][attribute['bufferView']]
    start = length+28+view.get('byteOffset',0)+attribute.get('byteOffset',0)
    step = view.get('byteStride',struct.calcsize(fmt))
    return [struct.unpack_from(fmt,data,start+i*step) for i in range(attribute['count'])]


assert doc['accessors'][primitive['indices']]['componentType'] == 5123
xyz = [Vector(v) for v in read(primitive['attributes']['POSITION'],'<fff')]
normals = [Vector(v).normalized() for v in read(primitive['attributes']['NORMAL'],'<fff')]
indices = [x for x, in read(primitive['indices'],'<H')]
tree = BVHTree.FromPolygons(xyz, list(zip(*[iter(indices)]*3)), all_triangles=True)
samples = 48
rays = []
for i in range(samples):
    angle, r = pi*(3-sqrt(5))*i, sqrt((i+.5)/samples)
    rays.append(Vector((cos(angle)*r,sin(angle)*r,sqrt(1-r*r))))
output = bytearray()
for p, n in zip(xyz, normals):
    origin = p+n*.0025
    rotation = Vector((0,0,1)).rotation_difference(n)
    amount = 0
    for v in rays:
        d = tree.ray_cast(origin,rotation@v,.135)[3]
        if d is not None:
            amount += 1-d/.135
    output.append(round(255*(1-.75*amount/samples)))
(folder / 'CasualMan.ao').write_bytes(output)
print('AO baked',len(output),min(output),max(output))
