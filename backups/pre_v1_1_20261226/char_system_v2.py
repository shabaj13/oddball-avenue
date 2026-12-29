"""
Oddball Avenue — Reusable Blender 5.3.1 2D/2.5D Stickman-Cartoon Character System
Ricks Clips-inspired graphic characters inside a 3D world:
  - Large rounded bean-shaped white heads (shallow 2.5D depth, slightly wider than tall)
  - Consistent near-black inverted-hull outlines (#0E0E13, backface culled)
  - Separate controllable facial layers (eyes, pupils, lids, brows, 10 mouth shapes, blush, sweat)
  - Minimal pill/pear torso, flat graphic clothing, thin stickman arms/legs, dark mitten hands, oval shoes
  - Clean Armature rig + custom facial properties + 12 expressions + 12 reusable Actions
  - Characters face -Y (standard Blender front view), +Z is up, feet planted flush at Z=0.000
"""
import math
import bpy
from mathutils import Euler, Matrix, Vector

INK_HEX = (0.012, 0.012, 0.018, 1.0)
WHITE_FACE = (0.985, 0.978, 0.955, 1.0)
SHIRT_WHITE = (0.99, 0.99, 0.99, 1.0)
MOUTH_DARK = (0.20, 0.03, 0.05, 1.0)
TONGUE_PINK = (0.88, 0.42, 0.46, 1.0)
TEETH_WHITE = (1.0, 1.0, 1.0, 1.0)
SWEAT_BLUE = (0.45, 0.80, 0.98, 1.0)
BLUSH_PINK = (0.96, 0.56, 0.54, 1.0)
FRECKLE_BROWN = (0.50, 0.34, 0.20, 1.0)
GOLD_HEX = (0.95, 0.68, 0.02, 1.0)


def hex_rgba(hx: str):
    h = hx.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    # sRGB -> linear approximation for Blender shaders
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), 1.0)


# ================= CHARACTER SPECIFICATIONS =================
CHAR_SPECS = {
    "bobby": {
        "name": "Bobby Brown",
        "role": "CHAR-02  •  Red Hoodie Customer (The Dramatic Hothead)",
        "heads_tall": "~3.15 heads",
        "personality": "Fast, frustrated, aggressive pointing, head shaking, hands-on-hips",
        "colors": {
            "primary": "#E62E2D",     # Red hoodie
            "shade": "#B91C1C",       # Pocket / cuff shade
            "cap": "#F27D16",         # Backwards orange cap
            "cap_dark": "#C85E0B",    # Snapback strap
            "hair": "#3B281B",        # Dark brown hair tuft
            "shoe": "#E62E2D",
            "strings": "#F7F5EE",
        },
        "dims": {
            "head_rx": 0.315, "head_ry": 0.205, "head_rz": 0.270,
            "torso_rx": 0.205, "torso_ry": 0.135, "torso_h": 0.44,
            "hip_z": 0.48, "leg_dx": 0.088, "leg_r": 0.026,
            "arm_r": 0.025, "arm_len": 0.34, "hand_r": 0.058,
            "shoe_sx": 0.068, "shoe_sy": 0.115, "shoe_sz": 0.045,
            "brow_thick": 0.019,
        },
        "style": "hoodie_cap",
        "has_cap": True,
        "has_freckles": False,
        "has_shades": False,
    },
    "jack": {
        "name": "Jack Miller",
        "role": "CHAR-01  •  Brown-Haired Customer (The Sarcastic Straight-Man)",
        "heads_tall": "~3.25 heads",
        "personality": "Slow, deadpan, sleepy side-eye, relaxed slouch, subtle shrugs",
        "colors": {
            "primary": "#0077E6",     # Open blue jacket
            "shade": "#0059B0",       # Jacket trim
            "shirt": "#FF6B00",       # Orange tee
            "hair": "#4A3525",        # Tousled brown hair
            "shoe": "#0077E6",
        },
        "dims": {
            "head_rx": 0.300, "head_ry": 0.198, "head_rz": 0.265,
            "torso_rx": 0.180, "torso_ry": 0.125, "torso_h": 0.47,
            "hip_z": 0.52, "leg_dx": 0.078, "leg_r": 0.023,
            "arm_r": 0.022, "arm_len": 0.36, "hand_r": 0.052,
            "shoe_sx": 0.062, "shoe_sy": 0.112, "shoe_sz": 0.042,
            "brow_thick": 0.017,
        },
        "style": "open_jacket",
        "has_cap": False,
        "has_freckles": False,
        "has_shades": False,
    },
    "richie": {
        "name": "Richie Rich",
        "role": "CHAR-04  •  Purple Cashier (The Arrogant Salesman)",
        "heads_tall": "~3.35 heads",
        "personality": "Slow confident glides, smug posture, sunglasses retained permanently, receipt flex",
        "colors": {
            "primary": "#6A28C6",     # Purple suit
            "shade": "#531DA3",       # Lapels
            "shirt": "#FFFFFF",       # Open V dress shirt
            "gold": "#F2B705",        # Orange-gold pendant & chain
            "hair": "#16161B",        # Sleek dark pompadour
            "shoe": "#17171D",        # Dress shoes
        },
        "dims": {
            "head_rx": 0.302, "head_ry": 0.198, "head_rz": 0.268,
            "torso_rx": 0.212, "torso_ry": 0.128, "torso_h": 0.50,
            "hip_z": 0.56, "leg_dx": 0.084, "leg_r": 0.023,
            "arm_r": 0.023, "arm_len": 0.38, "hand_r": 0.054,
            "shoe_sx": 0.060, "shoe_sy": 0.122, "shoe_sz": 0.038,
            "brow_thick": 0.017,
        },
        "style": "suit",
        "has_cap": False,
        "has_freckles": False,
        "has_shades": True,
    },
    "timmy": {
        "name": "Timmy",
        "role": "CHAR-03  •  Green Jacket Customer (The Enthusiastic Wildcard)",
        "heads_tall": "~3.00 heads",
        "personality": "Fast, bouncy, wide-eyed excitement, energetic hands & phone reactions",
        "colors": {
            "primary": "#1FA84F",     # Green hoodie/jacket
            "shade": "#17833C",       # Pocket / cuff shade
            "hair": "#B68D5C",        # Sandy messy hair (per CHARACTER_BIBLE.md)
            "cap": "#F27D16",         # Optional hidden orange cap (toggled off by default!)
            "shoe": "#1FA84F",
            "strings": "#F7F5EE",
        },
        "dims": {
            "head_rx": 0.318, "head_ry": 0.208, "head_rz": 0.276,
            "torso_rx": 0.180, "torso_ry": 0.128, "torso_h": 0.40,
            "hip_z": 0.43, "leg_dx": 0.075, "leg_r": 0.023,
            "arm_r": 0.022, "arm_len": 0.31, "hand_r": 0.051,
            "shoe_sx": 0.064, "shoe_sy": 0.106, "shoe_sz": 0.042,
            "brow_thick": 0.016,
        },
        "style": "hoodie_green",
        "has_cap": False,          # Per CHARACTER_BIBLE.md; optional orange cap stored hidden inside rig!
        "has_optional_cap": True,
        "has_freckles": True,
        "has_shades": False,
    },
}

