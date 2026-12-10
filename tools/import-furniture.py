"""Import CC0 source meshes at build time. Output small independent cached archive."""
import base64, gzip, io, json, pathlib, struct, tempfile, urllib.request
import numpy as np
import trimesh
from PIL import Image
UA='HOST-PvP asset importer/34.13'
SOURCES={'chair':'SchoolChair_01','chair_dine':'SchoolChair_01','sofa':'sofa_03','table_low':'industrial_coffee_table','externalNotebookV34':'binder_notebook'}
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':UA})
    with urllib.request.urlopen(req,timeout=45) as r: return r.read()
blob=bytearray(); images=[]; models={}; cache={}; image_cache={}
def store(a):
    raw=a.tobytes(); ref=[len(blob),len(raw)];blob.extend(raw);return ref
def texture(im):
    if im is None:return -1
    im=im.convert('RGB');im.thumbnail((512,512),Image.Resampling.LANCZOS)
    out=io.BytesIO();im.save(out,format='JPEG',quality=82,optimize=True);raw=out.getvalue()
    import hashlib
    k=hashlib.sha256(raw).hexdigest()
    if k not in image_cache:image_cache[k]=len(images);images.append('data:image/jpeg;base64,'+base64.b64encode(raw).decode())
    return image_cache[k]
def download(asset):
    with tempfile.TemporaryDirectory() as tmp:
        p=pathlib.Path(tmp); meta=json.loads(get('https://api.polyhaven.com/files/'+asset))
        f=meta['gltf']['1k']['gltf']; main=p/'model.gltf';main.write_bytes(get(f['url']))
        for name,info in f.get('include',{}).items():
            dest=(p/name).resolve()
            if not dest.is_relative_to(p.resolve()):raise ValueError('invalid asset path')
            dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(get(info['url']))
        scene=trimesh.load(main,force='scene',process=False)
        meshes=[]
        for node in scene.graph.nodes_geometry:
            mat,geom=scene.graph[node];m=scene.geometry[geom].copy();m.apply_transform(mat);meshes.append(m)
        return meshes
for key,id in SOURCES.items():
    if id not in cache:cache[id]=download(id)
    meshes=[m.copy() for m in cache[id]]
    pts=np.concatenate([m.vertices for m in meshes]);lo=pts.min(0);hi=pts.max(0);ext=hi-lo
    # glTF is Y-up. Orient seating's raised back toward -Z, facing +Z.
    if key in ('chair','chair_dine','sofa'):
        upper=pts[pts[:,1]>lo[1]+ext[1]*.78]
        if len(upper) and np.mean(upper[:,2])>(lo[2]+hi[2])*.5:
            for m in meshes:m.apply_transform(np.diag([-1,1,-1,1]))
            pts=np.concatenate([m.vertices for m in meshes]);lo=pts.min(0);hi=pts.max(0);ext=hi-lo
    parts=[];count=0
    for m in meshes:
        if not len(m.faces):continue
        v=(m.vertices-lo)/np.maximum(ext,1e-6)
        normal=np.array(m.vertex_normals)*ext
        normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-8)
        uv=getattr(m.visual,'uv',None);uv=np.zeros((len(v),2)) if uv is None else np.array(uv);uv[:,1]=1-uv[:,1]
        mat=getattr(m.visual,'material',None);im=getattr(mat,'baseColorTexture',None)
        if im is None:im=getattr(mat,'image',None)
        tex=texture(im)
        color=getattr(mat,'baseColorFactor',None)
        if color is None:color=getattr(mat,'diffuse',None)
        color=np.array(color if color is not None else [230,230,230,255],dtype=float).reshape(-1)
        if np.max(color)>1:color/=255
        if len(color)==3:color=np.append(color,1)
        color=np.clip(color[:4]*[.73,.77,.80,1],0,1)
        rough=getattr(mat,'roughnessFactor',None);metal=getattr(mat,'metallicFactor',None)
        parts.append({'v':store(np.concatenate([v,normal,uv],axis=1).astype('<f4')),'i':store(np.array(m.faces,dtype='<u4')),'tex':tex,'color':color.tolist(),'rough':float(.7 if rough is None else rough),'metal':float(.15 if metal is None else metal)})
        count+=len(m.faces)
    if not parts or count>60000:raise ValueError(f'{id}: unexpected triangle count {count}')
    models[key]={'parts':parts,'source':id,'triangles':count};print(key,id,count,flush=True)
meta=json.dumps({'images':images,'models':models},separators=(',',':')).encode()
out=gzip.compress(struct.pack('<I',len(meta))+meta+blob,compresslevel=9,mtime=0)
if len(out)>6_000_000:raise ValueError('external asset budget exceeded: '+str(len(out)))
pathlib.Path('src-v34/assets/external-models.bin').write_bytes(out)
print('External model archive bytes:',len(out),flush=True)
