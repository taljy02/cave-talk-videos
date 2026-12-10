# Stonehenge object-explainer shots. Run:
#   blender -b --factory-startup -P shots.py -- <shot> <outdir> [start end]
# Shots: hero, aerial, sledge, pit, joints, finale. Cycles CPU, no denoiser (see CLAUDE.md).
import bpy, sys, math, random
from mathutils import Vector

argv = [a for a in sys.argv[sys.argv.index("--") + 1:] if not a.startswith("--")]
SHOT, OUT = argv[0], argv[1]
FPS = 24
LEN = {"hero": 106, "aerial": 1, "sledge": 264, "pit": 166, "joints": 216, "finale": 104}[SHOT]
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.use_denoising = False
sc.cycles.samples = int(argv[4]) if len(argv) > 4 else 28
sc.cycles.adaptive_threshold = 0.04
sc.cycles.max_bounces = 3
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 1
sc.cycles.transparent_max_bounces = 2
sc.cycles.blur_glossy = 1.0
sc.render.resolution_x, sc.render.resolution_y = 720, 1280
sc.render.fps = FPS
sc.frame_start = int(argv[2]) if len(argv) > 2 else 1
sc.frame_end = (int(argv[3]) if len(argv) > 3 else 0) or LEN
sc.render.image_settings.file_format = "PNG"
if SHOT in ("pit", "joints", "finale"):
    sc.frame_step = 2  # render on twos to halve CPU time; frames are held twice when encoded
sc.render.filepath = OUT + "/f_"
sc.view_settings.view_transform = "Filmic"
sc.view_settings.look = "Medium High Contrast"
sc.view_settings.exposure = -2.2

# ---------- world: warm late-afternoon sky ----------
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; bg = nt.nodes["Background"]
sky = nt.nodes.new("ShaderNodeTexSky"); sky.sky_type = "NISHITA"
sun_el = math.radians(14 if SHOT == "finale" else 24)
sky.sun_elevation = sun_el; sky.sun_rotation = math.radians(215); sky.air_density = 1.6; sky.dust_density = 2.5
nt.links.new(sky.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.45

sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 3.2; sun.angle = math.radians(3)
sun.color = (1.0, 0.86, 0.68)
so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so)
so.rotation_euler = (math.pi / 2 - sun_el, 0, math.radians(215 + 180 - 90))

# ---------- materials ----------
def mat(name, base, rough=0.9, noise_scale=6.0, var=0.25, bump=0.35, dark=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; l = m.node_tree.links
    p = n["Principled BSDF"]; p.inputs["Roughness"].default_value = rough
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = noise_scale; nz.inputs["Detail"].default_value = 8
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    ramp = n.new("ShaderNodeValToRGB")
    d = dark or tuple(c * (1 - var) for c in base)
    ramp.color_ramp.elements[0].color = (*d, 1); ramp.color_ramp.elements[1].color = (*base, 1)
    l.new(nz.outputs["Fac"], ramp.inputs["Fac"]); l.new(ramp.outputs["Color"], p.inputs["Base Color"])
    nz2 = n.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = noise_scale * 6; nz2.inputs["Detail"].default_value = 10
    l.new(tc.outputs["Object"], nz2.inputs["Vector"])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
    l.new(nz2.outputs["Fac"], bp.inputs["Height"]); l.new(bp.outputs["Normal"], p.inputs["Normal"])
    return m

STONE = mat("stone", (0.50, 0.47, 0.41), noise_scale=1.6, var=0.35, bump=0.45, dark=(0.30, 0.30, 0.27))
GRASS = mat("grass", (0.20, 0.30, 0.08), noise_scale=0.25, var=0.45, bump=0.2)
WOOD = mat("wood", (0.36, 0.22, 0.11), rough=0.75, noise_scale=12, var=0.4, bump=0.3)
SOIL = mat("soil", (0.36, 0.27, 0.17), noise_scale=3, var=0.35, bump=0.3)
CHALK = mat("chalk", (0.80, 0.77, 0.68), noise_scale=4, var=0.2, bump=0.3)
ROPE = mat("rope", (0.62, 0.50, 0.30), rough=0.95, noise_scale=40, var=0.3, bump=0.5)

def link(o, m=None):
    sc.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o

def box(name, size, loc, m, bevel=0.0, rough_stone=False):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("bv", "BEVEL"); b.width = bevel; b.segments = 3
    if rough_stone:
        s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = 3
        t = bpy.data.textures.new(name + "t", "CLOUDS"); t.noise_scale = 0.9
        d = o.modifiers.new("disp", "DISPLACE"); d.texture = t; d.strength = 0.12; d.mid_level = 0.5
        d.texture_coords = "OBJECT"
        bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    return o

def stone(name, w, d, h, loc, rot=(0, 0, 0)):
    o = box(name, (w, d, h), loc, STONE, bevel=0.12, rough_stone=True)
    o.rotation_euler = rot
    return o

def cyl(name, r, depth, loc, rot, m, verts=16):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    return o

def ground(size=400):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, 0))
    g = bpy.context.active_object; g.data.materials.append(GRASS); return g

