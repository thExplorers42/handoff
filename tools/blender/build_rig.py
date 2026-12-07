"""Quarter Turn: crafted practice rig, built headless in Blender (fresh script for this project).

Technique (learned from Saurabh's Ink and Ivory build, re-written from scratch here):
real-world scale, bevelled edges, smooth shading by angle, CC0 PBR textures (Poly Haven,
ambientCG), and a Cycles bake of lighting + ambient occlusion into one texture per asset.
The Lens draws the baked texture unlit, so the look is identical on every device and stays
bright on the additive Spectacles display.

Exports (to Quarter Turn/Assets/Rig/):
  qt_rig_static.glb  bench, panel, isolator plate, socket, rail, conduit (origin = rig root)
  qt_iso_knob.glb    knurled knob + T-handle            (origin = isolator pivot)
  qt_plug.glb        industrial plug + cable stub         (origin = plug pivot)

Coordinates are written in the Lens rig space (centimetres, Y up, +Z toward the learner) and
converted to Blender metres (Z up) by L(). Run:
  nice -n 10 Blender -b -t 4 --python tools/blender/build_rig.py -- [--samples 64] [--only static,knob,plug]
"""
import math
import os
import sys

import bmesh
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TEX = os.path.join(HERE, "textures")
OUT = os.path.join(ROOT, "Quarter Turn", "Assets", "Rig")
BAKED = os.path.join(HERE, "out")  # baked PNGs stay out of the Lens project; the GLBs embed them

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SAMPLES = int(argv[argv.index("--samples") + 1]) if "--samples" in argv else 64
ONLY = set(argv[argv.index("--only") + 1].split(",")) if "--only" in argv else {"static", "knob", "plug"}

# Rig layout, shared with lens-source/QuarterTurn.ts.
ISO = (-14.0, 11.5, -2.0)          # isolator housing origin (panel face)
CPL = (9.0, 11.5, -2.0)            # coupler housing origin
ISO_PIVOT = (ISO[0], ISO[1], ISO[2] + 4.0)
PLUG_PIVOT = (CPL[0] + 6.0, CPL[1], CPL[2] + 4.2)


def L(x, y, z):
    """Lens rig cm -> Blender metres."""
    return (x / 100.0, -z / 100.0, y / 100.0)


# ---------------------------------------------------------------- scene and materials

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 4
    scene.render.bake.margin = 6
    world = bpy.data.worlds.new("bake_world")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (1, 1, 1, 1)
    bg.inputs["Strength"].default_value = 0.62
    scene.world = world
    # Soft key light from the upper left, toward the learner (matches the procedural fallback).
    sun = bpy.data.lights.new("key", "SUN")
    sun.energy = 1.15
    sun.angle = math.radians(28)
    key = bpy.data.objects.new("key", sun)
    scene.collection.objects.link(key)
    key.rotation_euler = (math.radians(52), 0, math.radians(-32))


IMAGES = {}


def image(path):
    if path not in IMAGES:
        img = bpy.data.images.load(os.path.join(TEX, path))
        if "Color" not in path and "diff" not in path:
            img.colorspace_settings.name = "Non-Color"
        IMAGES[path] = img
    return IMAGES[path]


SETS = {
    "painted": ("PaintedMetal004/PaintedMetal004_1K-JPG_Color.jpg", "PaintedMetal004/PaintedMetal004_1K-JPG_NormalGL.jpg",
                "PaintedMetal004/PaintedMetal004_1K-JPG_Roughness.jpg"),
    "metal": ("Metal009/Metal009_1K-JPG_Color.jpg", "Metal009/Metal009_1K-JPG_NormalGL.jpg",
              "Metal009/Metal009_1K-JPG_Roughness.jpg"),
    "rubber": ("Rubber004/Rubber004_1K-JPG_Color.jpg", "Rubber004/Rubber004_1K-JPG_NormalGL.jpg",
               "Rubber004/Rubber004_1K-JPG_Roughness.jpg"),
    "plastic": ("Plastic006/Plastic006_1K-JPG_Color.jpg", "Plastic006/Plastic006_1K-JPG_NormalGL.jpg",
                "Plastic006/Plastic006_1K-JPG_Roughness.jpg"),
    "wood": ("wood_table_001/wood_table_001_diff_1k.jpg", "wood_table_001/wood_table_001_nor_gl_1k.jpg",
             "wood_table_001/wood_table_001_rough_1k.jpg"),
}

MATS = {}


