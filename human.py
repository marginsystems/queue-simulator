import numpy as np,json,glob,re,gzip
from PIL import Image,ImageChops
from scipy.spatial import cKDTree
def obj(f):
 p=[];uv=[];faces=[];groups={};g=''
 for line in open(f):
  a=line.split()
  if not a:continue
  if a[0]=='v':p.append(list(map(float,a[1:4])))
  if a[0]=='vt':uv.append(list(map(float,a[1:3])))
  if a[0]=='g':g=a[1]
  if a[0]=='f':
   face=[tuple(map(int,i.split('/')[:2])) for i in a[1:]]
   groups.setdefault(g,set()).update(i-1 for i,j in face)
   if g=='body' or f[0]!='d':faces.append(face)
 return np.array(p),np.array(uv),faces,groups
p,uv,f,G=obj('d/3dobjs/base.obj')
def delta(name):
 a=np.loadtxt('d/targets/'+name+'.target.gz');d=np.zeros_like(p);d[a[:,0].astype(int)]=a[:,1:];return d
for age,t in [('young',.55),('old',.45)]:
 for race,v in [('caucasian',.88),('asian',.12)]:p+=delta('macrodetails/'+race+'-male-'+age)*t*v
 p+=delta('macrodetails/universal-male-'+age+'-averagemuscle-maxweight')*.24*t
blink=sum(delta('expression/units/caucasian/eye-'+i+'-closure') for i in ['left','right'])
p+=sum(delta('expression/units/caucasian/eyebrows-'+i+'-down') for i in ['left','right'])*.23
r=json.load(open('d/rigs/standard/rig.game_engine.json'));wt=json.load(open('d/rigs/standard/weights.game_engine.json'))['weights']
def joint(k):return p[list(G[k])].mean(0)
p-=joint('joint-ground')
bones={k:[v['parent'],(joint(v['head']['cube_name'])/10).tolist()] for k,v in r.items()}
W=np.zeros((len(p),len(r)))
for j,k in enumerate(r):
 for i,v in wt[k]:W[i,j]=v
print('dims',p[:13380].min(0),p[:13380].max(0),W.sum(1).nonzero()[0].max())
for k,(par,pos) in bones.items():
 if not k.endswith('_r'):print(k,np.round(pos,3))
meshes={};deleted=set()
def add(name,P,F,U,w,B,tex):
 dic={};ix=[]
 for face in F:
  if name=='skin' and all(i-1 in deleted for i,j in face):continue
  a=[dic.setdefault(q,len(dic)) for q in face]
  for j in range(2,len(a)):ix.extend([a[0],a[j-1],a[j]])
 v,t=np.array(list(dic)).T-1
 if name in ['hair','brow','eye','lash']:w[:]=0;w[:,list(r).index('head')]=1
 wi=np.argsort(-w,axis=1)[:,:4];ww=np.take_along_axis(w,wi,axis=1);ww/=np.maximum(.00001,ww.sum(1,keepdims=True))
 print(name,len(v),P.min(0),P.max(0),ww[v].sum(1).min())
 def flat(x):return x.round(6).flatten().tolist()
 meshes[name]=[flat(P[v]*.1),flat(U[t]),ix,flat(wi[v]),flat(ww[v]),flat(B[v]*.1)]
 im=Image.open(tex)
 if name=='coat':
  ao=Image.open(tex.replace('diffuse','ao')).convert('RGB')
  im=ImageChops.multiply(im.convert('RGB'),Image.blend(Image.new('RGB',im.size,'white'),ao,.8))
  Image.open(tex.replace('diffuse','normal')).convert('RGB').save('normal.webp',quality=95)
 im.save(name+'.webp',quality=95)
tree=cKDTree(p[:13380])
for name,path in [('coat','clothes/male_casualsuit05'),('shoe','clothes/shoes04'),('hair','hair/short02'),('brow','eyebrows/eyebrow009'),('eye','eyes/high-poly'),('lash','eyelashes/eyelashes01')]:
 folder='assets/'+path+'/'
 a=open(glob.glob(folder+'*.mhclo')[0]).read();s=np.ones(3)
 for axis,i,j,n in re.findall(r'([xyz])_scale (\d+) (\d+) ([\d.]+)',a):
  idx='xyz'.index(axis);s[idx]=abs(p[int(i),idx]-p[int(j),idx])/float(n)
 raw,U,F,_=obj(glob.glob(folder+'*.obj')[0])
 lines=a.split('verts 0')[1].strip().splitlines()[:len(raw)]
 rows=np.array([list(map(float,l.split())) if len(l.split())>1 else [int(l),0,0,1,0,0,0,0,0] for l in lines])
 ids=rows[:,:3].astype(int);mul=rows[:,3:6,None]
 P=(p[ids]*mul).sum(1)+rows[:,6:9]*s
 w=np.maximum(0,(W[ids]*mul).sum(1))
 dist,near=tree.query(P,6);nw=(W[near]/(.01+dist[:,:,None])**2).sum(1)
 w[w.sum(1)<.1]=nw[w.sum(1)<.1]
 if name in ['coat','shoe']:
  for i,j in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',a.split('delete_verts')[-1]):deleted.update(range(int(i),int(j or i)+1))
 tex='assets/eyes/materials/brown_eye.png' if name=='eye' else folder+re.search(r'diffuseTexture (\S+)',open(glob.glob(folder+'*.mhmat')[0]).read())[1]
 add(name,P,F,U,w,(blink[ids]*mul).sum(1),tex)
add('skin',p,f,uv,W,blink,glob.glob('assets/skins/middleage_caucasian_male/*.png')[0])
json.dump([bones,meshes],open('human.json','w'),separators=(',',':'))
