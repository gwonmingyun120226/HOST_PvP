import bpy,bmesh,numpy as np,struct,json,random
from math import *
from mathutils import Vector as V
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
skin=(144,90,87);dark=(58,39,43);bruise=(80,68,83);blood=(118,28,36);blue=(55,69,85);ink=(25,19,24);bone=(203,179,148);torn=(72,69,65);cloth=(52,51,53);gold=(226,145,67);nail=(47,34,35);scar=(185,132,119)
def sm(a,b,t):
 t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)
def put(p,c,h=0):
 x,y,z=p;P.append(tuple(p))
 F=.9+.085*sin(95*x+64*z+17*sin(y*16))+.065*cos(119*y-55*z)+random.random()*.13
 if c in [skin,blue,bruise,blood,scar] and random.random()<.06:c=blood
 C.append([min(255,int(k*F)) for k in c]+[255])
 W.append([sg*sm(1.56 if not B else 1.52,1.23 if not B else 1.19,y) if part=='arm' else 0,sg*sm(.99,.71,y) if part=='leg' else 0])
def connect(base,m,n):
 for i in range(m-1):
  for j in range(n):
   a=base+i*n+j;b=base+i*n+(j+1)%n
   T.extend([(a,b,b+n),(a,b+n,a+n)])
 for j in range(1,n-1):
  a=base+(m-1)*n;T.extend([(base,base+j+1,base+j),(a,a+j,a+j+1)])
def loft(rows,c,n=24,wr=0):
 # y, horizontal and sagittal radii, center z and x
 base=len(P)
 for i,(y,w,d,z,x) in enumerate(rows):
  for j in range(n):
   t=2*pi*j/n;r=1+wr*(sin(7*t+y*41)+.6*sin(4*t-y*53))
   put((x+w*cos(t)*r,y,z+d*sin(t)*r),c)
 connect(base,len(rows),n)
def oval(x,y,z,w,h,d,c,n=14,m=9):
 loft([(y+h*sin(a),w*cos(a),d*cos(a),z,x) for a in np.linspace(-1.557,1.557,m)],c,n)
def tube(points,r,c,n=9):
 pts=list(map(V,points));base=len(P);a=V((1,0,0))
 for i,p in enumerate(pts):
  axis=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
  if abs(axis.dot(a))>.98:a=V((0,1,0))
  b=axis.cross(a).normalized();a=b.cross(axis).normalized()
  for j in range(n):
   t=2*pi*j/n;put(p+r[i]*(a*cos(t)+b*sin(t)),c)
 connect(base,len(pts),n)
def blade(p,q,w,c):
 p,q=V(p),V(q);tube([p,p.lerp(q,.34)+V((0,w*.4,0)),q],[w*.7,w,.001],c)
def rag(x,y,z,w,d,h,c,n=30):
 base=len(P)
 for k in range(5):
  for j in range(n):
   t=2*pi*j/n;u=k/4;v=1+.065*sin(t*9+u)+.03*cos(t*17-u)
   put((x+w*cos(t)*v,y-h*u-(random.uniform(0,h*.32) if k==4 else 0),z+d*sin(t)*v),c)
 connect(base,5,n)
def lin(x,y,z,x1,y1,z1,r,c):
 tube([(x,y,z),(x1,y1,z1)],[r,r],c,7)