def camera(loc, look, lens=35, dof=None, fstop=2.8):
    c = bpy.data.cameras.new("cam"); c.lens = lens; c.clip_end = 2000
    o = bpy.data.objects.new("cam", c); sc.collection.objects.link(o); sc.camera = o
    o.location = loc; aim(o, look)
    if dof:
        c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = fstop
    return o

def aim(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def key(o, frame, **kw):
    for k, v in kw.items():
        setattr(o, k, v); o.keyframe_insert(k, frame=frame)

def ease_all():
    for a in bpy.data.actions:
        for fc in a.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"; kp.easing = "AUTO"

def circle(r=15.0, n=30, lintels=True, inner=True):
    for i in range(n):
        a = 2 * math.pi * i / n
        if i in (11, 12, 19):  # a few gaps, like the real ruin
            continue
        stone(f"s{i}", 2.1, 1.1, 4.1, (r * math.cos(a), r * math.sin(a), 2.0), (0, 0, a + math.pi / 2))
        if lintels and i % 3 != 0 and i not in (10, 13, 18, 20):
            a2 = 2 * math.pi * (i + 0.5) / n
            stone(f"l{i}", 3.2, 1.0, 0.8, (r * math.cos(a2), r * math.sin(a2), 4.45), (0, 0, a2 + math.pi / 2))
    if inner:  # trilithon horseshoe
        for j, (ang, hh) in enumerate([(200, 6.0), (235, 6.6), (270, 7.2), (305, 6.6), (340, 6.0)]):
            a = math.radians(ang); cx, cy = 7.0 * math.cos(a), 7.0 * math.sin(a)
            t = Vector((-math.sin(a), math.cos(a), 0))
            for s in (-1, 1):
                stone(f"t{j}{s}", 2.2, 1.2, hh, (cx + s * 1.3 * t.x, cy + s * 1.3 * t.y, hh / 2 - 0.1), (0, 0, a + math.pi / 2))
            if j != 1:
                stone(f"tl{j}", 4.6, 1.1, 0.9, (cx, cy, hh + 0.35), (0, 0, a + math.pi / 2))
    for k in range(14):  # fallen stones
        a = random.uniform(0, 2 * math.pi); rr = random.uniform(9, 19)
        stone(f"f{k}", random.uniform(1.6, 3.2), 1.0, random.uniform(0.6, 1.0), (rr * math.cos(a), rr * math.sin(a), 0.35), (0, 0, random.uniform(0, 3.14)))

# ---------- shots ----------
if SHOT == "hero":
    ground()
    stone("hero", 2.1, 1.1, 4.1, (0, 0, 2.0), (0, 0, math.radians(12)))
    for i, (x, y) in enumerate([(-9, 14), (-3, 18), (5, 17), (11, 12), (-14, 8)]):
        stone(f"bg{i}", 2.0, 1.0, 4.0, (x, y, 2.0), (0, 0, random.uniform(0, 1)))
    stone("bgl", 3.2, 1.0, 0.8, (-6, 16.5, 4.4), (0, 0, 0.2))
    cam = camera((0.6, -9.5, 0.35), (0, 0, 2.6), lens=28, dof=9.0, fstop=4)
    key(cam, 1, location=Vector((0.6, -9.5, 0.35))); key(cam, LEN, location=Vector((0.3, -6.2, 0.55)))
    cam.data.dof.focus_distance = 6.5

elif SHOT in ("aerial", "finale"):
    ground(); circle()
    if SHOT == "aerial":
        camera((0, -22, 48), (0, 0, 0), lens=32)
    else:
        cam = camera((6, -14, 2.2), (0, 0, 3.5), lens=24)
        tgt = bpy.data.objects.new("tgt", None); sc.collection.objects.link(tgt); tgt.location = (0, 0, 3.0)
        cn = cam.constraints.new("TRACK_TO"); cn.target = tgt; cn.track_axis = "TRACK_NEGATIVE_Z"; cn.up_axis = "UP_Y"
        key(cam, 1, location=Vector((6, -14, 2.2))); key(cam, LEN, location=Vector((24, -34, 14)))

elif SHOT == "sledge":
    ground()
    for x in range(-12, 40, 3):  # sleepers
        cyl(f"sl{x}", 0.12, 2.8, (x, 0, 0.12), (math.pi / 2, 0, 0), WOOD, 10)
    for y in (-0.75, 0.75):  # rails
        cyl(f"rail{y}", 0.1, 60, (14, y, 0.3), (0, math.pi / 2, 0), WOOD, 12)
    rig = bpy.data.objects.new("rig", None); sc.collection.objects.link(rig)
    parts = []
    for y in (-0.75, 0.75):
        parts.append(box(f"run{y}", (4.6, 0.28, 0.22), (0, y, 0.51), WOOD, bevel=0.05))
    for x in (-1.8, -0.6, 0.6, 1.8):
        parts.append(box(f"cross{x}", (0.25, 2.0, 0.16), (x, 0, 0.70), WOOD, bevel=0.03))
    parts.append(stone("load", 4.1, 1.7, 1.1, (0, 0, 1.33)))
    for y in (-0.6, 0.6):  # ropes forward
        parts.append(cyl(f"rope{y}", 0.035, 30, (17.3, y * 2.2, 1.0), (0, math.pi / 2 - 0.035, -math.atan2(y * 2.2 - y, 15)), ROPE, 8))
    for p in parts: p.parent = rig
    key(rig, 1, location=Vector((0, 0, 0))); key(rig, LEN, location=Vector((7.5, 0, 0)))
    cam = camera((-4.5, -8.5, 2.2), (1.5, 0, 1.0), lens=26)
    key(cam, 1, location=Vector((-4.5, -8.5, 2.2))); key(cam, LEN, location=Vector((5.5, -7.5, 2.6)))
    tgt = bpy.data.objects.new("tgt", None); sc.collection.objects.link(tgt)
    key(tgt, 1, location=Vector((0.6, 0, 1.1))); key(tgt, LEN, location=Vector((8.0, 0, 1.1)))
    cn = cam.constraints.new("TRACK_TO"); cn.target = tgt; cn.track_axis = "TRACK_NEGATIVE_Z"; cn.up_axis = "UP_Y"

elif SHOT == "pit":
    # cutaway: earth block, front face at y=0 is the section the camera sees
    blk = box("earth", (40, 6, 30), (0, 3, -15), SOIL)
    top = box("turf", (40, 6, 0.18), (0, 3, 0.09), GRASS)
    bpy.ops.mesh.primitive_cube_add(size=1); cut = bpy.context.active_object
    cut.scale = (1.6, 5, 2.4); bpy.ops.object.transform_apply(scale=True)
    me = cut.data
    for v in me.vertices:  # sloped side on the left: widen top-left verts
        if v.co.x < 0 and v.co.z > 0: v.co.x -= 2.4
    cut.location = (1.2, 2.5, -1.0)
    for o in (blk, top):
        b = o.modifiers.new("cut", "BOOLEAN"); b.object = cut; b.operation = "DIFFERENCE"
    cut.hide_render = True; cut.hide_viewport = True
    back = box("backwall", (20, 0.5, 30), (0, 30, 5), CHALK); back.hide_render = True
    s = stone("rise", 1.1, 1.0, 4.1, (0, 0, 0), (0, 0, 0))
    # pivot at the stone's foot: parent to an empty at the base
    piv = bpy.data.objects.new("piv", None); sc.collection.objects.link(piv)
    s.parent = piv; s.location = (0, 1.2, 2.05)
    # lying flat on turf left of pit -> slides foot-first into pit -> stands up
    key(piv, 1, location=Vector((-6.5, 0, 0.55)), rotation_euler=Vector((0, math.radians(90), 0)))
    key(piv, 40, location=Vector((-6.5, 0, 0.55)), rotation_euler=Vector((0, math.radians(90), 0)))
    key(piv, 80, location=Vector((-0.6, 0, -1.9)), rotation_euler=Vector((0, math.radians(52), 0)))
    key(piv, 100, location=Vector((-0.4, 0, -2.1)), rotation_euler=Vector((0, math.radians(48), 0)))
    key(piv, 150, location=Vector((1.2, 0, -2.2)), rotation_euler=Vector((0, math.radians(0), 0)))
    key(piv, LEN, location=Vector((1.2, 0, -2.2)), rotation_euler=Vector((0, math.radians(0), 0)))
    fl = bpy.data.lights.new("fill", "SUN"); fl.energy = 2.0; fl.color = (1.0, 0.9, 0.78)
    fo = bpy.data.objects.new("fill", fl); sc.collection.objects.link(fo); fo.rotation_euler = (math.radians(70), 0, math.radians(-15))
    camera((-1.2, -17.5, 0.0), (-1.2, 0, -0.9), lens=30)

elif SHOT == "joints":
    ground()
    H = 4.1
    ups = [stone(f"u{i}", 2.1, 1.1, H, (x, 0, H / 2), (0, 0, 0)) for i, x in enumerate((-1.25, 1.25))]
    for i, x in enumerate((-1.25, 1.25)):  # tenons
        cyl(f"ten{i}", 0.22, 0.34, (x, 0, H + 0.12), (0, 0, 0), STONE, 20)
    lin = box("lintel", (4.6, 1.05, 0.8), (0, 0, 0), STONE, bevel=0.08, rough_stone=False)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.27, depth=0.6, location=(0, 0, 0)); hole = bpy.context.active_object
    hole.hide_render = True; hole.hide_viewport = True
    for i, x in enumerate((-1.25, 1.25)):
        b = lin.modifiers.new(f"h{i}", "BOOLEAN"); b.operation = "DIFFERENCE"
        bpy.ops.mesh.primitive_cylinder_add(radius=0.27, depth=0.7, location=(x, 0, -0.4)); h = bpy.context.active_object
        h.parent = lin; h.hide_render = True; h.hide_viewport = True; b.object = h
    lin.modifiers.move(0, len(lin.modifiers) - 1)  # bevel last
    # start high, tipped toward camera so the holes face us, then level and drop on
    key(lin, 1, location=Vector((0, -0.6, H + 2.6)), rotation_euler=Vector((math.radians(-68), 0, 0)))
    key(lin, 70, location=Vector((0, -0.4, H + 2.2)), rotation_euler=Vector((math.radians(-60), 0, 0)))
    key(lin, 130, location=Vector((0, 0, H + 1.3)), rotation_euler=Vector((0, 0, 0)))
    key(lin, 176, location=Vector((0, 0, H + 0.4)), rotation_euler=Vector((0, 0, 0)))
    key(lin, LEN, location=Vector((0, 0, H + 0.4)), rotation_euler=Vector((0, 0, 0)))
    cam = camera((0.4, -8.5, H + 1.1), (0, 0, H + 0.6), lens=32)
    key(cam, 1, location=Vector((0.4, -8.5, H + 1.1))); key(cam, LEN, location=Vector((-1.6, -8.0, H + 0.4)))
    tgt = bpy.data.objects.new("tgt", None); sc.collection.objects.link(tgt); tgt.location = (0, 0, H + 0.6)
    cn = cam.constraints.new("TRACK_TO"); cn.target = tgt; cn.track_axis = "TRACK_NEGATIVE_Z"; cn.up_axis = "UP_Y"

ease_all()
if "--still" in sys.argv:
    sc.frame_set(sc.frame_start)
    sc.render.filepath = OUT + f"/still_{SHOT}_{sc.frame_start}.png"
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