# ================= 12 CANONICAL EXPRESSIONS =================
EXPRESSIONS = {
    "neutral":    {"eye": "oval",    "brow": "neutral",    "mouth": "neutral",    "sweat": False, "blush": False},
    "happy":      {"eye": "oval",    "brow": "raised",     "mouth": "wide_smile", "sweat": False, "blush": True},
    "angry":      {"eye": "oval",    "brow": "angry",      "mouth": "shout",      "sweat": False, "blush": True},
    "sad":        {"eye": "half",    "brow": "sad",        "mouth": "frown",      "sweat": False, "blush": False},
    "surprised":  {"eye": "wide",    "brow": "surprised",  "mouth": "o_shape",    "sweat": False, "blush": False},
    "confused":   {"eye": "oval",    "brow": "confused",   "mouth": "wavy",       "sweat": False, "blush": False},
    "suspicious": {"eye": "half",    "brow": "one_raised", "mouth": "neutral",    "sweat": False, "blush": False},
    "excited":    {"eye": "wide",    "brow": "raised",     "mouth": "wide_open",  "sweat": False, "blush": True},
    "frustrated": {"eye": "half",    "brow": "angry",      "mouth": "frown",      "sweat": True,  "blush": True},
    "smug":       {"eye": "half",    "brow": "one_raised", "mouth": "smirk",      "sweat": False, "blush": False},
    "laughing":   {"eye": "closed",  "brow": "raised",     "mouth": "laughing",   "sweat": False, "blush": True},
    "shocked":    {"eye": "wide",    "brow": "surprised",  "mouth": "wide_open",  "sweat": True,  "blush": False},
}


# ================= FLAT GRAPHIC MATERIALS =================
def make_outline_mat(name="Mat_InkOutline"):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = INK_HEX
    em.inputs["Strength"].default_value = 1.0
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_flat_cel_mat(name: str, rgba, cel_mix: float = 0.16):
    """Flat graphic cartoon shader: mostly crisp unlit color with subtle 2-step cel grounding."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if cel_mix <= 0.001:
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = rgba
        em.inputs["Strength"].default_value = 1.0
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
        return mat

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = rgba
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (rgba[0] * 0.80, rgba[1] * 0.80, rgba[2] * 0.84, 1.0)
    ramp.color_ramp.elements[1].position = 0.34
    ramp.color_ramp.elements[1].color = rgba

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = rgba
    em.inputs["Strength"].default_value = 1.0

    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = cel_mix

    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    em_cel = nt.nodes.new("ShaderNodeEmission")
    em_cel.inputs["Strength"].default_value = 1.0
    nt.links.new(ramp.outputs["Color"], em_cel.inputs["Color"])
    nt.links.new(em.outputs["Emission"], mix.inputs[1])
    nt.links.new(em_cel.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def add_outline(obj, thickness: float = 0.020, outline_mat=None):
    if outline_mat is None:
        outline_mat = make_outline_mat()
    if len(obj.data.materials) == 0:
        return
    obj.data.materials.append(outline_mat)
    mat_idx = len(obj.data.materials) - 1
    mod = obj.modifiers.new("InkOutline", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.use_rim = False
    mod.use_quality_normals = True
    mod.material_offset = mat_idx


def set_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def parent_to_bone(obj, arm_obj, bone_name: str):
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    # Undo Blender's bone-tail parent offset so local origin stays cleanly at head/pivot!
    bone = arm_obj.data.bones[bone_name]
    obj.matrix_parent_inverse = (arm_obj.matrix_world @ bone.matrix_local).inverted()
    obj.location = (0, 0, 0)


def link_to_col(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


# ================= PRIMITIVE HELPERS =================
def mk_sphere(name, loc, scale, mat, col, seg=28, ring=20, outline=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    set_smooth(obj)
    obj.data.materials.append(mat)
    if outline > 0:
        add_outline(obj, outline)
    link_to_col(obj, col)
    return obj


def mk_cyl(name, loc, rot, radius, depth, mat, col, verts=20, outline=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    set_smooth(obj)
    obj.data.materials.append(mat)
    if outline > 0:
        add_outline(obj, outline)
    link_to_col(obj, col)
    return obj


def mk_capsule(name, loc, radius, height, mat, col, scale_xyz=(1, 1, 1), outline=0.020):
    """Builds a smooth rounded pill/capsule mesh centered at `loc`."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=20, radius=radius, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    half_mid = max(0.01, (height - 2.0 * radius) * 0.5)
    for v in obj.data.vertices:
        if v.co.z > 0.001:
            v.co.z += half_mid
        elif v.co.z < -0.001:
            v.co.z -= half_mid
    obj.scale = scale_xyz
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.location = loc
    set_smooth(obj)
    obj.data.materials.append(mat)
    if outline > 0:
        add_outline(obj, outline)
    link_to_col(obj, col)
    return obj


def mk_box(name, loc, rot, size_xyz, mat, col, bevel=0.008, outline=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size_xyz
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
    obj.data.materials.append(mat)
    if outline > 0:
        add_outline(obj, outline)
    link_to_col(obj, col)
    return obj


def mk_tube_curve(name, pts, radius, mat, col, res=6):
    """Clean rounded graphic stickman limb curve."""
    cd = bpy.data.curves.new(name + "_Curve", "CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = radius
    cd.bevel_resolution = res
    cd.use_fill_caps = True
    sp = cd.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0], p[1], p[2], 1.0)
    obj = bpy.data.objects.new(name, cd)
    obj.data.materials.append(mat)
    link_to_col(obj, col)
    return obj


