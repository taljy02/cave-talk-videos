import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=24; s.cycles.use_denoising=False
s.render.resolution_x,s.render.resolution_y=540,960; s.render.fps=12; s.frame_start=1; s.frame_end=36; s.view_settings.view_transform='Standard'
s.render.image_settings.file_format='PNG'; s.render.filepath='/tmp/claude-0/s/637528003540/scratchpad/bl/f_'
s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True
bg=s.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(0.95,0.5,0.22,1); bg.inputs[1].default_value=0.55
def mat(col,rough=0.6):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; return m
def add(op,col,parent=None,**k):
    op(**k); o=bpy.context.object; o.data.materials.append(mat(col))
    if parent: o.parent=parent
    bpy.ops.object.shade_smooth(); return o
SLOPE=math.radians(28)
# hill rising to the right (along +X), camera looks along +Y
add(bpy.ops.mesh.primitive_cube_add,(0.42,0.55,0.25),size=1,location=(0,0,-6)).scale=(40,8,12)
hill=bpy.context.object; hill.rotation_euler=(0,-SLOPE,0); hill.location=(6*math.sin(SLOPE),0,-6*math.cos(SLOPE))
def on_slope(x,h=0): return (x, 0, x*math.tan(SLOPE)+h)
skin=(0.85,0.6,0.42); fur=(0.38,0.2,0.09)
def caveman(x,h,scale=1.0,lean=0):
    root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root); root.location=on_slope(x,h); root.rotation_euler=(0,lean,0); root.scale=(scale,)*3
    add(bpy.ops.mesh.primitive_cone_add,fur,root,radius1=0.45,radius2=0.25,depth=1.0,location=(0,0,1.0))
    add(bpy.ops.mesh.primitive_uv_sphere_add,skin,root,radius=0.38,location=(0,0,1.85))
    for dx in(-0.18,0.18): add(bpy.ops.mesh.primitive_cylinder_add,skin,root,radius=0.09,depth=0.8,location=(dx,0,0.35))
    for ex in(-0.13,0.13): add(bpy.ops.mesh.primitive_uv_sphere_add,(0.05,0.04,0.03),root,radius=0.05,location=(ex,-0.35,1.92))
    return root
boulder=add(bpy.ops.mesh.primitive_ico_sphere_add,(0.5,0.5,0.52),subdivisions=3,radius=1.5,location=on_slope(0,1.5))
tok=caveman(-2.0,0.0,1.0,lean=math.radians(40))
for dz in(0.95,1.25): add(bpy.ops.mesh.primitive_cylinder_add,skin,tok,radius=0.08,depth=0.9,location=(0.45,0,dz+0.3),rotation=(0,math.radians(70),0))
dun=caveman(3.2,0.0,1.15)
add(bpy.ops.mesh.primitive_torus_add,(0.75,0.1,0.08),dun,major_radius=0.36,minor_radius=0.06,location=(0,0,1.98))
for fx in(0.12,0.24): add(bpy.ops.mesh.primitive_cone_add,(0.95,0.8,0.1),dun,radius1=0.05,radius2=0.0,depth=0.6,location=(fx,0.1,2.45),rotation=(0,math.radians(-15),0))
# Dun's pointing arm, pivot at the shoulder
shoulder=bpy.data.objects.new('shoulder',None); bpy.context.collection.objects.link(shoulder); shoulder.parent=dun; shoulder.location=(-0.35,0,1.45)
arm=add(bpy.ops.mesh.primitive_cylinder_add,skin,shoulder,radius=0.09,depth=2.9,location=(-1.45,0,0),rotation=(0,math.radians(90),0))
add(bpy.ops.mesh.primitive_uv_sphere_add,skin,shoulder,radius=0.11,location=(-2.92,0,0))  # fingertip
# text
bpy.ops.object.text_add(location=(0,-3,0)); t=bpy.context.object; t.data.body="When your boss\njoins at 99%"; t.data.align_x='CENTER'; t.data.extrude=0.03; t.data.size=0.36
t.data.materials.append(mat((0.12,0.06,0.03),0.5))
# camera
bpy.ops.object.camera_add(location=(0.6,-16,4.3),rotation=(math.radians(86),0,0)); cam=bpy.context.object; s.camera=cam; cam.data.lens=38
t.parent=cam; t.location=(0,2.2,-6); t.rotation_euler=(0,0,0)
bpy.ops.object.light_add(type='AREA',location=(-5,-7,9)); bpy.context.object.data.energy=650; bpy.context.object.data.size=4; bpy.context.object.data.color=(1,0.88,0.72); bpy.context.object.rotation_euler=(math.radians(40),math.radians(-25),0)
# animation (frame = 1 + 24*t)
d=(math.cos(SLOPE)*-0.5, 0, math.sin(SLOPE)*-0.5)
def key(o,f,loc=None,rot=None):
    if loc: o.location=loc; o.keyframe_insert('location',frame=f)
    if rot: o.rotation_euler=rot; o.keyframe_insert('rotation_euler',frame=f)
b0=tuple(boulder.location); t0=tuple(tok.location)
key(boulder,1,b0); key(tok,1,t0)
b1=tuple(a+b for a,b in zip(b0,d)); t1=tuple(a+b for a,b in zip(t0,d))
key(boulder,6,b1); key(tok,6,t1)
key(shoulder,1,rot=(0,math.radians(-85),0)); key(shoulder,2,rot=(0,math.radians(-85),0)); key(shoulder,5,rot=(0,math.radians(-22),0))
for i,f in enumerate(range(7,37,2)): key(tok,f,(t1[0]+(0.04 if i%2 else -0.04),t1[1],t1[2]))
tex=bpy.data.textures.new('clay','CLOUDS'); tex.noise_scale=0.35
for o in bpy.data.objects:
    if o.type=='MESH' and o is not hill:
        m=o.modifiers.new('sub','SUBSURF'); m.levels=m.render_levels=2
        dm=o.modifiers.new('clay','DISPLACE'); dm.texture=tex; dm.strength=0.04
bpy.ops.render.render(animation=True)
