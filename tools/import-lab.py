"""Import CC0 source meshes at build time. Output small independent cached archive."""
import base64, gzip, io, json, pathlib, struct, tempfile, urllib.request
import numpy as np
import trimesh
from PIL import Image
UA='Mozilla/5.0 (compatible; HOST-PvP asset importer/34.14)'
SOURCES=json.loads(pathlib.Path('tools/lab-sources.json').read_text())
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
def download_poly(asset):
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

from html.parser import HTMLParser
from urllib.parse import urljoin
import concurrent.futures, re
class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[];self.view=[];self.current=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='model-viewer' and a.get('src'):self.view.append(a['src'])
        if tag=='a' and a.get('href'):self.current=[a['href'],'']
    def handle_data(self,data):
        if self.current:self.current[1]+=data
    def handle_endtag(self,tag):
        if tag=='a' and self.current:self.links.append(self.current);self.current=None
def load_source(info):
    if info['site']=='poly': return download_poly(info['id'])
    page=info['page']; raw=get(page).decode('utf-8',errors='replace'); parser=Links();parser.feed(raw)
    if 'CC0' not in raw and 'cc0' not in raw:raise ValueError('CC0 not found')
    if info['site']=='mint':
        urls=parser.view or re.findall(r'https://cdn\.mint\.gg/owned-artifacts/[a-f0-9]{64}',raw)
    else:
        urls=[urljoin(page,a) for a,label in parser.links if ('download' in label.lower() and 'glb' in label.lower()) or (a.lower().endswith('.glb') and 'preview' not in a.lower())]
    for url in dict.fromkeys(urls):
        try:
            content=get(url)
            if content[:4]!=b'glTF':continue
            scene=trimesh.load(io.BytesIO(content),file_type='glb',force='scene',process=False)
            meshes=[]
            for node in scene.graph.nodes_geometry:
                transform,geom=scene.graph[node];m=scene.geometry[geom].copy();m.apply_transform(transform);meshes.append(m)
            if meshes:return meshes
        except Exception as exc: print('URL retry',info['id'],str(exc)[:140],flush=True)
    raise ValueError('No accessible GLB '+page)
def process_model(key,info,meshes):
    pts=np.concatenate([m.vertices for m in meshes]);lo=pts.min(0);hi=pts.max(0);ext=hi-lo
    parts=[];count=0
    # Preserve source materials and UVs; use one conversion per unique material.
    for m in meshes:
        if not len(m.faces):continue
        v=(m.vertices-lo)/np.maximum(ext,1e-6)
        normal=np.array(m.vertex_normals)*ext;normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-8)
        uv=getattr(m.visual,'uv',None);uv=np.zeros((len(v),2)) if uv is None else np.array(uv).copy();uv[:,1]=1-uv[:,1]
        mat=getattr(m.visual,'material',None);im=getattr(mat,'baseColorTexture',None)
        if im is None:im=getattr(mat,'image',None)
        tex=texture(im)
        color=getattr(mat,'baseColorFactor',None)
        if color is None:color=getattr(mat,'diffuse',None)
        color=np.array(color if color is not None else [225,225,225,255],dtype=float).reshape(-1)
        if np.max(color)>1:color/=255
        if len(color)==3:color=np.append(color,1)
        color=np.clip(color[:4]*[.79,.83,.86,1],0,1)
        rough=getattr(mat,'roughnessFactor',None);metal=getattr(mat,'metallicFactor',None)
        parts.append({'v':store(np.concatenate([v,normal,uv],axis=1).astype('<f4')),'i':store(np.array(m.faces,dtype='<u4')),'tex':tex,'color':color.tolist(),'rough':float(.64 if rough is None else rough),'metal':float(.20 if metal is None else metal)})
        count+=len(m.faces)
    if not parts:raise ValueError('empty mesh')
    models[key]={'parts':parts,'source':info['page'],'triangles':count};print('LAB MODEL',key,info['id'],count,flush=True)
# Concurrent downloads, deterministic conversion. Any inaccessible model is reported, not substituted invisibly.
failures={}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    jobs={k:pool.submit(load_source,v) for k,v in SOURCES.items()}
    for key,info in SOURCES.items():
        try:process_model(key,info,jobs[key].result())
        except Exception as exc:failures[key]=str(exc);print('LAB MODEL UNAVAILABLE',key,str(exc),flush=True)
meta=json.dumps({'images':images,'models':models,'failures':failures},separators=(',',':')).encode()
out=gzip.compress(struct.pack('<I',len(meta))+meta+blob,compresslevel=9,mtime=0)
if len(models)<7:raise ValueError('Too few usable models '+str(list(models)))
if len(out)>22_000_000:raise ValueError('lab asset budget exceeded: '+str(len(out)))
pathlib.Path('src-v34/assets/lab-models.bin').write_bytes(out)
print('LAB PACK',len(models),'models',len(out),'bytes',flush=True)