# ================= CHARACTER BUILDER =================
def build_character(char_id: str, loc=(0.0, 0.0, 0.0), parent_col=None):
    spec = CHAR_SPECS[char_id]
    d = spec["dims"]
    c = spec["colors"]
    prefix = char_id.capitalize()

    col = bpy.data.collections.new(f"CHAR_{prefix}_Stickman_v2")
    if parent_col is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent_col.children.link(col)

    # Materials
    m_ink = make_outline_mat()
    m_face = make_flat_cel_mat(f"{prefix}_Face", WHITE_FACE, cel_mix=0.14)
    m_prim = make_flat_cel_mat(f"{prefix}_Primary", hex_rgba(c["primary"]), cel_mix=0.18)
    m_shade = make_flat_cel_mat(f"{prefix}_Shade", hex_rgba(c.get("shade", c["primary"])), cel_mix=0.16)
    m_hair = make_flat_cel_mat(f"{prefix}_Hair", hex_rgba(c["hair"]), cel_mix=0.12)
    m_shoe = make_flat_cel_mat(f"{prefix}_Shoe", hex_rgba(c["shoe"]), cel_mix=0.18)
    m_white = make_flat_cel_mat(f"{prefix}_White", SHIRT_WHITE, cel_mix=0.10)
    m_dark_limb = make_flat_cel_mat("Mat_StickmanLimb", INK_HEX, cel_mix=0.0)
    m_mouth = make_flat_cel_mat("Mat_MouthDark", MOUTH_DARK, cel_mix=0.0)
    m_tongue = make_flat_cel_mat("Mat_Tongue", TONGUE_PINK, cel_mix=0.0)
    m_teeth = make_flat_cel_mat("Mat_Teeth", TEETH_WHITE, cel_mix=0.0)
    m_sweat = make_flat_cel_mat("Mat_Sweat", SWEAT_BLUE, cel_mix=0.0)
    m_blush = make_flat_cel_mat("Mat_Blush", BLUSH_PINK, cel_mix=0.0)
    m_freckle = make_flat_cel_mat("Mat_Freckle", FRECKLE_BROWN, cel_mix=0.0)

    # Derived vertical landmarks (shoes strictly at Z=0.000!)
    hip_z = d["hip_z"]
    torso_bot = hip_z - 0.02
    torso_top = torso_bot + d["torso_h"]
    torso_cz = (torso_bot + torso_top) * 0.5
    head_cz = torso_top + d["head_rz"] * 0.90
    sh_x = d["torso_rx"] * 0.94
    sh_z = torso_top - 0.075

    # ================= ARMATURE RIG =================
    arm_data = bpy.data.armatures.new(f"{prefix}_RigData")
    arm_obj = bpy.data.objects.new(f"{prefix}_Rig", arm_data)
    arm_obj.location = loc
    arm_obj.show_in_front = False
    link_to_col(arm_obj, col)

    # Custom animation properties
    arm_obj["expression"] = "neutral"
    arm_obj["eye_look_x"] = 0.0
    arm_obj["eye_look_y"] = 0.0
    arm_obj["shades_lift"] = 0.0
    arm_obj["char_id"] = char_id

    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_bone(name, head, tail, parent=None):
        b = eb.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent:
            b.parent = eb[parent]
        return b

    add_bone("Root", (0, 0, 0), (0, -0.20, 0))
    add_bone("Hips", (0, 0, hip_z), (0, 0, hip_z + 0.12), "Root")
    add_bone("Spine", (0, 0, hip_z + 0.12), (0, 0, torso_top), "Hips")
    add_bone("Head", (0, 0, torso_top), (0, 0, head_cz + d["head_rz"]), "Spine")

    for side, sx in (("L", 1.0), ("R", -1.0)):
        add_bone(f"UpperArm.{side}", (sx * sh_x, 0, sh_z), (sx * (sh_x + d["arm_len"] * 0.45), 0, sh_z - d["arm_len"] * 0.36), "Spine")
        add_bone(f"Forearm.{side}", (sx * (sh_x + d["arm_len"] * 0.45), 0, sh_z - d["arm_len"] * 0.36), (sx * (sh_x + d["arm_len"] * 0.50), -0.02, sh_z - d["arm_len"] * 0.96), f"UpperArm.{side}")
        add_bone(f"Thigh.{side}", (sx * d["leg_dx"], 0, hip_z), (sx * d["leg_dx"], 0, hip_z * 0.52), "Hips")
        add_bone(f"Shin.{side}", (sx * d["leg_dx"], 0, hip_z * 0.52), (sx * d["leg_dx"], 0, d["shoe_sz"]), f"Thigh.{side}")

    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.view_layer.update()

    # Save exact resting local world-origin matrix BEFORE moving arm_obj to loc!
    arm_loc_saved = arm_obj.location.copy()
    arm_obj.location = (0.0, 0.0, 0.0)
    bpy.context.view_layer.update()

    def attach(obj, bone_name):
        bpy.context.view_layer.update()
        # Object sits at exact character-local coords (arm_obj is temporarily at origin 0,0,0)
        rest_m = obj.matrix_world.copy()
        obj.parent = arm_obj
        obj.parent_type = "BONE"
        obj.parent_bone = bone_name
        bone = arm_data.bones[bone_name]
        # Account for Blender BONE parenting attaching at the bone TAIL (+Y length)!
        tail_m = bone.matrix_local @ Matrix.Translation((0.0, bone.length, 0.0))
        obj.matrix_parent_inverse = tail_m.inverted()
        obj.matrix_world = rest_m

    # ================= TORSO & CLOTHING =================
    torso = mk_capsule(f"{prefix}_Torso", (0, 0, torso_cz), d["torso_rx"], d["torso_h"], m_prim, col,
                       scale_xyz=(1.0, d["torso_ry"] / d["torso_rx"], 1.0), outline=0.020)
    attach(torso, "Spine")

    front_y = -d["torso_ry"] - 0.008

    if spec["style"] in ("hoodie_cap", "hoodie_green"):
        # Kangaroo pocket + drawstrings + hood back bump
        pkt = mk_box(f"{prefix}_Pocket", (0, front_y, torso_bot + 0.13), (0, 0, 0),
                     (d["torso_rx"] * 1.10, 0.022, 0.135), m_shade, col, bevel=0.020, outline=0.010)
        attach(pkt, "Spine")
        m_str = make_flat_cel_mat(f"{prefix}_Strings", hex_rgba(c["strings"]), cel_mix=0.05)
        for sx in (-1, 1):
            st = mk_cyl(f"{prefix}_String_{sx}", (sx * 0.042, front_y - 0.009, torso_top - 0.12), (0, 0, 0),
                        0.009, 0.18, m_str, col, verts=10, outline=0.005)
            attach(st, "Spine")
        hood = mk_sphere(f"{prefix}_HoodBack", (0, d["torso_ry"] * 0.88, torso_top - 0.03),
                         (d["torso_rx"] * 0.82, 0.095, 0.105), m_prim, col, seg=20, ring=14, outline=0.016)
        attach(hood, "Spine")
    elif spec["style"] == "open_jacket":
        m_shirt = make_flat_cel_mat(f"{prefix}_OrangeTee", hex_rgba(c["shirt"]), cel_mix=0.14)
        tee = mk_box(f"{prefix}_TeeFront", (0, front_y - 0.002, torso_cz + 0.01), (0, 0, 0),
                     (d["torso_rx"] * 0.72, 0.028, d["torso_h"] * 0.86), m_shirt, col, bevel=0.012, outline=0.010)
        attach(tee, "Spine")
        for sx in (-1, 1):
            lap = mk_box(f"{prefix}_ZipEdge_{sx}", (sx * (d["torso_rx"] * 0.36), front_y - 0.010, torso_cz + 0.01),
                         (0, 0, 0), (0.026, 0.020, d["torso_h"] * 0.84), m_shade, col, bevel=0.006, outline=0.006)
            attach(lap, "Spine")
    elif spec["style"] == "suit":
        # Open white V-shirt + purple tailored shoulder pads + orange-gold chain & medallion
        m_gold = make_flat_cel_mat(f"{prefix}_Gold", hex_rgba(c["gold"]), cel_mix=0.08)
        shirt_v = mk_box(f"{prefix}_ShirtV", (0, front_y - 0.002, torso_top - 0.115), (0, 0, 0),
                         (0.14, 0.028, 0.19), m_white, col, bevel=0.008, outline=0.010)
        attach(shirt_v, "Spine")
        for sx in (-1, 1):
            pad = mk_sphere(f"{prefix}_ShoulderPad_{sx}", (sx * (d["torso_rx"] * 0.86), 0, torso_top - 0.055),
                            (0.082, 0.095, 0.058), m_prim, col, seg=16, ring=12, outline=0.015)
            attach(pad, "Spine")
            lap = mk_box(f"{prefix}_Lapel_{sx}", (sx * 0.082, front_y - 0.012, torso_top - 0.11),
                         (0, sx * 0.34, 0), (0.052, 0.022, 0.21), m_shade, col, bevel=0.006, outline=0.009)
            attach(lap, "Spine")
        # Gold medallion & necklace arc
        bpy.ops.mesh.primitive_torus_add(major_radius=0.095, minor_radius=0.014, major_segments=24, minor_segments=10,
                                         location=(0, front_y - 0.012, torso_top - 0.065), rotation=(math.radians(68), 0, 0))
        chain = bpy.context.active_object
        chain.name = f"{prefix}_GoldChain"
        set_smooth(chain)
        chain.data.materials.append(m_gold)
        add_outline(chain, 0.006)
        link_to_col(chain, col)
        attach(chain, "Spine")
        med = mk_cyl(f"{prefix}_Medallion", (0, front_y - 0.028, torso_top - 0.165), (math.pi * 0.5, 0, 0),
                     0.044, 0.016, m_gold, col, verts=20, outline=0.008)
        attach(med, "Spine")
        # Pocket square & suit buttons
        psq = mk_box(f"{prefix}_PocketSquare", (0.11, front_y - 0.008, torso_top - 0.18), (0, 0.12, 0),
                     (0.048, 0.014, 0.032), m_white, col, bevel=0.004, outline=0.006)
        attach(psq, "Spine")

    # ================= STICKMAN ARMS, DARK MITTEN HANDS, LEGS & OVAL SHOES =================
    for side, sx in (("L", 1.0), ("R", -1.0)):
        u_end = (sx * (sh_x + d["arm_len"] * 0.45), 0, sh_z - d["arm_len"] * 0.36)
        f_end = (sx * (sh_x + d["arm_len"] * 0.50), -0.02, sh_z - d["arm_len"] * 0.96)
        ua = mk_tube_curve(f"{prefix}_UpperArm_{side}", [(sx * sh_x, 0, sh_z), u_end], d["arm_r"], m_dark_limb, col)
        attach(ua, f"UpperArm.{side}")
        fa = mk_tube_curve(f"{prefix}_Forearm_{side}", [u_end, f_end], d["arm_r"] * 0.95, m_dark_limb, col)
        attach(fa, f"Forearm.{side}")
        # Dark mitten hand + subtle thumb bump
        hand = mk_sphere(f"{prefix}_Hand_{side}", f_end, (d["hand_r"], d["hand_r"] * 0.85, d["hand_r"] * 1.10),
                         m_dark_limb, col, seg=18, ring=14)
        attach(hand, f"Forearm.{side}")
        thumb = mk_sphere(f"{prefix}_Thumb_{side}", (f_end[0] - sx * d["hand_r"] * 0.72, f_end[1] - 0.01, f_end[2] + 0.015),
                          (d["hand_r"] * 0.38, d["hand_r"] * 0.34, d["hand_r"] * 0.48), m_dark_limb, col, seg=12, ring=10)
        attach(thumb, f"Forearm.{side}")
        # Richie's gold watch on left wrist
        if char_id == "richie" and side == "L":
            m_gold = make_flat_cel_mat(f"{prefix}_Gold", hex_rgba(c["gold"]), cel_mix=0.08)
            wt = mk_cyl(f"{prefix}_GoldWatch", (f_end[0], f_end[1], f_end[2] + 0.055), (0, 0, 0),
                        0.032, 0.020, m_gold, col, verts=16, outline=0.006)
            attach(wt, f"Forearm.{side}")

        # Thin stickman legs + oval shoes planted flush at Z=0
        knee = (sx * d["leg_dx"], 0, hip_z * 0.52)
        ankle = (sx * d["leg_dx"], 0, d["shoe_sz"])
        th = mk_tube_curve(f"{prefix}_Thigh_{side}", [(sx * d["leg_dx"], 0, hip_z), knee], d["leg_r"], m_dark_limb, col)
        attach(th, f"Thigh.{side}")
        sn = mk_tube_curve(f"{prefix}_Shin_{side}", [knee, ankle], d["leg_r"] * 0.96, m_dark_limb, col)
        attach(sn, f"Shin.{side}")
        shoe = mk_sphere(f"{prefix}_Shoe_{side}", (sx * d["leg_dx"], -0.052, d["shoe_sz"]),
                         (d["shoe_sx"], d["shoe_sy"], d["shoe_sz"]), m_shoe, col, seg=20, ring=14, outline=0.014)
        attach(shoe, f"Shin.{side}")

    # ================= LARGE BEAN-SHAPED WHITE HEAD =================
    head = mk_sphere(f"{prefix}_Head", (0, 0, head_cz), (d["head_rx"], d["head_ry"], d["head_rz"]),
                     m_face, col, seg=36, ring=24, outline=0.023)
    attach(head, "Head")

    # Clean flat rounded side ears
    for side, sx in (("L", 1.0), ("R", -1.0)):
        ear = mk_sphere(f"{prefix}_Ear_{side}", (sx * (d["head_rx"] * 0.96), 0.0, head_cz - 0.012),
                        (0.038, 0.045, 0.056), m_face, col, seg=14, ring=10, outline=0.014)
        attach(ear, "Head")

    # ================= HAIRSTYLE, CAP & ACCESSORIES =================
    # Cap crown sits cleanly slightly higher so eyebrows & full forehead read clearly!
    if char_id == "bobby":
        m_cap = make_flat_cel_mat(f"{prefix}_Cap", hex_rgba(c["cap"]), cel_mix=0.14)
        m_cap_d = make_flat_cel_mat(f"{prefix}_CapDark", hex_rgba(c["cap_dark"]), cel_mix=0.12)
        cap = mk_sphere(f"{prefix}_CapCrown", (0, 0.01, head_cz + 0.135),
                        (d["head_rx"] * 1.03, d["head_ry"] * 1.04, d["head_rz"] * 0.62), m_cap, col, seg=28, ring=18, outline=0.018)
        attach(cap, "Head")
        # Backwards orange brim projecting clearly toward +Y (behind Bobby's head!)
        brim = mk_box(f"{prefix}_CapBrim", (0, d["head_ry"] * 1.15, head_cz + 0.115), (math.radians(-12), 0, 0),
                      (d["head_rx"] * 1.18, 0.25, 0.026), m_cap, col, bevel=0.012, outline=0.014)
        attach(brim, "Head")
        # Top cap button
        btn = mk_sphere(f"{prefix}_CapBtn", (0, 0.01, head_cz + d["head_rz"] * 1.12), (0.032, 0.032, 0.020), m_cap, col, seg=12, ring=8, outline=0.009)
        attach(btn, "Head")
        # Front snapback strap + dark brown hair tuft poking out front (-Y)
        strap = mk_box(f"{prefix}_SnapStrap", (0, -d["head_ry"] * 0.96, head_cz + 0.142), (0, 0, 0),
                       (0.16, 0.025, 0.032), m_cap_d, col, bevel=0.006, outline=0.008)
        attach(strap, "Head")
        for dx, dz, r in [(-0.045, 0.195, 0.056), (0.015, 0.215, 0.064), (0.062, 0.190, 0.050)]:
            tuft = mk_sphere(f"{prefix}_HairTuft_{dx:.2f}", (dx, -d["head_ry"] * 0.86, head_cz + dz),
                             (r * 1.15, 0.046, r * 0.82), m_hair, col, seg=14, ring=10, outline=0.012)
            attach(tuft, "Head")
        # Back hair peeking under cap
        bhair = mk_sphere(f"{prefix}_BackHair", (0, d["head_ry"] * 0.35, head_cz + 0.045),
                          (d["head_rx"] * 0.96, d["head_ry"] * 0.72, d["head_rz"] * 0.45), m_hair, col, seg=18, ring=12, outline=0.012)
        attach(bhair, "Head")

    elif char_id == "jack":
        hcap = mk_sphere(f"{prefix}_HairBase", (0, 0.02, head_cz + 0.14),
                         (d["head_rx"] * 1.03, d["head_ry"] * 1.04, d["head_rz"] * 0.62), m_hair, col, seg=28, ring=18, outline=0.018)
        attach(hcap, "Head")
        for dx, dy, dz, sx, sz in [
            (-0.14, -0.04, 0.23, 0.11, 0.065),
            (0.02, -0.05, 0.26, 0.14, 0.075),
            (0.16, -0.04, 0.22, 0.10, 0.062),
        ]:
            t = mk_sphere(f"{prefix}_HairCurl_{dx:.2f}", (dx, dy, head_cz + dz), (sx, 0.085, sz), m_hair, col, seg=14, ring=10, outline=0.014)
            attach(t, "Head")

    elif char_id == "richie":
        hcap = mk_sphere(f"{prefix}_HairBase", (0, 0.02, head_cz + 0.14),
                         (d["head_rx"] * 1.03, d["head_ry"] * 1.04, d["head_rz"] * 0.62), m_hair, col, seg=28, ring=18, outline=0.018)
        attach(hcap, "Head")
        pomp = mk_sphere(f"{prefix}_Pompadour", (-0.05, -0.08, head_cz + 0.265),
                         (0.20, 0.11, 0.085), m_hair, col, seg=18, ring=12, outline=0.015)
        attach(pomp, "Head")
        # Signature black sunglasses with gold temple arms (separate objects so shock-lift works cleanly!)
        m_shades = make_flat_cel_mat("Mat_RichieShades", (0.015, 0.015, 0.022, 1.0), cel_mix=0.0)
        m_gold = make_flat_cel_mat(f"{prefix}_Gold", hex_rgba(c["gold"]), cel_mix=0.08)
        sh_y = -d["head_ry"] - 0.016
        sh_z_eye = head_cz + 0.014
        for sx in (-1, 1):
            lens = mk_box(f"{prefix}_ShadeLens_{sx}", (sx * 0.088, sh_y, sh_z_eye), (0, 0, 0),
                          (0.118, 0.018, 0.082), m_shades, col, bevel=0.024, outline=0.010)
            attach(lens, "Head")
            arm = mk_box(f"{prefix}_ShadeArm_{sx}", (sx * 0.158, sh_y + 0.09, sh_z_eye + 0.026), (0, 0, 0),
                         (0.014, 0.18, 0.016), m_gold, col, bevel=0.004, outline=0.005)
            attach(arm, "Head")
        bridge = mk_box(f"{prefix}_ShadeBridge", (0, sh_y - 0.002, sh_z_eye + 0.026), (0, 0, 0),
                        (0.28, 0.018, 0.016), m_shades, col, bevel=0.004)
        attach(bridge, "Head")

    elif char_id == "timmy":
        hcap = mk_sphere(f"{prefix}_HairBase", (0, 0.015, head_cz + 0.14),
                         (d["head_rx"] * 1.05, d["head_ry"] * 1.05, d["head_rz"] * 0.62), m_hair, col, seg=28, ring=18, outline=0.018)
        attach(hcap, "Head")
        for dx, dz, sx, sz in [(-0.18, 0.22, 0.10, 0.068), (-0.02, 0.27, 0.12, 0.082), (0.16, 0.23, 0.11, 0.072)]:
            t = mk_sphere(f"{prefix}_HairSpike_{dx:.2f}", (dx, -0.05, head_cz + dz), (sx, 0.085, sz), m_hair, col, seg=14, ring=10, outline=0.014)
            attach(t, "Head")
        # Hidden optional orange cap (ready to unhide if user wants prompt's orange-cap variant on Timmy!)
        m_cap = make_flat_cel_mat(f"{prefix}_CapOpt", hex_rgba(c["cap"]), cel_mix=0.14)
        ocap = mk_sphere(f"{prefix}_Cap_Optional", (0, 0.01, head_cz + 0.14),
                         (d["head_rx"] * 1.08, d["head_ry"] * 1.08, d["head_rz"] * 0.64), m_cap, col, seg=24, ring=14, outline=0.016)
        ocap.hide_render = True
        ocap.hide_viewport = True
        attach(ocap, "Head")

    # ================= SEPARATE CONTROLLABLE FACIAL FEATURES =================
    # Eyebrows & mouth slightly bolder & cleanly visible below hair/cap rim
    face_y = -d["head_ry"] - 0.008
    eye_dx = 0.086
    eye_z = head_cz + 0.014
    brow_z = head_cz + (0.095 if char_id == "richie" else 0.072)
    mouth_z = head_cz - 0.095

    face_refs = {"eyes": {}, "brows": {}, "mouths": {}, "accents": {}, "shades": []}
    if char_id == "richie":
        for nm in (f"{prefix}_ShadeLens_-1", f"{prefix}_ShadeLens_1", f"{prefix}_ShadeArm_-1", f"{prefix}_ShadeArm_1", f"{prefix}_ShadeBridge"):
            face_refs["shades"].append(bpy.data.objects[nm])

    # Eyes: oval, wide (+ separate pupil), half-lidded, closed arcs
    for side, sx in (("L", 1.0), ("R", -1.0)):
        ex = sx * eye_dx
        e_oval = mk_sphere(f"{prefix}_EyeOval_{side}", (ex, face_y, eye_z), (0.026, 0.012, 0.036), m_dark_limb, col, seg=16, ring=12)
        attach(e_oval, "Head")
        e_wide = mk_sphere(f"{prefix}_EyeWide_{side}", (ex, face_y + 0.002, eye_z), (0.044, 0.012, 0.050), m_white, col, seg=18, ring=12, outline=0.010)
        attach(e_wide, "Head")
        e_pupil = mk_sphere(f"{prefix}_Pupil_{side}", (ex, face_y - 0.008, eye_z), (0.013, 0.008, 0.015), m_dark_limb, col, seg=12, ring=8)
        attach(e_pupil, "Head")
        e_half = mk_box(f"{prefix}_EyeHalf_{side}", (ex, face_y, eye_z - 0.006), (0, 0, 0), (0.052, 0.016, 0.026), m_dark_limb, col, bevel=0.008)
        attach(e_half, "Head")
        e_closed = mk_box(f"{prefix}_EyeClosed_{side}", (ex, face_y, eye_z), (0, 0, 0), (0.056, 0.016, 0.014), m_dark_limb, col, bevel=0.006)
        attach(e_closed, "Head")
        face_refs["eyes"][side] = {"oval": e_oval, "wide": e_wide, "pupil": e_pupil, "half": e_half, "closed": e_closed}

        # Thick expressive eyebrows
        brow = mk_box(f"{prefix}_Brow_{side}", (ex, face_y - 0.004, brow_z), (0, 0, 0),
                      (0.088, 0.018, d["brow_thick"]), m_dark_limb, col, bevel=0.007)
        attach(brow, "Head")
        face_refs["brows"][side] = brow

    # 10 reusable flat graphic mouth shapes
    def mk_mouth(mname, fn):
        o = fn()
        o.name = f"{prefix}_Mouth_{mname}"
        attach(o, "Head")
        face_refs["mouths"][mname] = o
        return o

    mk_mouth("neutral",    lambda: mk_box("_m", (0, face_y, mouth_z), (0, 0, 0), (0.072, 0.015, 0.015), m_dark_limb, col, bevel=0.006))
    mk_mouth("smirk",      lambda: mk_box("_m", (0.012, face_y, mouth_z + 0.005), (0, math.radians(-16), 0), (0.076, 0.015, 0.015), m_dark_limb, col, bevel=0.006))
    mk_mouth("wide_smile", lambda: mk_sphere("_m", (0, face_y, mouth_z + 0.004), (0.068, 0.014, 0.032), m_mouth, col, seg=18, ring=10, outline=0.007))
    mk_mouth("frown",      lambda: mk_box("_m", (0, face_y, mouth_z - 0.008), (0, math.radians(12), 0), (0.078, 0.015, 0.016), m_dark_limb, col, bevel=0.006))
    mk_mouth("wavy",       lambda: mk_box("_m", (0, face_y, mouth_z), (0, math.radians(-10), 0), (0.082, 0.015, 0.018), m_dark_limb, col, bevel=0.006))
    mk_mouth("o_shape",    lambda: mk_sphere("_m", (0, face_y, mouth_z), (0.032, 0.016, 0.040), m_mouth, col, seg=16, ring=10, outline=0.008))
    mk_mouth("open",       lambda: mk_sphere("_m", (0, face_y, mouth_z), (0.046, 0.016, 0.032), m_mouth, col, seg=16, ring=10, outline=0.008))
    mk_mouth("wide_open",  lambda: mk_sphere("_m", (0, face_y, mouth_z - 0.006), (0.052, 0.016, 0.056), m_mouth, col, seg=18, ring=12, outline=0.009))
    mk_mouth("laughing",   lambda: mk_sphere("_m", (0, face_y, mouth_z), (0.068, 0.016, 0.044), m_mouth, col, seg=18, ring=10, outline=0.009))
    mk_mouth("shout",      lambda: mk_box("_m", (0, face_y, mouth_z - 0.004), (0, 0, 0), (0.118, 0.018, 0.064), m_mouth, col, bevel=0.014, outline=0.008))

    # Teeth strip visible on shout/laughing
    teeth = mk_box(f"{prefix}_Teeth", (0, face_y - 0.010, mouth_z + 0.014), (0, 0, 0), (0.094, 0.010, 0.016), m_teeth, col, bevel=0.003)
    attach(teeth, "Head")
    face_refs["accents"]["teeth"] = teeth

    # Sweat drop & blush accents
    sweat = mk_sphere(f"{prefix}_Sweat", (-0.175, face_y + 0.02, head_cz + 0.07), (0.022, 0.016, 0.042), m_sweat, col, seg=14, ring=10, outline=0.006)
    attach(sweat, "Head")
    face_refs["accents"]["sweat"] = sweat

    blushes = []
    for sx in (-1, 1):
        bl = mk_sphere(f"{prefix}_Blush_{sx}", (sx * 0.145, face_y + 0.006, head_cz - 0.048), (0.040, 0.010, 0.020), m_blush, col, seg=12, ring=8)
        attach(bl, "Head")
        blushes.append(bl)
    face_refs["accents"]["blush"] = blushes

    # Timmy's permanent cheek freckles
    if spec["has_freckles"]:
        for sx in (-1, 1):
            for fx, fz in [(-0.022, 0.004), (0.0, -0.010), (0.022, 0.002)]:
                fr = mk_sphere(f"{prefix}_Freckle_{sx}_{fx:.2f}", (sx * 0.14 + fx, face_y + 0.002, head_cz - 0.045 + fz),
                               (0.007, 0.005, 0.007), m_freckle, col, seg=8, ring=6)
                attach(fr, "Head")

    # Restore arm_obj world location after all parts are cleanly parented!
    arm_obj.location = arm_loc_saved
    bpy.context.view_layer.update()

    # Apply neutral default expression using post-parent local coordinates!
    for _side in ("L", "R"):
        _br = face_refs["brows"][_side]
        _br["_base_z"] = float(_br.location.z)
        _eo = face_refs["eyes"][_side]["oval"]
        _eo["_base_x"] = float(_eo.location.x)
        _ep = face_refs["eyes"][_side]["pupil"]
        _ep["_base_x"] = float(_ep.location.x)
    for _sh in face_refs["shades"]:
        _sh["_orig_z"] = float(_sh.location.z)
    apply_expression(arm_obj, face_refs, "neutral")

    # Create 12 reusable gesture Actions in this blend file
    install_gesture_actions(arm_obj)

    return {"col": col, "rig": arm_obj, "face": face_refs, "brow_z": brow_z, "spec": spec, "head_cz": head_cz}