def material(name, tint, kind, scale=6.0, detail=0.35, normal=0.6, tex_tint=False):
    """PBR material: a tint modulated by a CC0 texture set, box-projected in object space."""
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    n = nt.nodes
    bsdf = n["Principled BSDF"]
    coord = n.new("ShaderNodeTexCoord")
    mapping = n.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    color_path, normal_path, rough_path = SETS[kind]

    def tex(path):
        t = n.new("ShaderNodeTexImage")
        t.image = image(path)
        t.projection = "BOX"
        t.projection_blend = 0.25
        nt.links.new(mapping.outputs["Vector"], t.inputs["Vector"])
        return t

    col = tex(color_path)
    if tex_tint:
        # Use the texture's own colour (wood), brightened toward the tint.
        mix = n.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(col.outputs["Color"], mix.inputs["A"])
        mix.inputs["B"].default_value = (*tint, 1)
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        # Grey detail from the texture, multiplied into the tint.
        bw = n.new("ShaderNodeRGBToBW")
        nt.links.new(col.outputs["Color"], bw.inputs["Color"])
        ramp = n.new("ShaderNodeMapRange")
        ramp.inputs["To Min"].default_value = 1.0 - detail
        ramp.inputs["To Max"].default_value = 1.0
        nt.links.new(bw.outputs["Val"], ramp.inputs["Value"])
        mix = n.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs["A"].default_value = (*tint, 1)
        nt.links.new(ramp.outputs["Result"], mix.inputs["B"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    nm = n.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = normal
    nt.links.new(tex(normal_path).outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(tex(rough_path).outputs["Color"], bsdf.inputs["Roughness"])
    bsdf.inputs["Metallic"].default_value = 0.0
    MATS[name] = m
    return m


def palette():
    return {
        "wood": material("wood", (2.3, 2.0, 1.75), "wood", scale=1.6, tex_tint=True),
        "panel": material("panel", (0.62, 0.70, 0.80), "painted", scale=3.0, detail=0.25),
        "apron": material("apron", (0.34, 0.49, 0.78), "painted", scale=3.0, detail=0.25),
        "plate": material("plate", (0.88, 0.90, 0.93), "painted", scale=5.0, detail=0.18),
        "steel": material("steel", (0.84, 0.88, 0.93), "metal", scale=8.0, detail=0.3),
        "yellow": material("yellow", (1.0, 0.80, 0.12), "plastic", scale=10.0, detail=0.12),
        "red": material("red", (0.95, 0.20, 0.16), "plastic", scale=10.0, detail=0.12),
        "white": material("white", (0.97, 0.97, 0.95), "plastic", scale=10.0, detail=0.08),
        "print": material("print", (0.10, 0.11, 0.13), "plastic", scale=10.0, detail=0.05, normal=0.1),
        "knob": material("knob", (0.58, 0.62, 0.68), "rubber", scale=12.0, detail=0.25),
        "blue": material("blue", (0.36, 0.52, 0.98), "plastic", scale=10.0, detail=0.12),
        "blue_light": material("blue_light", (0.66, 0.76, 1.0), "plastic", scale=10.0, detail=0.12),
        "rubber": material("rubber", (0.42, 0.45, 0.50), "rubber", scale=14.0, detail=0.3),
        "brass": material("brass", (1.0, 0.80, 0.42), "metal", scale=20.0, detail=0.2),
    }


# ---------------------------------------------------------------- primitives (Lens coordinates)

def new_object(name, verts, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    return obj


def bevel(obj, width_cm=0.25, segments=2, angle=40):
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = width_cm / 100.0
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(angle)
    mod.miter_outer = "MITER_ARC"
    return obj


def rot_z(angle, p):
    c, s = math.cos(angle), math.sin(angle)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2])


def box(name, center, size, mat, rz=0.0, bev=0.25, origin=(0, 0, 0)):
    cx, cy, cz = center
    hx, hy, hz = size[0] / 2, size[1] / 2, size[2] / 2
    corners = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                p = rot_z(rz, (sx * hx, sy * hy, sz * hz))
                corners.append(L(cx + p[0] - origin[0], cy + p[1] - origin[1], cz + p[2] - origin[2]))
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    obj = new_object(name, corners, faces, mat)
    if bev > 0:
        bevel(obj, min(bev, min(size) * 0.3))
    return obj


def lathe(name, profile, segments, mat, axis="z", at=(0, 0, 0), knurl=(0, 0.0), offset=(0, 0), origin=(0, 0, 0), bev=0.0):
    """Surface of revolution in Lens space. profile: [(r, h, knurled?)], axis 'z' or 'x'."""
    verts, faces = [], []
    count, depth = knurl
    for i, point in enumerate(profile):
        r, h = point[0], point[1]
        k = len(point) > 2 and point[2]
        for j in range(segments):
            t = 2 * math.pi * j / segments
            rr = r * (1 - depth * (0.5 + 0.5 * math.cos(count * t))) if (k and count) else r
            a = rr * math.cos(t) + offset[0]
            b = rr * math.sin(t) + offset[1]
            if axis == "z":
                p = (a + at[0], b + at[1], h + at[2])
            else:
                p = (h + at[0], a + at[1], b + at[2])
            verts.append(L(p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]))
    for i in range(len(profile) - 1):
        for j in range(segments):
            a = i * segments + j
            b = i * segments + (j + 1) % segments
            faces.append((a, b, b + segments, a + segments))
    obj = new_object(name, verts, faces, mat)
    if bev > 0:
        bevel(obj, bev, 2, 50)
    return obj


def text(name, body, center, size_cm, mat, depth_cm=0.12, origin=(0, 0, 0)):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.size = size_cm / 100.0
    curve.extrude = depth_cm / 200.0
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    # Text lies in Blender XY; stand it up to face the learner (Lens +Z = Blender -Y).
    obj.rotation_euler = (math.radians(90), 0, 0)
    obj.location = L(center[0] - origin[0], center[1] - origin[1], center[2] - origin[2])
    obj.data.materials.append(mat)
    return obj


def screw(name, at, mat, r=0.9, origin=(0, 0, 0)):
    parts = [lathe(name, [(0, 0), (r, 0), (r, 0.3), (r * 0.8, 0.5), (0, 0.6)], 16, mat, "z", at, origin=origin)]
    parts.append(box(name + " slot", (at[0], at[1], at[2] + 0.62), (r * 1.4, 0.22, 0.12), MATS["print"], rz=0.6,
                     bev=0, origin=origin))
    return parts


# ---------------------------------------------------------------- assets

def build_static(M):
    objs = []
    # Bench: wooden top, painted front apron (carries the nameplate and buttons), steel legs.
    objs.append(box("bench top", (0, -1.4, 5), (64, 2.8, 34), M["wood"], bev=0.5))
    objs.append(box("apron", (0, -7.8, 21.4), (64, 10, 1.6), M["apron"], bev=0.35))
    for y in (-2.95, -12.65):
        objs.append(box("apron trim", (0, y, 22.25), (64, 0.5, 0.5), M["steel"], bev=0.12))
    for x in (-30, 30):
        for z in (-10, 19):
            objs.append(box("leg", (x, -42, z), (2.6, 78, 2.6), M["steel"], bev=0.3))
    objs.append(box("stretcher", (0, -60, 19), (60, 2, 1.6), M["steel"], bev=0.25))
    # Practice panel: painted sheet with a steel frame lip, rear braces and a pip tray.
    objs.append(box("panel", (0, 11.5, -4.5), (60, 23, 5), M["panel"], bev=0.4))
    objs.append(box("lip top", (0, 23.5, -2.2), (61.4, 1.4, 1.6), M["steel"], bev=0.3))
    for x in (-30.1, 30.1):
        objs.append(box("lip side", (x, 11.5, -2.2), (1.4, 24.4, 1.6), M["steel"], bev=0.3))
    for x in (-24, 24):
        objs.append(box("brace", (x, 6, -9), (1.6, 12, 4), M["steel"], bev=0.25))
    objs.append(box("pip tray", (-12, 25.6, -3.2), (14, 3.4, 2.6), M["steel"], bev=0.4))

    # Isolator cover plate with screws, the yellow bezel collar and a printed legend.
    ix, iy, iz = ISO
    objs.append(box("isolator plate", (ix, iy, iz + 0.7), (21, 21, 1.4), M["plate"], bev=0.45))
    for sx in (-1, 1):
        for sy in (-1, 1):
            objs += screw("plate screw", (ix + sx * 8.9, iy + sy * 8.9, iz + 1.4), M["steel"])
    objs.append(lathe("bezel", [(5.5, 1.4), (6.9, 1.4), (6.9, 2.0), (6.4, 2.6), (5.5, 2.6), (5.5, 1.4)], 64,
                      M["yellow"], "z", (ix, iy, iz)))
    objs.append(text("legend 0", "0", (ix - 3.6, iy + 6.9, iz + 1.45), 1.5, M["print"]))
    objs.append(text("legend 1", "I", (ix + 6.9, iy + 3.4, iz + 1.45), 1.5, M["print"]))

    # Coupler: flange plate, mounting block, socket barrel (mouth toward the plug), hinged lid.
    cx, cy, cz = CPL
    ax = cz + 4.2
    objs.append(box("socket flange", (cx - 5.5, cy, cz + 0.45), (10, 12.4, 0.9), M["plate"], bev=0.3))
    for sx in (-1, 1):
        for sy in (-1, 1):
            objs += screw("flange screw", (cx - 5.5 + sx * 3.8, cy + sy * 5.0, cz + 0.9), M["steel"], r=0.7)
    objs.append(box("socket block", (cx - 5.6, cy, cz + 2.2), (7.6, 7.6, 2.8), M["steel"], bev=0.35))
    objs.append(lathe("socket barrel", [(0, -9.2), (3.8, -9.2), (3.8, -1.3), (4.4, -1.0), (4.4, -0.1), (3.2, -0.1),
                                        (3.2, -1.2), (0, -1.2)], 64, M["blue"], "x", (cx, cy, ax)))
    objs.append(lathe("socket band", [(0, -7.5), (4.0, -7.5), (4.0, -6.6), (0, -6.6)], 64, M["blue_light"], "x",
                      (cx, cy, ax)))
    objs.append(box("socket lid", (cx - 1.6, cy + 5.4, ax + 0.4), (0.8, 3.0, 7.4), M["blue"], rz=-0.35, bev=0.25))
    objs.append(box("lid hinge", (cx - 1.9, cy + 4.1, ax + 0.4), (1.0, 1.0, 6.0), M["steel"], bev=0.2))
    # Guide rail on stand-offs, under the plug.
    objs.append(box("rail", (cx + 6, cy - 6.8, cz + 2.9), (16, 1.2, 1.4), M["steel"], bev=0.25))
    for x in (-1.2, 13.2):
        objs.append(box("standoff", (cx + x, cy - 6.8, cz + 1.1), (1.2, 1.2, 2.2), M["steel"], bev=0.2))
    # Cable gland under the socket block and a ribbed conduit down into the bench.
    gx, gy, gz = cx - 5.6, cy - 3.8, cz + 2.2
    objs.append(vertical_lathe("gland nut", [(0, 0), (1.55, 0), (1.55, -0.9), (0, -0.9)], 6, M["steel"], (gx, gy, gz)))
    objs.append(vertical_lathe("gland dome", [(0, -0.9), (1.2, -0.9), (1.0, -1.8), (0.7, -2.1), (0, -2.1)], 24,
                               M["steel"], (gx, gy, gz)))
    ribs = [(0, -2.0)]
    y = -2.0
    while y > -gy + 0.9:
        ribs += [(0.78, y), (0.78, y - 0.35), (0.66, y - 0.45), (0.66, y - 0.8)]
        y -= 0.8
    ribs += [(0, y)]
    objs.append(vertical_lathe("conduit", ribs, 16, M["rubber"], (gx, gy, gz)))
    return objs


def vertical_lathe(name, profile, segments, mat, at, origin=(0, 0, 0)):
    """Lathe around the Lens Y axis (h along +Y)."""
    verts, faces = [], []
    for r, h in profile:
        for j in range(segments):
            t = 2 * math.pi * j / segments + (math.pi / segments if segments == 6 else 0)
            p = (r * math.cos(t) + at[0], h + at[1], r * math.sin(t) + at[2])
            verts.append(L(p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]))
    for i in range(len(profile) - 1):
        for j in range(segments):
            a = i * segments + j
            b = i * segments + (j + 1) % segments
            faces.append((a, b, b + segments, a + segments))
    return new_object(name, verts, faces, mat)


