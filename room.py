import bpy as b,math,json,numpy as np,os
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.max_bounces=4
s.world=b.data.worlds.new('Ambient');s.world.color=(.07,.086,.1)
mats={};objs=[];lights=[]
def box(x,y,z,w,h,d,c,e=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=b.context.object;o.dimensions=w,d,h;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if c not in mats:
  m=b.data.materials.new(c);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
  rgb=tuple((a/255)**2.2 for a in bytes.fromhex(c))+(1,)
  p.inputs['Base Color'].default_value=rgb;p.inputs['Roughness'].default_value=.8
  if e:p.inputs['Emission Color'].default_value=rgb;p.inputs['Emission Strength'].default_value=e
  mats[c]=m
 o.data.materials.append(mats[c])
 if e:lights.append(o);return
 objs.append(o)
 if min(w,h,d)>.026:
  a=o.modifiers.new('edges','BEVEL');a.width=min(.009,min(w,h,d)*.12);a.segments=2;b.ops.object.modifier_apply(modifier=a.name)
cream='dbd7bc';green='33736a';black='252d30';steel='95978d';glass='415359'
box(0,-.06,0,7,.12,9,'807e70');box(0,2.96,0,7,.12,9,'d6d6c7')
for side in [-1,1]:
 for y,h,c in [(1.45,2.9,cream),(.6,1.2,green),(1.23,.045,'da692c'),(1.29,.024,green),(.06,.12,black)]:
  box(side*(3.31 if h==2.9 else 3.27 if h==1.2 else 3.25),y,0,.1,h,8.6,c)
 box(0,1.45,side*4.25,6.6,2.9,.1,cream)
for x in [-2.4,0,2.4]:
 for z in [-2.45,.62,3.3]:
  box(x,2.847,z,1.38,.086,.42,steel)
  box(x,2.80,z,1.34,.012,.38,'b8bfaf')
  for i in [-1,1]:box(x,2.78,z+i*.103,1.28,.033,.052,'f4fff9',23)
for x in range(-5,6):box(x*.6,2.894,0,.012,.012,8.4,steel)
for z in range(-3,4):box(0,2.893,z*1.2,6.6,.012,.012,steel)
box(0,.54,-3.24,6.6,1.08,.72,green);box(0,1.075,-3.18,6.6,.063,.92,'c1b7a4')
box(0,.085,-2.87,6.6,.17,.036,black)
box(0,2.53,-3.49,6.6,.74,.23,cream)
for y,h,c in [(2.22,.09,green),(2.31,.034,'e97435'),(2.36,.027,green)]:box(0,y,-3.36,6.6,h,.04,c)
for x in [-2.14,0,2.14]:
 box(x,1.63,-3.59,2.13,1.1,.05,glass)
 for dx in [-1.04,-.61,.61,1.04]:box(x+dx,1.63,-3.51,.052,1.1,.12,steel)
 box(x,1.32,-3.48,1.2,.04,.13,steel)
 box(x,1.49,-3.43,.48,.29,.07,black);box(x,1.25,-3.43,.09,.22,.07,black)
 box(x,2.06,-3.33,.48,.31,.09,black)
 for j in range(4):box(x+.74,1.15+j*.073,-3.12,.28,.069,.35,['aa783c','dfdbb9',green,cream][j])
for i in range(4):
 z=-2+i*.82
 for y,x,w,h,d,c in [(.46,2.82,.55,.08,.66,'bb5326'),(.72,3.07,.08,.55,.66,'bb5326'),(.35,2.85,.46,.08,.7,black)]:box(x,y,z,w,h,d,c)
 for x in [2.68,3.01]:box(x,.17,z,.045,.34,.046,steel)
b.ops.object.select_all(action='DESELECT')
for o in objs:o.select_set(True)
b.context.view_layer.objects.active=objs[0];b.ops.object.join();o=b.context.object
b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.uv.smart_project(island_margin=.002,margin_method='FRACTION');b.ops.object.mode_set(mode='OBJECT')
im=b.data.images.new('room',3072,3072,float_buffer=True)
for m in o.data.materials:
 n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
s.render.bake.margin=5
b.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'})
s.view_settings.view_transform='Standard';im.save_render(os.path.abspath('room.png'),scene=s)
o.data.materials.clear();o.data.materials.append(b.data.materials.new('room'))
b.ops.export_scene.gltf(filepath=os.path.abspath('room.glb'),use_selection=True)
cam=b.data.cameras.new('probe');cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR'
a=b.data.objects.new('probe',cam);s.collection.objects.link(a);s.camera=a;a.rotation_euler.x=math.pi/2
s.render.resolution_x=128;s.render.resolution_y=64;s.render.resolution_percentage=100;s.cycles.samples=6
s.render.image_settings.file_format='OPEN_EXR';s.render.filepath=os.path.abspath('p.exr')
probes=[]
for z in [0,-.24,-.48]:
 for y in [.55,1.56]:
  a.location=(0,-z,y);b.ops.render.render(write_still=True)
  img=b.data.images.load(s.render.filepath,check_existing=False)
  arr=np.array(img.pixels[:]).reshape(64,128,4)[:,:,:3]
  rays=[]
  for j in range(0,64,4):
   for i in range(0,128,4):
    u=(i+2-64)*math.pi/64;v=(j+2-32)*math.pi/64
    rays.append([math.sin(u)*math.cos(v),math.sin(v),-math.cos(u)*math.cos(v),*(arr[j:j+4,i:i+4].mean((0,1))*math.cos(v)*math.pi**2/256)])
  probes.append([z,y,np.round(rays,6).tolist()])
json.dump(probes,open('probes.json','w'))
