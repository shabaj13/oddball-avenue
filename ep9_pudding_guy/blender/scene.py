"""Ep9 The Pudding Guy — 4 Bright Sunlit 3D Blender 5.3.1 EEVEE Sets
(0: Supermarket Aisle, 1: Stacked Pudding Garage, 2: Food Bank Dock, 3: Airport Gate).

Run check stills:
  blender -b -P scene.py -- --out work/stills --sets 0,1,2,3 --samples 8
"""
import bpy
import bmesh
import json
import math
import random
import sys
from pathlib import Path
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(k, d):
    return argv[argv.index(k) + 1] if k in argv else d


HERE = Path(__file__).resolve().parent
TEX = HERE / "data" / "tex"
OUT = Path(arg("--out", str(HERE.parent / "work" / "stills"))).resolve()
SAMPLES = int(arg("--samples", "8"))
SET_IDS = [int(x) for x in arg("--sets", "0,1,2,3").split(",")]
OUT.mkdir(parents=True, exist_ok=True)
RNG = random.Random(909)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.resolution_x, S.render.resolution_y = 1080, 1920
S.render.fps = 30
S.render.image_settings.file_format = "JPEG"
S.render.image_settings.quality = 95
S.render.engine = "BLENDER_EEVEE"

ee = S.eevee
for k, v in [("taa_render_samples", SAMPLES), ("use_shadows", True), ("use_raytracing", True), ("use_gtao", True)]:
    try:
        setattr(ee, k, v)
    except Exception:
        pass
try:
    ee.shadow_pool_size = "1024"
    ee.shadow_resolution_scale = 0.5
    ee.use_shadow_jitter_viewport = False
except Exception:
    pass
try:
    S.view_settings.view_transform = "AgX"
    S.view_settings.look = "AgX - Medium High Contrast"
    S.view_settings.exposure = 0.05
except Exception:
    pass


def hexc(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (a,)


# Bright daylight sky gradient
W = bpy.data.worlds.new("World")
S.world = W
W.use_nodes = True
wn, wl = W.node_tree.nodes, W.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.42
w_tc = wn.new("ShaderNodeTexCoord")
w_sep = wn.new("ShaderNodeSeparateXYZ")
w_ramp = wn.new("ShaderNodeValToRGB")
w_ramp.color_ramp.elements[0].color = hexc("#f2dcc0")
w_ramp.color_ramp.elements[-1].position = 0.45
w_ramp.color_ramp.elements[-1].color = hexc("#4a90d9")
wl.new(w_tc.outputs["Generated"], w_sep.inputs["Vector"])
wl.new(w_sep.outputs["Z"], w_ramp.inputs["Fac"])
wl.new(w_ramp.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])


def load_img(path: Path, non_color=False):
    img = bpy.data.images.load(str(path), check_existing=True)
    img.colorspace_settings.name = "Non-Color" if non_color else "sRGB"
    return img


def make_pbr(name, albedo, rough_img=None, norm_img=None, scale=(1, 1, 1), rough=0.7, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes["Principled BSDF"]
    bs.inputs["Metallic"].default_value = metal
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
    ti = nt.nodes.new("ShaderNodeTexImage")
    ti.image = load_img(TEX / albedo)
    nt.links.new(mp.outputs["Vector"], ti.inputs["Vector"])
    nt.links.new(ti.outputs["Color"], bs.inputs["Base Color"])
    if rough_img:
        tr = nt.nodes.new("ShaderNodeTexImage")
        tr.image = load_img(TEX / rough_img, True)
        nt.links.new(mp.outputs["Vector"], tr.inputs["Vector"])
        nt.links.new(tr.outputs["Color"], bs.inputs["Roughness"])
    else:
        bs.inputs["Roughness"].default_value = rough
    if norm_img:
        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = load_img(TEX / norm_img, True)
        nt.links.new(mp.outputs["Vector"], tn.inputs["Vector"])
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 1.6
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bs.inputs["Normal"])
    return m


def make_mat(name, hex_c, rough=0.55, metal=0.0, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = hexc(hex_c)
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bs.inputs:
        bs.inputs["Coat Weight"].default_value = coat
    if emit > 0:
        bs.inputs["Emission Color"].default_value = hexc(hex_c)
        bs.inputs["Emission Strength"].default_value = emit
    return m


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        n = poly.normal
        ax = max((abs(n.x), 0), (abs(n.y), 1), (abs(n.z), 2))[1]
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co.y / 3.0, co.z / 3.0) if ax == 0 else ((co.x / 3.0, co.z / 3.0) if ax == 1 else (co.x / 3.0, co.y / 3.0))
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(mat)
    S.collection.objects.link(o)
    return o