def build(stage):
 global B,P,T,C,W,part,sg
 B=stage==2;P=[];T=[];C=[];W=[];sg=1;part='body'
 flesh=bruise if B else skin
 def shift(y):return (.37*sm(.92,1.78,y) if B else .054*sm(1.28,1.7,y))
 rows=[(.86,.116,.085),(.95,.155,.111),(1.04,.135,.092),(1.14,.12,.084),(1.23,.15,.107),(1.32,.18,.121),(1.42,.207,.134),(1.49,.205,.108),(1.54,.153,.089),(1.58,.085,.07),(1.63,.066,.065),(1.68,.062,.061)]
 loft([(y,w*(1.13 if B else 1),d*(1.22 if B else 1),shift(y),0) for y,w,d in rows],flesh,36,.022)
 for s in [-1,1]:
  oval(s*.099,1.414,shift(1.414)+.087,.106,.073,.056,flesh,23,13)
  tube([(0,1.5,shift(1.5)+.093),(s*.12,1.524,shift(1.51)+.08),(s*.215,1.49,shift(1.49)+.028)],[.009,.015,.008],scar)
  for j in range(6):
   y=1.35-.042*j;w=.182-.009*j
   for k in range(2):
    f=shift(y);tube([(s*w*.8,y+.014-k*.014,f-.018),(s*w,y-k*.015,f+.04),(s*w*.68,y-.03-k*.015,f+.094),(s*.03,y-.064-k*.015,f+.098)],[.012,.019,.016,.007],blood if not k else (scar if not B else bruise),10)
  for j in range(3):
   y=1.27-j*.073;oval(s*.042,y,shift(y)+.092,.048,.044,.03,flesh)
  tube([(s*.13,1.5,shift(1.5)),(s*.045,1.6,shift(1.6)+.04),(s*.07,1.69,shift(1.69))],[.029,.012,.023],blood)
  for j in range(5):
   y=1.45+j*.042;blade((s*.065,y,shift(y)-.085),(s*.076,y+.018,shift(y)-.155),.024,bone)
 for s in [-1,1]:
  sg=s;part='leg';H=.15*s
  def legrow(y,w,d,z,x):return (y,w,d,z,x*s)
  if not B:
   loft([legrow(y,w,d,z,x) for y,w,d,z,x in [(.133,.057,.064,-.02,.15),(.23,.057,.063,-.02,.154),(.39,.079,.076,-.01,.15),(.48,.065,.065,.023,.148),(.535,.073,.073,.038,.144),(.61,.079,.087,.02,.14),(.76,.097,.107,0,.119),(.86,.095,.109,0,.096),(.96,.079,.099,0,.078)]],cloth,27,.047)
   rag(H,.215,-.022,.062,.069,.078,cloth)
   for j in range(10):
    y=.21+.053*j;z=.043+.07*sm(.31,.55,y);x=s*(.15-.034*sm(.56,.83,y))
    tube([(x-.052,y-.012,z-.025),(x,y+.014*sin(j),z),(x+.054,y+.009,z-.025)],[.003,.009,.002],torn,7)
   oval(s*.199,.718,0,.026,.093,.074,torn)
   for j in range(3):
    y=.59+j*.102;x=s*(.143-j*.014);z=.108
    tube([(x-.043,y-.018,z-.01),(x,y,z+.003),(x+.042,y+.021,z-.01)],[.003,.014,.003],ink)
    tube([(x-.031,y-.012,z),(x,y,z+.012),(x+.027,y+.014,z)],[.001,.006,.001],blood)
  else:
   loft([legrow(y,w,d,z,x) for y,w,d,z,x in [(.075,.048,.047,-.02,.166),(.21,.038,.054,-.075,.17),(.38,.079,.084,-.058,.17),(.52,.073,.079,.057,.16),(.6,.096,.094,.074,.148),(.75,.117,.11,.019,.118),(.895,.105,.104,0,.093),(.97,.082,.08,0,.072)]],bruise,25,.034)
   oval(s*.16,.63,.118,.064,.113,.045,skin)
   blade((s*.175,.14,-.068),(s*.192,.205,-.19),.033,bone)
   rag(s*.103,.918,0,.126,.129,.131,cloth)
  oval(H,.107,-.026,.048,.091,.054,flesh);oval(H,.051,.023,.061,.045,.117,flesh,18)
  for j in range(5):
   x=H+s*(j-2)*.025;z=.185-.011*j
   tube([(x,.052,.067),(x,.043,z-.04),(x,.03,z)],[.021,.018,.012],flesh)
   blade((x,.032,z-.013),(x,.019,z+.025),.011,nail)
  part='arm'
  shoulder=(s*.217,1.466,shift(1.466))
  oval(*shoulder,.098 if B else .084,.103,.099,blue if B else bruise,24,14)
  elbow=(s*.322,1.154,.262 if B else .024);wrist=(s*(.36 if B else .329),.87 if B else .855,.51 if B else .117)
  A,E,D=map(V,[shoulder,elbow,wrist])
  tube([A,A.lerp(E,.44),A.lerp(E,.68),E,E.lerp(D,.33),D],[.077,.081 if B else .058,.06,.045,.059 if B else .05,.033],flesh,22)
  oval(*A.lerp(E,.52),.066,.119,.071,blue if B else skin)
  for j in [-1,0,1]:
   v=V((j*.019,0,.039));tube([E+v,E.lerp(D,.4)+v,D+.65*v],[.005,.009,.002],scar if j else blood)
  for u in [.78,.88]:
   tube([E.lerp(D,u),E.lerp(D,u+.074)],[.043,.041],blood,22)
  x,y,z=wrist
  oval(x,y-.075,z+.015,.055,.09,.039,flesh)
  for j in range(5):
   X=x+s*(j-2)*.024;h=(.068 if not j else .12-.009*abs(j-2))*(1.46 if B else 1)
   a=V((X,y-.103,z+.02));b=a+V((s*(j-2)*.011,-h*.57,.034));c=b+V((-.011*s,-h*.41,-.01))
   tube([a,b,c],[.017,.013,.011],flesh)
   tube([c,c+V((-.01*s,-.021,-.018)),c+V((-.02*s,-.024,-(.073 if B else .034)))],[.012,.009,.001],nail)
  if not B and s<0:
   for h in range(3):
    tube([(-.15,1.483-h*.032,-.059),(-.215,1.537-h*.028,-.07),(-.264,1.525-h*.031,.046),(-.236,1.47-h*.03,.139),(-.17,1.425-h*.034,.117)],[.021,.036,.029,.016,.003],cloth if h!=1 else torn)
   rag(-.237,1.491,.028,.106,.115,.142,cloth)
   for j in range(7):
    x=-.328+j*.025;blade((x,1.378,.117),(x-.032,1.24+random.random()*.077,.082),.014,torn)
 part='body'
 rag(0,1.024,0,.168,.122,.12,cloth,44)
 loft([(y,.173,.124,0,0) for y in [.971,1.016]],ink,38)
 for j in range(5):lin(-.033,1.002-j*.005,.13,.033,1.002-j*.005,.13,.004,torn)
 if not B:
  # Torn shoulder harness and laminated lab pass
  for j in range(6):
   x=-.19+j*.009
   tube([(x,1.163,-.067),(x,1.41,-.12),(x,1.555,.014),(x,1.5,.1),(x,1.336,.134)],[.009,.014,.015,.013,.009],cloth)
  for j in range(6):
   x=-.18+j*.016
   blade((x,1.4,-.112),(x-.028,.875+random.random()*.23,-.122),.034,cloth)
  for j in range(12):
   y=1.374-j*.007;lin(-.183,y,.15,-.122,y,.15,.005,bone if j<9 else dark)
  for j in range(5):lin(-.175,1.36-j*.006,.157,-.152,1.36-j*.006,.157,.003,blue)
  for j in range(3):lin(-.148,1.358-j*.01,.157,-.128,1.358-j*.01,.157,.002,ink)
  # Anatomical skull and mandible
  loft([(y,w,d,z,0) for y,w,d,z in [(1.61,.043,.041,.096),(1.625,.061,.066,.098),(1.66,.071,.079,.089),(1.695,.083,.092,.077),(1.72,.085,.091,.071),(1.75,.09,.105,.067),(1.796,.086,.102,.064),(1.835,.063,.075,.061),(1.855,.027,.042,.056),(1.86,.005,.01,.056)]],skin,38,.012)
  for s in [-1,1]:
   oval(s*.085,1.703,.057,.016,.031,.019,skin)
   oval(s*.087,1.705,.072,.011,.021,.009,dark)
   oval(s*.035,1.723,.157,.031,.019,.014,dark,20)
   oval(s*.034,1.721,.171,.017,.007,.007,(229,187,128),18)
   oval(s*.033,1.721,.178,.003,.005,.002,ink,10)
   tube([(s*.006,1.733,.174),(s*.039,1.743,.164),(s*.075,1.734,.131)],[.011,.014,.006],skin,13)
   tube([(s*.014,1.702,.168),(s*.055,1.704,.147),(s*.078,1.695,.115)],[.006,.014,.006],scar)
   oval(s*.014,1.691,.183,.011,.007,.009,skin)
   oval(s*.012,1.687,.19,.005,.003,.004,ink)
   for j in range(4):
    tube([(s*.063,1.755+j*.01,.13),(s*.076,1.735+j*.009,.102),(s*.082,1.716+j*.008,.08)],[.0015,.003,.001],blood)
  loft([(1.685,.009,.008,.18,0),(1.693,.014,.017,.183,0),(1.723,.009,.012,.169,0),(1.743,.007,.008,.163,0)],scar,18)
  oval(0,1.641,.153,.038,.019,.019,skin)
  oval(0,1.662,.167,.045,.012,.009,ink,24)
  for s in [-1,1]:
   for j in range(5):
    x=s*(.004+j*.008)
    blade((x,1.671,.176-.004*j/5),(x,1.66+.001*j,.176),.004,bone)
   tube([(s*.039,1.668,.168),(s*.052,1.652,.185),(s*.048,1.627,.195)],[.005,.004,.001],nail)
  tube([(0,1.655,.174),(.006,1.65,.198),(.019,1.631,.215),(.017,1.618,.208)],[.006,.005,.003,.001],blood)
 else:
  # Arched neck, pale skull plates and hooked mouth
  tube([(0,1.48,.245),(0,1.666,.325),(0,1.75,.452),(0,1.716,.594),(0,1.646,.735)],[.142,.151,.137,.102,.053],blue,30)
  for s in [-1,1]:
   tube([(s*.104,1.514,.339),(s*.094,1.621,.46),(s*.065,1.61,.656)],[.034,.024,.02],blood,15)
   for j in range(4):
    y=1.827-.038*j
    tube([(s*.094,y,.436),(s*.11,y-.024,.542),(s*.052,y-.099,.706),(s*.022,y-.115,.769)],[.018,.028,.021,.004],bone if j!=2 else dark,13)
    blade((s*.112,y,.494),(s*.138,y+.039,.399),.021,bone)
   oval(s*.091,1.714,.635,.022,.018,.034,ink)
   oval(s*.106,1.716,.647,.011,.008,.014,gold)
   for j in range(3):
    x=s*(.015+j*.018)
    tube([(x,1.66,.73),(x,1.636,.792),(x*.93,1.575,.819),(x*.79,1.516,.793)],[.016,.013,.008,.001],nail,12)
   # vestigial arm below the ribs
   tube([(s*.138,1.26,.116),(s*.218,1.158,.08),(s*.174,1.12,.195)],[.038,.024,.015],skin)
   for j in range(3):blade((s*.174,1.12,.195),(s*(.135+.015*j),1.065,.229),.007,scar)
  tube([(0,1.845,.4),(0,1.837,.545),(0,1.733,.725),(0,1.688,.779)],[.042,.054,.025,.003],bone,18)
  # Dorsal membrane with raised radial supports
  for j in range(33):
   t=j/32
   z=-.169+.39*t-.206*sin(t*pi);y=1.19+t*.485+.263*sin(t*pi)
   tube([(0,1.16+.49*t,shift(1.16+.49*t)-.071),(0,y*.7+.3*(1.16+.49*t),z*.69),(0,y,z)],[.016,.018,.011],blood if j%6 else scar,7)
   if j:lin(0,py,pz,0,y,z,.014,blood)
   py,pz=y,z
  path=[(0,1.31,0),(0,1.11,-.126),(-.049,.934,-.205),(-.116,.702,-.318),(-.199,.537,-.519),(-.29,.425,-.729),(-.354,.456,-.933),(-.424,.473,-1.08)]
  radii=[.099,.099,.081,.069,.051,.036,.023,.017]
  curve=[];width=[]
  for i in range(7):
   a,b,c,d=[V(path[max(0,min(k,7))]) for k in range(i-1,i+3)]
   for j in range(6):
    t=j/6
    curve.append(b+(c-a)*(.5*t)+(2*a-5*b+4*c-d)*(.5*t*t)+(3*b-a-3*c+d)*(.5*t**3))
    width.append(radii[i]*(1-t)+radii[i+1]*t)
  tube(curve+[path[-1]],width+[radii[-1]],bruise,22)
  for i in range(7):
   for j in range(3):
    p=V(path[i]).lerp(V(path[i+1]),j/3);r=.073-.008*i
    blade(p+V((0,.025,-.031)),p+V((0,.057,-r*1.78)),r,bone)
  oval(-.445,.473,-1.139,.023,.089,.142,blood,20,15)
  for s in [-1,1]:
   oval(-.445+s*.017,.47,-1.139,.01,.054,.095,bone)
   oval(-.445+s*.023,.47,-1.154,.009,.029,.073,blood)
 save(stage)