# ================= EXPRESSION SWITCHER =================
def apply_expression(arm_obj, face_refs, expr_name: str, gaze=(0.0, 0.0), brow_base_z=None):
    ex = EXPRESSIONS.get(expr_name, EXPRESSIONS["neutral"])
    arm_obj["expression"] = expr_name
    arm_obj["eye_look_x"] = float(gaze[0])
    arm_obj["eye_look_y"] = float(gaze[1])

    gx, gy = gaze[0] * 0.018, gaze[1] * 0.014
    for side, sx in (("L", 1.0), ("R", -1.0)):
        ed = face_refs["eyes"][side]
        for k, o in ed.items():
            o.hide_render = True
            o.hide_viewport = True
        if ex["eye"] == "oval":
            ed["oval"].hide_render = ed["oval"].hide_viewport = False
            ed["oval"].location.x = float(ed["oval"].get("_base_x", ed["oval"].location.x)) + gx
        elif ex["eye"] == "wide":
            ed["wide"].hide_render = ed["wide"].hide_viewport = False
            ed["pupil"].hide_render = ed["pupil"].hide_viewport = False
            ed["pupil"].location.x = float(ed["pupil"].get("_base_x", ed["pupil"].location.x)) + gx * 0.85
        elif ex["eye"] == "half":
            ed["half"].hide_render = ed["half"].hide_viewport = False
        elif ex["eye"] == "closed":
            ed["closed"].hide_render = ed["closed"].hide_viewport = False

        brow = face_refs["brows"][side]
        bz = float(brow.get("_base_z", brow.location.z))
        brow["_base_z"] = bz
        btype = ex["brow"]
        brow.rotation_euler = (0, 0, 0)
        brow.location.z = bz
        if btype == "raised":
            brow.location.z = bz + 0.024
        elif btype == "surprised":
            brow.location.z = bz + 0.040
        elif btype == "angry":
            brow.location.z = bz - 0.012
            brow.rotation_euler = (0, -sx * math.radians(24), 0)
        elif btype == "sad":
            brow.location.z = bz + 0.008
            brow.rotation_euler = (0, sx * math.radians(20), 0)
        elif btype == "confused":
            brow.location.z = bz + (0.028 if side == "L" else -0.004)
            brow.rotation_euler = (0, sx * math.radians(-10 if side == "L" else 8), 0)
        elif btype == "one_raised":
            brow.location.z = bz + (0.028 if side == "L" else -0.008)
            brow.rotation_euler = (0, sx * math.radians(-8 if side == "L" else 4), 0)

    for mk, mo in face_refs["mouths"].items():
        show = (mk == ex["mouth"])
        mo.hide_render = not show
        mo.hide_viewport = not show

    face_refs["accents"]["teeth"].hide_render = face_refs["accents"]["teeth"].hide_viewport = (ex["mouth"] not in ("shout", "laughing"))
    face_refs["accents"]["sweat"].hide_render = face_refs["accents"]["sweat"].hide_viewport = not ex["sweat"]
    for bl in face_refs["accents"]["blush"]:
        bl.hide_render = bl.hide_viewport = not ex["blush"]

    # Richie retains sunglasses ALWAYS — on shock/surprised they lift gently up onto his forehead!
    lift = 0.088 if expr_name in ("shocked", "surprised") else 0.0
    arm_obj["shades_lift"] = lift
    for sh in face_refs["shades"]:
        orig_z = float(sh.get("_orig_z", sh.location.z))
        sh["_orig_z"] = orig_z
        sh.location.z = orig_z + lift


