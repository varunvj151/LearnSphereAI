import json
import struct
from pathlib import Path

glb_path = Path("frontend/public/models/human-heart.glb")
with glb_path.open("rb") as f:
    magic, ver, length = struct.unpack("<III", f.read(12))
    clen, ctype = struct.unpack("<II", f.read(8))
    data = json.loads(f.read(clen).decode("utf-8"))

print(f"GLB magic={hex(magic)} version={ver} bytes={length:,} ({length/1024/1024:.2f} MB)")
print("Asset:", json.dumps(data.get("asset", {}), indent=2))
nodes = data.get("nodes", [])
meshes = data.get("meshes", [])
mats = data.get("materials", [])
print(f"Nodes: {len(nodes)}, Meshes: {len(meshes)}, Materials: {len(mats)}")
print("\n--- NODES ---")
total_tris = 0
for i, n in enumerate(nodes):
    name = n.get("name", "")
    if "mesh" in n:
        m = meshes[n["mesh"]]
        tris = 0
        for p in m.get("primitives", []):
            idx_acc = p.get("indices")
            if idx_acc is not None:
                tris += data["accessors"][idx_acc]["count"] // 3
        total_tris += tris
        print(f"  [MESH] node[{i:2d}] name={name!r:48s} mesh={m.get('name', '')!r:48s} tris={tris:,}")
    else:
        print(f"  [GRP ] node[{i:2d}] name={name!r:48s} children={n.get('children', [])}")
print(f"\nTotal triangles: {total_tris:,}")
print("\n--- MATERIALS ---")
for i, mat in enumerate(mats):
    pbr = mat.get("pbrMetallicRoughness", {})
    print(f"  mat[{i:2d}] name={mat.get('name','')!r:40s} baseColor={pbr.get('baseColorFactor')}")