def build_knob(M):
    o = ISO_PIVOT
    ix, iy, iz = ISO
    objs = []
    objs.append(lathe("knob", [(0, 1.7), (5.1, 1.7), (5.1, 2.3), (4.7, 2.7), (4.7, 2.95), (4.7, 3.15, 1), (4.7, 5.05, 1),
                               (4.7, 5.3), (4.3, 5.8), (3.4, 6.05), (0, 6.05)], 120, M["knob"], "z", (ix, iy, iz),
                      knurl=(40, 0.07), origin=o))
    objs.append(box("handle bar", (ix, iy, iz + 6.85), (2.8, 10.4, 2.3), M["red"], bev=0.5, origin=o))
    for y in (-5.2, 5.2):
        objs.append(lathe("handle end", [(0, 5.7), (1.4, 5.7), (1.4, 7.95), (1.2, 8.15), (0, 8.15)], 32, M["red"], "z",
                          (ix, iy + y, iz), origin=o))
    objs.append(lathe("handle boss", [(0, 5.5), (2.6, 5.5), (2.6, 6.2), (2.2, 6.5), (0, 6.5)], 40, M["red"], "z",
                      (ix, iy, iz), origin=o))
    objs.append(box("pointer stripe", (ix, iy + 2.0, iz + 8.05), (0.8, 5.0, 0.12), M["white"], bev=0, origin=o))
    objs.append(box("pointer tip", (ix, iy + 5.2, iz + 8.2), (1.1, 1.1, 0.12), M["white"], rz=math.pi / 4, bev=0,
                    origin=o))
    return objs


