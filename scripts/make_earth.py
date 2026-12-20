import json,math,struct
N,M=48,96;P=[];C=[];I=[]
for i in range(N+1):
    a=math.pi*i/N
    for j in range(M+1):
        b=2*math.pi*j/M
        x,y,z=math.sin(a)*math.cos(b),math.cos(a),math.sin(a)*math.sin(b)
        P+=[x,y,z]
        land=math.sin(3*x+1)+math.sin(4*y+2*z)+math.sin(5*z-x)>0.8
        C+=[1,1,1] if abs(y)>0.9 else [0.1,0.4,0.12] if land else [0.02,0.12,0.5]
for i in range(N):
    for j in range(M):
        p=i*(M+1)+j;q=p+M+1
        I+=[p,p+1,q,p+1,q+1,q]
parts=[struct.pack(f'<{len(P)}f',*P),struct.pack(f'<{len(C)}f',*C),struct.pack(f'<{len(I)}H',*I)]
views=[];o=0
for d in parts:
    views.append({"buffer":0,"byteOffset":o,"byteLength":len(d)});o+=len(d)
n=len(P)//3
g={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],
"meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":0,"COLOR_0":1},"indices":2}]}],
"accessors":[{"bufferView":0,"componentType":5126,"count":n,"type":"VEC3","min":[-1,-1,-1],"max":[1,1,1]},{"bufferView":1,"componentType":5126,"count":n,"type":"VEC3"},{"bufferView":2,"componentType":5123,"count":len(I),"type":"SCALAR"}],
"bufferViews":views,"buffers":[{"byteLength":o}]}
j=json.dumps(g).encode();j+=b' '*(-len(j)%4);b=b''.join(parts);b+=b'\0'*(-len(b)%4)
open('frontend/public/models/earth.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b)
