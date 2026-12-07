"""Render the exported Quarter Turn GLBs from the learner's viewpoint, showing the baked textures unlit."""
import math, os, sys
import bpy
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
RIG = os.path.join(ROOT, "Quarter Turn", "Assets", "Rig")
out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.join(HERE, "out", "preview.png")
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
for name, loc in (("qt_rig_static", (0, 0, 0)), ("qt_iso_knob", (-14, 11.5, 2)), ("qt_plug", (15, 11.5, 2.2))):
    bpy.ops.import_scene.gltf(filepath=os.path.join(RIG, name + ".glb"))
    for o in bpy.context.selected_objects:
        o.location = (o.location[0] + loc[0] / 100, o.location[1] - loc[2] / 100, o.location[2] + loc[1] / 100)
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree; bsdf = nt.nodes.get("Principled BSDF")
    tex = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None)
    if bsdf and tex:
        em = nt.nodes.new("ShaderNodeEmission"); nt.links.new(tex.outputs["Color"], em.inputs["Color"])
        outn = nt.nodes["Material Output"]; nt.links.new(em.outputs["Emission"], outn.inputs["Surface"])
cam = bpy.data.cameras.new("cam"); cam.angle = math.radians(46)
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -1.0, 0.24)
co.rotation_euler = (math.radians(90 - 8), 0, 0)
w = bpy.data.worlds.new("w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.05, 0.05, 0.06, 1); sc.world = w
sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE_NEXT"
sc.render.resolution_x, sc.render.resolution_y = 1100, 820
sc.view_settings.view_transform = "Standard"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("PREVIEW", out)