def build_plug(M):
    o = PLUG_PIVOT
    cx, cy, cz = CPL
    at = (cx, cy, cz + 4.2)
    objs = []
    for py, pz in ((0, 1.7), (1.5, -0.85), (-1.5, -0.85)):
        objs.append(lathe("pin", [(0, -2.2), (0.45, -2.2), (0.45, 0.1), (0, 0.1)], 14, M["brass"], "x", at,
                          offset=(py, pz), origin=o))
    objs.append(lathe("nose", [(0, -0.1), (3.1, -0.1), (3.1, 0.6), (0, 0.6)], 48, M["blue"], "x", at, origin=o))
    objs.append(lathe("coupling ring", [(0, 0.4), (3.6, 0.4), (4.0, 0.7), (4.0, 0.95, 1), (4.0, 3.05, 1), (4.0, 3.3),
                                        (3.6, 3.6), (0, 3.6)], 96, M["blue"], "x", at, knurl=(28, 0.06), origin=o))
    objs.append(lathe("body", [(0, 3.4), (3.3, 3.4), (3.3, 4.4), (3.55, 4.55), (3.55, 4.9), (3.3, 5.05), (3.3, 5.6),
                               (3.55, 5.75), (3.55, 6.1), (3.3, 6.25), (3.3, 7.0), (2.9, 7.9), (2.0, 8.5), (0, 8.5)],
                      64, M["blue_light"], "x", at, origin=o))
    objs.append(lathe("strain relief", [(0, 8.3), (2.0, 8.3), (1.85, 9.2), (1.6, 9.3), (1.6, 9.5), (1.75, 9.6),
                                        (1.55, 10.4), (1.35, 10.5), (1.35, 10.7), (1.45, 10.8), (1.25, 11.4),
                                        (0, 11.4)], 40, M["rubber"], "x", at, origin=o))
    objs.append(lathe("cable", [(0, 11.2), (1.0, 11.2), (1.0, 12.4), (0.75, 12.8), (0, 12.8)], 24, M["rubber"], "x",
                      at, origin=o))
    objs.append(box("index fin", (at[0] + 2, at[1] - 4.6, at[2]), (0.6, 1.8, 0.8), M["yellow"], bev=0.1, origin=o))
    return objs


