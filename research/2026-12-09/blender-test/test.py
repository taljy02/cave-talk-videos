import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=16; s.cycles.use_denoising=False
s.render.resolution_x, s.render.resolution_y = 540, 960
s.world = bpy.data.worlds.new('w'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(1.0,0.55,0.25,1); s.world.node_tree.nodes['Background'].inputs[1].default_value=1.5
def obj(op,col,**k):
    op(**k); o=bpy.context.object; m=bpy.data.materials.new('m'); m.diffuse_color=(*col,1); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*col,1); o.data.materials.append(m); return o
obj(bpy.ops.mesh.primitive_plane_add,(0.35,0.55,0.25),size=40,location=(0,0,0)).rotation_euler=(math.radians(-18),0,0)
obj(bpy.ops.mesh.primitive_ico_sphere_add,(0.45,0.45,0.48),radius=1.6,subdivisions=2,location=(0,0.5,2.2))  # boulder
obj(bpy.ops.mesh.primitive_cylinder_add,(0.9,0.75,0.55),radius=0.18,depth=1.6,location=(0,-1.9,1.2)).rotation_euler=(math.radians(35),0,0)  # Tok body
obj(bpy.ops.mesh.primitive_uv_sphere_add,(0.9,0.75,0.55),radius=0.35,location=(0,-1.45,2.0))  # Tok head
obj(bpy.ops.mesh.primitive_cylinder_add,(0.6,0.45,0.35),radius=0.2,depth=1.8,location=(0.3,2.4,4.6))  # Dun body
obj(bpy.ops.mesh.primitive_uv_sphere_add,(0.6,0.45,0.35),radius=0.4,location=(0.3,2.4,5.8))  # Dun head
bpy.ops.object.light_add(type='SUN',location=(4,-4,8)); bpy.context.object.data.energy=4
bpy.ops.object.camera_add(location=(7,-9,4)); cam=bpy.context.object; s.camera=cam
c=cam.constraints.new('TRACK_TO'); bpy.ops.object.empty_add(location=(0,0.3,2.8)); c.target=bpy.context.object
s.render.filepath='/tmp/claude-0/s/637528003540/scratchpad/blender-test/frame0.png'
bpy.ops.render.render(write_still=True)