def add_plane_uv(name, w, h, loc, mat, rot=(0, 0, 0), ux=1, uy=1):
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)]]
    bm.faces.new(vs)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    uv = me.uv_layers.new(name="UVMap")
    uv.data[0].uv, uv.data[1].uv, uv.data[2].uv, uv.data[3].uv = (0, 0), (ux, 0), (ux, uy), (0, uy)
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(mat)
    S.collection.objects.link(o)
    return o


# Materials (4-5 bright hue families per set!)
m_tile = make_pbr("Tile", "tile_albedo.png", "tile_rough.png", "tile_normal.png", scale=(1, 1, 1))
m_conc = make_pbr("Conc", "concrete_albedo.png", "concrete_rough.png", "concrete_normal.png", scale=(2, 2, 2))
m_brick = make_pbr("Brick", "brick_albedo.png", "brick_rough.png", "brick_normal.png", scale=(1.4, 1.4, 1.4))
m_metal = make_mat("Metal", "#455264", rough=0.35, metal=0.80)
m_wood = make_mat("Wood", "#b8824c", rough=0.72)
m_cardboard = make_mat("Cardboard", "#c99c68", rough=0.88)
m_cream = make_mat("Cream", "#f0e7d6", rough=0.82)
m_teal = make_mat("Teal", "#1d8c86", rough=0.50)
m_crimson = make_mat("Crimson", "#d1323b", rough=0.45)
m_gold = make_mat("Gold", "#f5be2c", rough=0.42, coat=0.5)
m_sky = make_mat("SkyBlue", "#2b7ec9", rough=0.38)
m_green = make_mat("Green", "#2ca35a", rough=0.52)
m_choco = make_mat("Choco", "#5e3622", rough=0.40, coat=0.6)
m_lamp = make_mat("Lamp", "#fff5dc", rough=0.1, emit=8.0)

m_s_market = make_pbr("SignMarket", "sign_market.png", rough=0.35)
m_s_promo = make_pbr("SignPromo", "sign_promo.png", rough=0.35)
m_s_check = make_pbr("SignCheck", "sign_checkout.png", rough=0.35)
m_s_garage = make_pbr("SignGarage", "sign_garage.png", rough=0.35)
m_s_bank = make_pbr("SignBank", "sign_foodbank.png", rough=0.35)

# Soft radial contact shadow under every character (D7 — zero floating!)
m_shadow = bpy.data.materials.new("ContactShadow")
m_shadow.use_nodes = True
snt = m_shadow.node_tree
sbs = snt.nodes["Principled BSDF"]
sbs.inputs["Base Color"].default_value = (0.01, 0.01, 0.02, 1)
sbs.inputs["Roughness"].default_value = 1.0
stex = snt.nodes.new("ShaderNodeTexImage")
stex.image = load_img(TEX / "contact_shadow.png")
stex.extension = "CLIP"
snt.links.new(stex.outputs["Alpha"], sbs.inputs["Alpha"])

# Helper to spawn 3 Ricks-style 2D characters cleanly grounded in any set
CARD_DIR = Path(r"d:\Oddball Avenue\test_3s_hurdle_race\blender\data")
REF_ACTORS = []
if (CARD_DIR / "frames.json").is_file():
    rf = json.loads((CARD_DIR / "frames.json").read_text(encoding="utf-8"))
    REF_ACTORS = rf[min(60, len(rf) - 1)].get("actors", [])[:3]