def save(stage):
 mesh=bpy.data.meshes.new('HOST'+str(stage));mesh.from_pydata(P,[],T);mesh.update()
 bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
 ob=bpy.data.objects.new(mesh.name,mesh);bpy.context.collection.objects.link(ob)
 # Build GLB in native game coordinates with preassigned signed joint influences.
 for f in mesh.polygons:f.use_smooth=True
 rgb=mesh.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='POINT')
 for i,c in enumerate(C):rgb.data[i].color_srgb=tuple(q/255 for q in c)
 mat=bpy.data.materials.new(mesh.name);mat.use_nodes=True;mesh.materials.append(mat)
 col=mat.node_tree.nodes.new("ShaderNodeVertexColor");col.layer_name="COLOR_0"
 mat.node_tree.links.new(col.outputs[0],mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"])
 ob.rotation_euler.x=pi/2;ob.location.x=(stage-1)*1.4
 doc={'asset':{'version':'2.0','generator':'Blender HOST 44'},'nodes':[{'mesh':0}],'scenes':[{'nodes':[0]}],'scene':0,'meshes':[{'primitives':[{'attributes':{'POSITION':0,'COLOR_0':1,'_RIG':2},'indices':3}]}],'accessors':[],'bufferViews':[]}
 data=b''
 for i,(a,ty,ct) in enumerate([(np.array(P,'<f4'),'VEC3',5126),(np.array(C,'u1'),'VEC4',5121),(np.array(W,'<f4'),'VEC2',5126),(np.array([tuple(f.vertices) for f in mesh.polygons],'<u4').flatten(),'SCALAR',5125)]):
  ac=dict(bufferView=i,componentType=ct,count=len(a),type=ty)
  if i==0:ac.update(min=a.min(0).tolist(),max=a.max(0).tolist())
  if i==1:ac.update(normalized=True)
  doc['accessors'].append(ac);doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes));data+=a.tobytes()
 doc['buffers']=[dict(byteLength=len(data))]
 j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
 open('stage%d.glb'%stage,'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(data),len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data)
 print(stage,len(P),len(T))
for i in (1,2):build(i)
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath('//HOST44.blend'))