# ================= REUSABLE POSE & GESTURE ACTION LIBRARY =================
# Armature-space pose rotations (X = pitch fwd/back, Y = swing sideways in camera plane, Z = yaw twist):
#   On downward-pointing arms: UpperArm.L (-Y raises OUT/UP), UpperArm.R (+Y raises OUT/UP).
#   On downward-pointing thighs: -X lifts legs FORWARD toward the front camera (-Y).
POSES = {
    "Stand":       {},
    "Point":       {"Spine": (0.04, 0, -0.06), "Head": (0.02, 0, -0.08), "UpperArm.R": (0, 0.90, 0), "Forearm.R": (0, 0.35, 0), "UpperArm.L": (0, -0.15, 0)},
    "Shrug":       {"Head": (0.04, 0, 0.10), "UpperArm.L": (0, -0.45, 0), "Forearm.L": (0, -1.05, 0), "UpperArm.R": (0, 0.45, 0), "Forearm.R": (0, 1.05, 0)},
    "RaiseHands":  {"Head": (-0.06, 0, 0), "UpperArm.L": (0, -1.85, 0), "Forearm.L": (0, -0.25, 0), "UpperArm.R": (0, 1.85, 0), "Forearm.R": (0, 0.25, 0)},
    "HandsOnHips": {"Head": (0.02, 0, 0.04), "UpperArm.L": (0, -0.58, 0), "Forearm.L": (0, 1.48, 0), "UpperArm.R": (0, 0.58, 0), "Forearm.R": (0, -1.48, 0)},
    "LookAround":  {"Spine": (0, 0, 0.12), "Head": (0, 0, 0.34), "UpperArm.R": (0, 0.35, 0), "Forearm.R": (0, 0.45, 0)},
    "ShakeHead":   {"Head": (0.02, 0, -0.28), "UpperArm.L": (0, -0.45, 0), "Forearm.L": (0, 0.95, 0), "UpperArm.R": (0, 0.45, 0), "Forearm.R": (0, -0.95, 0)},
    "Laugh":       {"Spine": (-0.06, 0, 0), "Head": (-0.10, 0, -0.05), "UpperArm.L": (0, -1.75, 0), "Forearm.L": (0, -0.30, 0), "UpperArm.R": (0, 1.75, 0), "Forearm.R": (0, 0.30, 0)},
    "Angry":       {"Spine": (0.08, 0, 0), "UpperArm.L": (0, -1.15, 0), "Forearm.L": (0, -0.85, 0), "UpperArm.R": (0, 1.15, 0), "Forearm.R": (0, 0.85, 0)},
    "ShowObject":  {"Head": (-0.02, 0, 0.06), "UpperArm.L": (-0.25, -0.88, 0), "Forearm.L": (-0.20, -0.35, 0), "UpperArm.R": (0, 0.35, 0), "Forearm.R": (0, -0.65, 0)},
    "Surprise":    {"Spine": (-0.08, 0, 0), "Head": (-0.06, 0, 0), "UpperArm.L": (0, -1.55, 0), "Forearm.L": (0, -0.45, 0), "UpperArm.R": (0, 1.55, 0), "Forearm.R": (0, 0.45, 0)},
    "Sit":         {"Thigh.L": (-1.45, 0, 0), "Shin.L": (1.42, 0, 0), "Thigh.R": (-1.45, 0, 0), "Shin.R": (1.42, 0, 0), "UpperArm.R": (-0.30, 0.25, 0), "Forearm.R": (-0.55, 0, 0)},
    "Walk":        {"Thigh.L": (0.45, 0, 0), "Shin.L": (0.18, 0, 0), "Thigh.R": (-0.48, 0, 0), "Shin.R": (0.28, 0, 0), "UpperArm.L": (-0.42, -0.10, 0), "UpperArm.R": (0.42, 0.10, 0)},
}


def apply_pose(arm_obj, pose_name: str):
    pb = arm_obj.pose.bones
    for b in pb:
        b.rotation_mode = "XYZ"
        b.rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()
    pdata = POSES.get(pose_name, POSES["Stand"])
    # Apply rotations in clean armature space (camera plane!) so every pose reads identically regardless of bone roll
    for bname, rot in pdata.items():
        if bname in pb:
            bone = arm_obj.data.bones[bname]
            rot_m = Euler(rot, "XYZ").to_matrix()
            b_mat = bone.matrix_local.to_3x3()
            local_rot = b_mat.inverted() @ rot_m @ b_mat
            pb[bname].rotation_euler = local_rot.to_euler("XYZ")
            bpy.context.view_layer.update()


def install_gesture_actions(arm_obj):
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    for aname, pdata in POSES.items():
        act = bpy.data.actions.new(f"{arm_obj.name}_{aname}")
        act.use_fake_user = True
        arm_obj.animation_data.action = act
        apply_pose(arm_obj, aname)
        for b in arm_obj.pose.bones:
            b.keyframe_insert(data_path="rotation_euler", frame=1)
    apply_pose(arm_obj, "Stand")
    arm_obj.animation_data.action = None