def spawn_trio(ox, oy=2.0):
    offsets = [(-1.35, 0.3), (0.0, 0.0), (1.35, 0.45)]
    for i, (act, (dx, dy)) in enumerate(zip(REF_ACTORS, offsets)):
        bp = CARD_DIR / "cards" / act["bodyFile"]
        fp = CARD_DIR / "cards" / act["faceFile"]
        if not (bp.is_file() and fp.is_file()):
            continue

        def cmat(nm, pth):
            m = bpy.data.materials.new(nm)
            m.use_nodes = True
            nt = m.node_tree
            nt.nodes.clear()
            out = nt.nodes.new("ShaderNodeOutputMaterial")
            em = nt.nodes.new("ShaderNodeEmission")
            em.inputs["Strength"].default_value = 1.48
            tr = nt.nodes.new("ShaderNodeBsdfTransparent")
            mx = nt.nodes.new("ShaderNodeMixShader")
            tx = nt.nodes.new("ShaderNodeTexImage")
            tx.image = load_img(pth)
            tx.extension = "CLIP"
            nt.links.new(tx.outputs["Color"], em.inputs["Color"])
            nt.links.new(tx.outputs["Alpha"], mx.inputs["Fac"])
            nt.links.new(tr.outputs["BSDF"], mx.inputs[1])
            nt.links.new(em.outputs["Emission"], mx.inputs[2])
            nt.links.new(mx.outputs["Shader"], out.inputs["Surface"])
            return m

        sc = 1.05
        bw, bh = act["bodyW"] * sc, act["bodyH"] * sc
        o_b = add_plane_uv(f"B_{ox}_{i}", bw, bh, (ox + dx + (0.5 - act["bodyAnchorX"]) * bw, oy + dy, (act["bodyAnchorY"] - 0.5) * bh), cmat(f"BM_{ox}_{i}", bp), rot=(math.pi / 2, 0, 0))
        o_b.visible_shadow = False
        fw, fh = act["faceW"] * sc, act["faceH"] * sc
        o_f = add_plane_uv(f"F_{ox}_{i}", fw, fh, (ox + dx + (0.5 - act["faceAnchorX"]) * fw, oy + dy - 0.015, (act["faceAnchorY"] - 0.5) * fh), cmat(f"FM_{ox}_{i}", fp), rot=(math.pi / 2, 0, 0))
        o_f.visible_shadow = False
        o_sh = add_plane_uv(f"SH_{ox}_{i}", 0.92, 0.52, (ox + dx, oy + dy, 0.02), m_shadow)
        o_sh.visible_shadow = False


# ---------------- SET 0: Supermarket Aisle (X = 0) ----------------
ox = 0.0
add_plane_uv("S0_Floor", 16, 18, (ox, 2, 0), m_tile, ux=4, uy=4)
add_box("S0_Back", (16, 0.4, 7.5), (ox, 8.0, 3.75), m_cream)
add_plane_uv("S0_Sign", 6.2, 1.9, (ox, 7.75, 5.65), m_s_market, rot=(math.pi / 2, 0, 0))
add_plane_uv("S0_Promo", 2.9, 0.95, (ox - 2.35, 3.6, 3.78), m_s_promo, rot=(math.pi / 2, 0, math.radians(-10)))
add_plane_uv("S0_Check", 2.9, 0.95, (ox + 2.35, 3.6, 3.78), m_s_check, rot=(math.pi / 2, 0, math.radians(10)))
# Colorful pudding shelves on both sides!
cup_mats = [m_choco, m_gold, m_crimson, m_teal, m_sky]
for side in (-1, 1):
    add_box(f"S0_Rack_{side}", (1.1, 8.0, 3.2), (ox + side * 3.4, 4.0, 1.6), m_metal)
    for row in range(4):
        z = 0.55 + row * 0.72
        for col in range(8):
            y = 1.0 + col * 0.85
            add_box(f"S0_Cup_{side}_{row}_{col}", (0.42, 0.42, 0.34), (ox + side * 2.95, y, z), cup_mats[(row + col) % len(cup_mats)], bevel=0.03)
add_box("S0_Lamp1", (4.5, 0.4, 0.14), (ox, 3.5, 6.2), m_lamp)
spawn_trio(ox, 2.2)

# ---------------- SET 1: Stacked Pudding Garage (X = 30) ----------------
ox = 30.0
add_plane_uv("S1_Floor", 16, 18, (ox, 2, 0), m_conc, ux=3, uy=3)
add_box("S1_Back", (16, 0.4, 7.5), (ox, 8.0, 3.75), m_brick)
add_plane_uv("S1_Sign", 5.8, 1.8, (ox, 7.75, 5.2), m_s_garage, rot=(math.pi / 2, 0, 0))
# Towering stacked pudding crates!
for sx, col in [(-3.0, m_cardboard), (-1.9, m_gold), (2.1, m_crimson), (3.1, m_teal)]:
    for r in range(5):
        add_box(f"S1_Crate_{sx}_{r}", (0.95, 0.95, 0.72), (ox + sx, 4.4 + (r % 2) * 0.15, 0.36 + r * 0.72), col if r % 2 == 0 else m_cardboard, bevel=0.03)
spawn_trio(ox, 2.0)

