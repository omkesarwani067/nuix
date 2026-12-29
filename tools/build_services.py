import bpy, math, sys
from math import sin, cos, pi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, hexc, rough=0.45, metal=0.05):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    lin = [(int(hexc[i:i+2], 16)/255)**2.2 for i in (0, 2, 4)]
    b.inputs["Base Color"].default_value = (*lin, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m
BLUE, MID, PALE, WHITE, NAVY = [mat(f"m{i}", c) for i, c in enumerate(["005ca8", "4f94cc", "bcd6ea", "f7faff", "092d4d"])]

def finish(o, m, parent, bevel):
    o.data.materials.append(m)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL"); mod.width = bevel; mod.segments = 3
    if parent: o.parent = parent
    return o
def box(p, loc, size, m, rot=(0,0,0), bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False)
    return finish(o, m, p, bevel)
def cyl(p, loc, r, h, m, rot=(0,0,0), r2=None, verts=48, bevel=0.03):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, m, p, bevel)
def ball(p, loc, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc)
    o = bpy.context.object; bpy.ops.object.shade_smooth()
    return finish(o, m, p, 0)
def ring(p, loc, R, r, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, location=loc, rotation=rot)
    return finish(bpy.context.object, m, p, 0)

# stepped amphitheatre
cyl(None, (0,0,-0.35), 9, 0.3, PALE, verts=96)
for i, R in enumerate([5.2, 6.1, 7.0, 7.9]):
    ring(None, (0,0,-0.2+i*0.22), R, 0.3, [PALE, MID, PALE, BLUE][i])
cyl(None, (0,0,0.25), 1.5, 0.9, WHITE); ring(None, (0,0,0.72), 1.5, 0.07, BLUE)

def empty(name, loc, rz=0):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e)
    e.location = loc; e.rotation_euler.z = rz
    return e
def anim(o, path, values, index):
    for f, v in values:
        getattr(o, path)[index] = v
        o.keyframe_insert(path, index=index, frame=f)

core = empty("core", (0,0,1.8))
ball(core, (0,0,0), 0.5, BLUE)
ring(core, (0,0,0), 0.85, 0.04, NAVY, (1.1,0,0)); ring(core, (0,0,0), 1.05, 0.03, MID, (-0.9,0.4,0))
anim(core, "rotation_euler", [(1,0), (121,2*pi)], 2)

for i in range(7):
    a = i*2*pi/7
    x, y = 3.2*sin(a), -3.2*cos(a)
    cyl(None, (x,y,0.1), 0.95, 0.6, WHITE); ring(None, (x,y,0.41), 0.95, 0.05, BLUE)
    g = empty(f"svc{i}", (x,y,0.55), a)
    f = empty(f"float{i}", (0,0,0)); f.parent = g
    if i == 0:    # sales: rising bars and arrow
        for k, h in enumerate([0.45, 0.75, 1.1]):
            box(f, (-0.45+k*0.45,0,h/2), (0.3,0.3,h), [PALE,MID,BLUE][k])
        box(f, (0,-0.22,1.15), (1.2,0.08,0.08), NAVY, (0,-0.55,0))
        cyl(f, (0.6,-0.22,1.52), 0.17, 0.32, NAVY, (0,pi/2-0.55,0), r2=0)
    elif i == 1:  # ERP: gears
        for cx, cz, R in [(-0.25,0.65,0.45), (0.45,1.3,0.28)]:
            ring(f, (cx,0,cz), R, 0.11, BLUE, (pi/2,0,0))
            for k in range(10):
                t = k*pi/5
                box(f, (cx+(R+0.13)*cos(t),0,cz+(R+0.13)*sin(t)), (0.14,0.2,0.12), BLUE, (0,-t,0))
    elif i == 2:  # software: monitor
        box(f, (0,0,1.0), (1.5,0.12,0.95), NAVY); box(f, (0,-0.07,1.0), (1.36,0.02,0.81), WHITE, bevel=0)
        for k, w in enumerate([0.9, 0.6, 1.0]):
            box(f, (-0.6+w/2,-0.09,1.25-k*0.22), (w,0.02,0.09), [BLUE,MID,PALE][k], bevel=0)
        cyl(f, (0,0,0.35), 0.09, 0.45, PALE); box(f, (0,0,0.1), (0.7,0.45,0.08), PALE)
    elif i == 3:  # AI: chip
        box(f, (0,0,0.85), (0.95,0.22,0.95), BLUE, bevel=0.1); ball(f, (0,-0.13,0.85), 0.22, WHITE)
        for k in range(-2, 3):
            box(f, (k*0.18,0,0.85), (0.07,0.08,1.3), NAVY); box(f, (0,0,0.85+k*0.18), (1.3,0.08,0.07), NAVY)
    elif i == 4:  # mobile
        box(f, (0,0,0.9), (0.75,0.13,1.45), NAVY, bevel=0.1); box(f, (0,-0.075,0.9), (0.65,0.02,1.3), WHITE, bevel=0)
        for k in range(6):
            box(f, (-0.16+(k%2)*0.32,-0.095,1.3-(k//2)*0.34), (0.24,0.02,0.24), [BLUE,MID][k%2])
    elif i == 5:  # blockchain: linked cubes
        pts = [(-0.55,0,0.4), (0,0,0.95), (0.55,0,1.5)]
        for k, p in enumerate(pts):
            box(f, p, (0.45,0.45,0.45), [BLUE,MID,BLUE][k], (0,0,0.5), 0.07)
        for p, q in zip(pts, pts[1:]):
            box(f, ((p[0]+q[0])/2,0,(p[2]+q[2])/2), (0.7,0.08,0.08), NAVY, (0,-pi/4,0))
    else:         # e-marketing: megaphone
        cyl(f, (0.1,0,1.0), 0.16, 1.0, BLUE, (0,pi/2,0), r2=0.55)
        ring(f, (0.6,0,1.0), 0.55, 0.06, WHITE, (0,pi/2,0))
        box(f, (-0.2,0,0.65), (0.14,0.16,0.5), NAVY, (0,0.3,0))
        for k in range(3): ball(f, (0.95+k*0.16,0,1.25+k*0.18), 0.07, MID)
    lift = 0.16 if i % 2 else 0.26
    anim(f, "location", [(1,0.1), (61,0.1+lift), (121,0.1)], 2)
    anim(f, "rotation_euler", [(1,-0.12), (61,0.12), (121,-0.12)], 2)

sc.frame_start, sc.frame_end = 1, 121
sc.render.fps = 30
out = sys.argv[-1]
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_animation_mode="SCENE")

if "PREVIEW" in __import__("os").environ:
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = (0,-11,6.5); cam.rotation_euler = (math.radians(63),0,0); cam.data.lens = 40
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); sc.collection.objects.link(sun)
    sun.data.energy = 2.5; sun.rotation_euler = (0.7,0.5,0)
    sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.6,0.7,0.85,1)
    sc.view_settings.view_transform = "Standard"
    sc.render.engine = "CYCLES"; sc.cycles.samples = 16
    sc.render.resolution_x, sc.render.resolution_y = 1000, 560
    sc.render.filepath = "/tmp/preview.png"; bpy.ops.render.render(write_still=True)