# ---------------------------------------------------------------- bake and export

def finish(name, objs, size):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = name
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    # Bake UVs.
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")
    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    # Bake lighting + AO + colour into one image.
    img = bpy.data.images.new(name + "_baked", size, size)
    for mat in obj.data.materials:
        node = mat.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = img
        mat.node_tree.nodes.active = node
    bake = bpy.context.scene.render.bake
    bake.use_pass_direct = True
    bake.use_pass_indirect = True
    bake.use_pass_color = True
    bpy.ops.object.bake(type="DIFFUSE", margin=6, use_clear=True)
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(BAKED, exist_ok=True)
    png = os.path.join(BAKED, name + "_baked.png")
    img.filepath_raw = png
    img.file_format = "PNG"
    img.save()
    # Export with one plain material carrying the baked texture (metallic 0, roughness 0.8, set explicitly).
    baked = bpy.data.materials.new(name + "_mat")
    baked.use_nodes = True
    bsdf = baked.node_tree.nodes["Principled BSDF"]
    t = baked.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = img
    baked.node_tree.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.8
    obj.data.materials.clear()
    obj.data.materials.append(baked)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    glb = os.path.join(OUT, name + ".glb")
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=True, export_apply=True,
                              export_yup=True, export_image_format="JPEG", export_jpeg_quality=90)
    print(f"EXPORTED {name}: {tris} triangles -> {glb}")
    return obj


def main():
    reset()
    M = palette()
    builds = [("static", "qt_rig_static", build_static, 2048), ("knob", "qt_iso_knob", build_knob, 1024),
              ("plug", "qt_plug", build_plug, 1024)]
    for key, name, fn, size in builds:
        if key not in ONLY:
            continue
        for obj in list(bpy.context.scene.objects):
            if obj.type == "MESH":
                bpy.data.objects.remove(obj)
        finish(name, fn(M), size)


main()