# ---------------- SET 2: Food Bank Donation Dock (X = 60) ----------------
ox = 60.0
add_plane_uv("S2_Floor", 16, 18, (ox, 2, 0), m_conc, ux=3, uy=3)
add_box("S2_Back", (16, 0.4, 7.5), (ox, 8.0, 3.75), m_cream)
add_box("S2_Awning", (12.0, 2.6, 0.35), (ox, 6.6, 4.5), m_green, rot=(math.radians(14), 0, 0))
add_plane_uv("S2_Sign", 6.2, 1.9, (ox, 7.75, 6.05), m_s_bank, rot=(math.pi / 2, 0, 0))
# Sorting tables + cardboard barcode boxes
for sx in (-2.7, 2.7):
    add_box(f"S2_Table_{sx}", (2.2, 1.1, 0.9), (ox + sx, 4.0, 0.45), m_wood)
    add_box(f"S2_Box_{sx}", (0.85, 0.75, 0.65), (ox + sx, 4.0, 1.22), m_cardboard, bevel=0.02)
# Delivery van with windshield, headlights & rubber wheels (no plain blue box!)
add_box("S2_Truck", (2.6, 4.0, 2.2), (ox, 6.2, 1.45), m_sky, bevel=0.08)
add_box("S2_TruckWin", (2.1, 0.14, 0.72), (ox, 4.16, 1.85), m_metal, bevel=0.02)
for sx in (-0.85, 0.85):
    add_box(f"S2_TruckHL_{sx}", (0.42, 0.12, 0.22), (ox + sx, 4.16, 0.92), m_lamp)
    add_box(f"S2_TruckTire_{sx}", (0.42, 0.75, 0.68), (ox + sx * 1.12, 4.7, 0.34), m_metal, bevel=0.06)
spawn_trio(ox, 2.0)

# ---------------- SET 3: Airport Departure Gate (X = 90) ----------------
ox = 90.0
add_plane_uv("S3_Floor", 16, 18, (ox, 2, 0), m_tile, ux=4, uy=4)
add_box("S3_Back", (16, 0.4, 7.5), (ox, 8.0, 3.75), m_sky)
add_plane_uv("S3_Sign", 6.0, 1.85, (ox, 7.75, 5.2), m_s_promo, rot=(math.pi / 2, 0, 0))
for sx in (-2.8, 2.8):
    add_box(f"S3_Pillar_{sx}", (0.7, 0.7, 7.0), (ox + sx, 5.2, 3.5), m_cream)
    add_box(f"S3_Seat_{sx}", (1.9, 0.7, 0.55), (ox + sx, 4.2, 0.35), m_crimson, bevel=0.05)
add_box("S3_Counter", (3.6, 1.0, 1.1), (ox, 5.6, 0.55), m_teal, bevel=0.04)
spawn_trio(ox, 2.0)

# ---------------- Ricks-Safe High-Contrast Lighting ----------------
ld_sun = bpy.data.lights.new("KeySun", type="SUN")
ld_sun.energy = 5.0
ld_sun.color = (1.0, 0.93, 0.80)
ld_sun.angle = math.radians(2.2)
lo_sun = bpy.data.objects.new("KeySun", ld_sun)
lo_sun.rotation_euler = (math.radians(52), math.radians(-16), math.radians(28))
S.collection.objects.link(lo_sun)

ld_fill = bpy.data.lights.new("CoolFill", type="AREA")
ld_fill.energy = 16.0
ld_fill.color = (0.76, 0.86, 1.0)
ld_fill.size = 12.0
lo_fill = bpy.data.objects.new("CoolFill", ld_fill)
S.collection.objects.link(lo_fill)

cd = bpy.data.cameras.new("Cam")
cam = bpy.data.objects.new("Cam", cd)
S.collection.objects.link(cam)
S.camera = cam

SET_NAMES = ["s0_supermarket", "s1_garage", "s2_foodbank", "s3_airport"]
for sid in SET_IDS:
    ox = sid * 30.0
    lo_fill.location = (ox + 5.0, -4.5, 4.5)
    lo_fill.rotation_euler = (math.radians(65), 0, math.radians(30))
    cam.location = (ox + 0.55, -5.2, 1.95)
    d = Vector((ox, 3.6, 1.85)) - cam.location
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = d.to_track_quat("-Z", "Y")
    cd.angle_y = math.radians(54)
    outp = OUT / f"{SET_NAMES[sid]}.jpg"
    S.render.filepath = str(outp)
    bpy.ops.render.render(write_still=True)
    print(f"Rendered {outp}", flush=True)
