# Blender stage, part 1: render setup, toon materials, ink outlines, geometry helpers.
# The 3D world is built from simple shapes in three.js Y-up coordinates (under ROOT) so the camera plan from the browser
# drops straight in. Characters stay 2D cards; everything else is real 3D.
# Run (after build.py):  blender -b -P scene.py -- --data data --out frames --frames 0-449 [--engine EEVEE|CYCLES|WORKBENCH] [--scale 1.0] [--samples 16] [--resume]
#              demo:     blender -b -P scene.py -- --demo --out demo        (no browser export needed: renders 3 stills of the example set)
import bpy, bmesh, json, math, os, sys, random
from mathutils import Vector, Quaternion, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index(k) + 1] if k in argv else d
DATA = os.path.abspath(arg('--data', 'out')); OUT = os.path.abspath(arg('--out', 'frames'))
ENGINE = arg('--engine', 'EEVEE'); SCALE = float(arg('--scale', '1')); SAMPLES = int(arg('--samples', '16'))
spec = arg('--frames', '0-449'); FR = []
for part in spec.split(','):
    if '-' in part: a, b = map(int, part.split('-')); FR += list(range(a, b + 1))
    else: FR.append(int(part))
RESUME = '--resume' in argv
INKX = float(arg('--ink', '2.6'))
os.makedirs(OUT, exist_ok=True)
DEMO = '--demo' in argv
FRAMES = [] if DEMO else json.load(open(os.path.join(DATA, 'frames.json')))
ASPECT = arg('--aspect', '9:16')   # 9:16 Shorts or 16:9 longform

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.resolution_x, S.render.resolution_y = (int(1080 * SCALE), int(1920 * SCALE)) if ASPECT == '9:16' else (int(1920 * SCALE), int(1080 * SCALE))
S.render.fps = 30
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95
# Color management: AgX filmic tone mapping (PDF Step 10 — keeps warm lamps lush & shadows rich!)
try:
    S.view_settings.view_transform = 'AgX'
    S.view_settings.look = 'AgX - Medium High Contrast'
    S.view_settings.exposure = 0.55
except Exception:
    S.view_settings.view_transform = 'Standard'
    S.view_settings.look = 'None'
    S.view_settings.exposure = 0.45
if ENGINE == 'WORKBENCH':   # fast motion proxy for the QA gate only
    S.render.engine = 'BLENDER_WORKBENCH'; S.display.shading.light = 'STUDIO'; S.display.shading.color_type = 'TEXTURE'
    S.display.render_aa = 'OFF'
elif ENGINE == 'CYCLES':
    S.render.engine = 'CYCLES'; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True
    try:
        pref = bpy.context.preferences.addons['cycles'].preferences; pref.compute_device_type = 'CUDA'; pref.get_devices()
        for d in pref.devices: d.use = True
        S.cycles.device = 'GPU' if any(d.type != 'CPU' for d in pref.devices) else 'CPU'
    except Exception: S.cycles.device = 'CPU'
else:
    S.render.engine = 'BLENDER_EEVEE'
    ee = S.eevee
    for k, v in [('taa_render_samples', SAMPLES), ('use_shadows', True), ('use_raytracing', True), ('shadow_ray_count', 2), ('shadow_step_count', 6), ('use_gtao', True)]:
        try: setattr(ee, k, v)
        except Exception: pass
    try:
        ee.ray_tracing_options.resolution_scale = '2'
        ee.shadow_pool_size = '1024'
        ee.shadow_resolution_scale = 0.5
        ee.use_shadow_jitter_viewport = False
    except Exception: pass

# PDF Step 5 (Exponential/Depth Mist) + Step 8 (Selective HDR Fog Glow Bloom) via Blender 5.3 Compositor!
try:
    S.view_layers[0].use_pass_mist = True
    # World mist wired below after W is created
except Exception:
    pass

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (a,)   # sRGB -> linear

# ---------------- world light + mist + selective HDR bloom ----------------
W = bpy.data.worlds.new('W'); S.world = W; W.use_nodes = True
bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = hexc('#2c3258'); bg.inputs[1].default_value = 0.45
try:
    W.mist_settings.use_mist = True
    W.mist_settings.start = 5.2
    W.mist_settings.depth = 13.5
    W.mist_settings.falloff = 'QUADRATIC'
except Exception:
    pass
if ENGINE == 'EEVEE':
    try:
        ng = bpy.data.node_groups.new('Comp', 'CompositorNodeTree')
        S.compositing_node_group = ng
        rl = ng.nodes.new('CompositorNodeRLayers')
        gl = ng.nodes.new('CompositorNodeGlare')
        try: gl.inputs['Type'].default_value = 'Fog Glow'
        except Exception: pass
        try: gl.inputs['Quality'].default_value = 'Medium'
        except Exception: pass
        if 'Threshold' in gl.inputs: gl.inputs['Threshold'].default_value = 1.55
        if 'Strength' in gl.inputs: gl.inputs['Strength'].default_value = 0.55
        if 'Size' in gl.inputs: gl.inputs['Size'].default_value = 0.72
        if 'Saturation' in gl.inputs: gl.inputs['Saturation'].default_value = 1.20
        out = ng.nodes.new('NodeGroupOutput')
        ng.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        ng.links.new(rl.outputs['Image'], gl.inputs['Image'])
        ng.links.new(gl.outputs['Image'], out.inputs['Image'])
    except Exception as e:
        print('COMP SETUP NOTE:', e)

# ---------------- materials ----------------
MATS = {}
def mat_toon(col, rough=0.62, spec=0.18, emit=None, emit_s=0.0):
    key = ('t', col, rough, spec, emit, emit_s)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('m_' + col); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(col); b.inputs['Roughness'].default_value = rough
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    if emit: b.inputs['Emission Color'].default_value = hexc(emit); b.inputs['Emission Strength'].default_value = emit_s
    MATS[key] = m; return m
def mat_emit(col, s=3.0):
    key = ('e', col, s)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('e_' + col); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc(col); e.inputs[1].default_value = s
    nt.links.new(e.outputs[0], o.inputs[0]); MATS[key] = m; return m
IMGS = {}
def img(path):
    if path not in IMGS: IMGS[path] = bpy.data.images.load(path, check_existing=True)
    return IMGS[path]
def mat_tex(name, rep=(1, 1), alpha=False, unlit=False, rough=0.62):
    key = ('x', name, rep, alpha, unlit)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('x_' + name); m.use_nodes = True; nt = m.node_tree
    p = os.path.join(DATA, 'tex', name + '.png')
    if not os.path.exists(p): return mat_toon('#d9a32e' if name == 'coin' else '#8fbf6a' if name == 'bill' else '#e9e1d2')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(p)
    if rep != (1, 1):
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
        nt.links.new(tc.outputs['UV'], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0])
    b = nt.nodes['Principled BSDF']; nt.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if unlit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.34
    if alpha:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        try: m.surface_render_method = 'DITHERED'
        except Exception: pass
    MATS[key] = m; return m
def mat_pbr(name, rough_name=None, bump_name=None, rep=(1, 1), coat=0.0, coat_rough=0.14, spec=0.42, rough_val=0.55, bump_str=0.18, emit_s=0.0):
    """Procedural PBR material: tiled color + optional roughness map (for wet/waxed reflections!) + subtle bump + clearcoat."""
    key = ('pbr', name, rough_name, bump_name, rep, coat, spec, rough_val, bump_str, emit_s)
    if key in MATS: return MATS[key]
    p = os.path.join(DATA, 'tex', name + '.png')
    if not os.path.exists(p): return mat_toon('#8a7d72', rough_val, spec)
    m = bpy.data.materials.new('pbr_' + name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
    nt.links.new(tc.outputs['UV'], mp.inputs[0])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(p)
    nt.links.new(mp.outputs[0], t.inputs[0])
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit_s > 0:
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = emit_s
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    if coat > 0:
        try:
            b.inputs['Coat Weight'].default_value = coat
            b.inputs['Coat Roughness'].default_value = coat_rough
        except Exception: pass
    rp = os.path.join(DATA, 'tex', (rough_name or '') + '.png')
    if rough_name and os.path.exists(rp):
        tr = nt.nodes.new('ShaderNodeTexImage'); tr.image = img(rp)
        try: tr.image.colorspace_settings.name = 'Non-Color'
        except Exception: pass
        nt.links.new(mp.outputs[0], tr.inputs[0])
        nt.links.new(tr.outputs['Color'], b.inputs['Roughness'])
    else:
        b.inputs['Roughness'].default_value = rough_val
    bp = os.path.join(DATA, 'tex', (bump_name or '') + '.png')
    if bump_name and os.path.exists(bp):
        tb = nt.nodes.new('ShaderNodeTexImage'); tb.image = img(bp)
        try: tb.image.colorspace_settings.name = 'Non-Color'
        except Exception: pass
        nt.links.new(mp.outputs[0], tb.inputs[0])
        bn = nt.nodes.new('ShaderNodeBump')
        bn.inputs['Strength'].default_value = bump_str
        bn.inputs['Distance'].default_value = 0.015
        nt.links.new(tb.outputs['Color'], bn.inputs['Height'])
        nt.links.new(bn.outputs['Normal'], b.inputs['Normal'])
    MATS[key] = m; return m
def mat_decal(name, opacity=1.0, emit_s=0.0, tint=None):
    """Unlit transparent alpha decal for baked warm light pools, corner violet AO, and soft dust orbs."""
    key = ('dec', name, opacity, emit_s, tint)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('dec_' + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(os.path.join(DATA, 'tex', name + '.png'))
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    if emit_s > 0:
        sh = nt.nodes.new('ShaderNodeEmission')
        sh.inputs[1].default_value = emit_s
        if tint:
            sh.inputs[0].default_value = hexc(tint)
        else:
            nt.links.new(t.outputs['Color'], sh.inputs[0])
    else:
        sh = nt.nodes.new('ShaderNodeBsdfDiffuse')
        if tint:
            sh.inputs[0].default_value = hexc(tint)
        else:
            nt.links.new(t.outputs['Color'], sh.inputs[0])
    mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = opacity
    nt.links.new(t.outputs['Alpha'], mm.inputs[0])
    nt.links.new(mm.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(sh.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs[0])
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    MATS[key] = m; return m
def mat_fade(col, emit=False):
    m = bpy.data.materials.new('f_' + col); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(col); b.inputs['Roughness'].default_value = 0.8
    if emit: b.inputs['Emission Color'].default_value = hexc(col); b.inputs['Emission Strength'].default_value = 1.2
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m
def set_alpha(m, a): m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = max(0.0, min(1.0, a))
# ink outline (inverted hull): dark where the hull faces away from us, invisible where it faces us
INK = bpy.data.materials.new('ink'); INK.use_nodes = True; nt = INK.node_tree; nt.nodes.clear()
_o = nt.nodes.new('ShaderNodeOutputMaterial'); _e = nt.nodes.new('ShaderNodeEmission'); _e.inputs[0].default_value = hexc('#1c1410'); _e.inputs[1].default_value = 1.0
_t = nt.nodes.new('ShaderNodeBsdfTransparent'); _g = nt.nodes.new('ShaderNodeNewGeometry'); _mx = nt.nodes.new('ShaderNodeMixShader')
nt.links.new(_g.outputs['Backfacing'], _mx.inputs[0]); nt.links.new(_e.outputs[0], _mx.inputs[1]); nt.links.new(_t.outputs[0], _mx.inputs[2]); nt.links.new(_mx.outputs[0], _o.inputs[0])
try: INK.surface_render_method = 'DITHERED'
except Exception: pass
INK.use_backface_culling = False
try: INK.use_backface_culling_shadow = True
except Exception: pass

# ---------------- geometry (built in three.js Y-up coordinates under a root rotated +90 deg on X) ----------------
ROOT = bpy.data.objects.new('ROOT', None); S.collection.objects.link(ROOT); ROOT.rotation_euler = (math.pi / 2, 0, 0)
def grp(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); S.collection.objects.link(e); e.parent = parent or ROOT; e.rotation_mode = 'ZYX'; e.location = loc; e.rotation_euler = rot; return e
def bm_rotx(bm, ang): bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(ang, 3, 'X'))
def g_box(w, h, d):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0, calc_uvs=True); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); return bm
def g_cyl(rt, rb, h, seg=20, caps=True):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=rb, radius2=rt, depth=h, calc_uvs=True); bm_rotx(bm, -math.pi / 2); return bm
def g_sphere(r, u=16, v=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r, calc_uvs=True); return bm
def g_plane(w, h):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)]]
    f = bm.faces.new(vs); uv = bm.loops.layers.uv.new()
    for l, c in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): l[uv].uv = c
    return bm
def g_circle(r, seg=48):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); c = bm.verts.new((0, 0, 0)); ring = [bm.verts.new((math.cos(a) * r, math.sin(a) * r, 0)) for a in [i / seg * 2 * math.pi for i in range(seg)]]
    for i in range(seg):
        f = bm.faces.new([c, ring[i], ring[(i + 1) % seg]])
        for l in f.loops: x, y, _ = l.vert.co; l[uv].uv = (0.5 + x / (2 * r), 0.5 + y / (2 * r))
    return bm
def g_ring(ri, ro, seg=32):
    bm = bmesh.new(); A = [bm.verts.new((math.cos(i / seg * 2 * math.pi) * ri, math.sin(i / seg * 2 * math.pi) * ri, 0)) for i in range(seg)]
    B = [bm.verts.new((math.cos(i / seg * 2 * math.pi) * ro, math.sin(i / seg * 2 * math.pi) * ro, 0)) for i in range(seg)]
    for i in range(seg): bm.faces.new([A[i], B[i], B[(i + 1) % seg], A[(i + 1) % seg]])
    return bm
def g_torus(R, r, tseg=32, rseg=8, arc=2 * math.pi):
    bm = bmesh.new(); closed = arc >= 2 * math.pi - 1e-6; n = tseg if closed else tseg + 1; rows = []
    for i in range(n):
        a = i / tseg * arc; row = []
        for j in range(rseg):
            b = j / rseg * 2 * math.pi; row.append(bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
        rows.append(row)
    for i in range(tseg if closed else tseg):
        A, B = rows[i], rows[(i + 1) % n]
        for j in range(rseg): bm.faces.new([A[j], B[j], B[(j + 1) % rseg], A[(j + 1) % rseg]])
    return bm
def g_cone(r, h, seg=12, open_end=False):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=not open_end, cap_tris=True, segments=seg, radius1=r, radius2=0.0, depth=h); bm_rotx(bm, -math.pi / 2); return bm
def g_octa(r):
    bm = bmesh.new(); P = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]; v = [bm.verts.new(p) for p in P]
    for a, b, c in [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]: bm.faces.new([v[a], v[b], v[c]])
    return bm
def g_tube(pts, r, seg=8):
    bm = bmesh.new(); rings = []
    for i, p in enumerate(pts):
        p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0)); n1 = d.cross(up).normalized(); n2 = d.cross(n1)
        rings.append([bm.verts.new(p + (n1 * math.cos(j / seg * 6.283) + n2 * math.sin(j / seg * 6.283)) * r) for j in range(seg)])
    for i in range(len(rings) - 1):
        for j in range(seg): bm.faces.new([rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % seg], rings[i][(j + 1) % seg]])
    return bm
MESHES = {}
def obj(name, bm, mats, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, ink=0.012, share=None, smooth=False, shadow=True):
    if share and share in MESHES: me = MESHES[share]
    else:
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        if smooth:
            for p in me.polygons: p.use_smooth = True
        for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
        if ink: me.materials.append(INK)
        if share: MESHES[share] = me
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.parent = parent or ROOT; o.rotation_mode = 'ZYX'; o.location = loc; o.rotation_euler = rot
    if ink:
        md = o.modifiers.new('ink', 'SOLIDIFY'); md.thickness = ink * INKX; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False
        md.material_offset = len(me.materials) - 1
    if not shadow:
        try: o.visible_shadow = False
        except Exception: pass
    return o
def mesh_from(bm, name='tmp'): return bm
R = random.Random(11).random
P2 = math.pi / 2


# Blender stage, part 2: reusable props (rooms, lamps, desks, shelves, books, rounded boxes, a cartoon car).
DARKW = mat_toon('#2a1d16')
def sign_mat(name, lines, bg, fg, w=1024, h=320, border='#f0c75a'):
    # signs are generated by the exporter (tex/<name>.png); fall back to a solid colour
    p = os.path.join(DATA, 'tex', name + '.png')
    return mat_tex(name, unlit=True) if os.path.exists(p) else mat_toon(bg)
def room(parent, w, d, h, wallmat, floormat, ceilcol='#3a2a2a', ink_trim='#e0b04a'):
    obj('fl', g_plane(w, d), floormat, (0, 0, 0), (-P2, 0, 0), parent, ink=0)
    obj('wb', g_plane(w, h), wallmat, (0, h / 2, -d / 2), (0, 0, 0), parent, ink=0)
    obj('wl', g_plane(d, h), wallmat, (-w / 2, h / 2, 0), (0, P2, 0), parent, ink=0)
    obj('wr', g_plane(d, h), wallmat, (w / 2, h / 2, 0), (0, -P2, 0), parent, ink=0)
    obj('NOCEIL', g_plane(w, d), mat_toon(ceilcol), (0, h, 0), (P2, 0, 0), parent, ink=0)
    obj('bb', g_box(w, 0.18, 0.06), mat_toon(ink_trim), (0, 0.09, -d / 2 + 0.03), parent=parent, ink=0.006)
def lamp(parent, x, y, z, energy=80, col=(1.0, 0.88, 0.7), r=0.3):
    L = bpy.data.lights.new('pl', 'POINT'); L.energy = energy; L.color = col; L.shadow_soft_size = r; L.use_shadow = False
    lo = bpy.data.objects.new('pl', L); S.collection.objects.link(lo); lo.parent = parent; lo.location = (x, y, z); return lo
def desk(parent, x, z, col='#8a5a34', w=1.0, d=0.6, h=0.72):
    g = grp('desk', (x, 0, z), parent=parent); obj('top', g_box(w, 0.05, d), mat_toon(col), (0, h, 0), parent=g, ink=0.008)
    for sx in (-1, 1):
        for sz in (-1, 1): obj('leg', g_box(0.05, h, 0.05), mat_toon('#4a3020'), (sx * (w / 2 - 0.05), h / 2, sz * (d / 2 - 0.05)), parent=g, ink=0.004)
    return g
def books(parent, x, y, z, n=8, w=0.9):
    cols = ['#b8282b', '#2a4f9c', '#2fa35a', '#e0b04a', '#8a3fd1', '#c98a3a', '#1f6f73']
    for i in range(n): hgt = 0.22 + (i * 37 % 9) / 60; obj('bk', g_box(w / n * 0.9, hgt, 0.18), mat_toon(cols[i % len(cols)]), (x - w / 2 + (i + 0.5) * w / n, y + hgt / 2, z), parent=parent, ink=0.004)
def shelf(parent, x, z, ry=0.0, rows=4, w=1.4):
    g = grp('shelf', (x, 0, z), (0, ry, 0), parent); obj('frame', g_box(w, 2.2, 0.32), mat_toon('#5a3420'), (0, 1.1, -0.04), parent=g, ink=0.01)
    for r in range(rows): obj('board', g_box(w - 0.08, 0.04, 0.3), mat_toon('#8a5a34'), (0, 0.3 + r * 0.5, 0.0), parent=g, ink=0); books(g, 0, 0.32 + r * 0.5, 0.02, 7 + r, w - 0.2)
    return g

# ---- rounded / tapered boxes for the car and props ----
def g_rbox(w, h, d, r=0.05, seg=3, top_x=1.0, top_z=1.0, top_dz=0.0):
    bm = g_box(w, h, d)
    for v in bm.verts:
        if v.co.y > 0: v.co.x *= top_x; v.co.z = v.co.z * top_z + top_dz
    if r > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=r, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return bm
def tire(parent, loc, R_=0.34, white=True):
    w = grp('wheel', loc, parent=parent)
    obj('tyre', g_torus(R_ - 0.1, 0.11, 28, 10), mat_toon('#1a1418', 0.8), (0, 0, 0), (0, P2, 0), w, ink=0.008, smooth=True)
    if white: obj('ww', g_torus(R_ - 0.13, 0.035, 28, 6), mat_toon('#f6f3ee'), (0.075, 0, 0), (0, P2, 0), w, ink=0)
    obj('hub', g_cyl(R_ - 0.17, R_ - 0.17, 0.16, 20), mat_toon('#e8edf2', 0.15, 0.95), (0, 0, 0), (0, 0, P2), w, ink=0.004)
    obj('hubs', g_box(0.18, 0.04, 0.03), mat_toon('#d8282f'), (0.085, 0, 0), parent=w, ink=0)   # makes the spin visible
    return w
def make_car(parent, body='#3fc1c9', roof='#f6efe0', loc=(0, 0, 0), ry=0.0):
    car = grp('car', loc, (0, ry, 0), parent)
    B_ = mat_toon(body, 0.28, 0.55); RF = mat_toon(roof, 0.3, 0.4); CH = mat_toon('#eef3f8', 0.12, 0.95); GL = mat_toon('#9fd6f5', 0.08, 0.6, '#9fd6f5', 0.25)
    obj('body', g_rbox(1.9, 0.55, 4.7, 0.16, 4), B_, (0, 0.6, 0), parent=car, ink=0.016)
    obj('belt', g_rbox(1.94, 0.06, 4.5, 0.02, 2), CH, (0, 0.74, 0), parent=car, ink=0)
    obj('cabin', g_rbox(1.66, 0.5, 2.2, 0.08, 3, 0.9, 0.72), GL, (0, 1.1, -0.25), parent=car, ink=0.012)
    obj('roof', g_rbox(1.56, 0.08, 1.72, 0.04, 2), RF, (0, 1.37, -0.25), parent=car, ink=0.01)
    for sx in (-1, 1):
        obj('pillar', g_box(0.06, 0.48, 0.1), RF, (sx * 0.74, 1.1, -0.27), (0.0, 0, 0), car, ink=0.004)
        obj('fin', g_rbox(0.16, 0.34, 1.2, 0.05, 2, 0.6, 0.6, -0.25), B_, (sx * 0.84, 0.92, -1.75), parent=car, ink=0.008)
        obj('tail', g_sphere(0.07, 10, 8), mat_emit('#ff3a3a', 4), (sx * 0.84, 0.95, -2.37), parent=car, ink=0.003)
        obj('hlr', g_torus(0.11, 0.025, 20, 6), CH, (sx * 0.66, 0.7, 2.36), parent=car, ink=0)
        obj('hl', g_sphere(0.1, 12, 10), mat_emit('#fff6c8', 3), (sx * 0.66, 0.7, 2.33), parent=car, ink=0.003)
        obj('stripe', g_box(0.02, 0.1, 2.6), CH, (sx * 0.96, 0.55, 0.2), parent=car, ink=0)
    for z in (2.42, -2.42): obj('bump', g_rbox(2.0, 0.16, 0.16, 0.06, 3), CH, (0, 0.4, z), parent=car, ink=0.006)
    obj('grille', g_box(1.1, 0.22, 0.04), mat_toon('#2a2a30'), (0, 0.58, 2.36), parent=car, ink=0.004)
    for i in range(5): obj('gbar', g_box(1.08, 0.025, 0.03), CH, (0, 0.5 + i * 0.04, 2.38), parent=car, ink=0)
    obj('orn', g_cone(0.04, 0.16, 8), CH, (0, 0.92, 2.15), (P2 * 0.9, 0, 0), car, ink=0.002)
    obj('ant', g_cyl(0.006, 0.006, 0.8, 4), CH, (0.8, 1.2, 1.2), (0.25, 0, 0), car, ink=0)
    wheels = [tire(car, (sx * 0.86, 0.34, z)) for sx in (-1, 1) for z in (1.45, -1.45)]
    return car, wheels


# Blender stage, part 3: 3D FX pool (coins, bills, smoke puffs, sweat drops, shock rings, sparks, a fly). Hidden until a shot uses them.
FXG = grp('FXG')
COINM = [mat_toon('#d9a32e', 0.3, 0.6), mat_tex('coin', rough=0.3)]
COINS = []
for i in range(64):
    o = obj('coin', g_cyl(0.065, 0.065, 0.014, 22), COINM, parent=FXG, ink=0.004, share='coin')
    COINS.append({'o': o, 'r': [R() for _ in range(5)]})
# put the $ texture on the coin caps only (faces whose normal points along the axis)
me = MESHES['coin']
for p in me.polygons: p.material_index = 1 if abs(p.normal.y) > 0.9 else 0
BILLS = [{'o': obj('bill', g_plane(0.2, 0.094), mat_tex('bill'), parent=FXG, ink=0, share='bill'), 'r': [R() for _ in range(4)]} for i in range(12)]
PUFFS = []
for i in range(26):
    m = mat_fade('#f1eadf'); o = obj('puff', g_sphere(1.0, 14, 10), m, parent=FXG, ink=0.0, smooth=True, shadow=False); PUFFS.append({'o': o, 'm': m, 'r': [R(), R(), R()]})
SMOKE, SLAMP, CRASHP = PUFFS[:6], PUFFS[6:14], PUFFS[14:26]
SW = mat_toon('#8fd4ff', 0.15, 0.7)
SWEAT = []
for i in range(2):
    g = grp('drop', parent=FXG); obj('dr', g_sphere(0.03, 12, 10), SW, parent=g, ink=0.004, smooth=True); obj('dc', g_cone(0.029, 0.06, 12), SW, (0, 0.04, 0), parent=g, ink=0.004); SWEAT.append(g)
RINGS = []
for i in range(4):
    m = mat_fade('#7af0ff', emit=True); RINGS.append({'o': obj('ring', g_torus(1.0, 0.06, 40, 8, math.pi * 0.9), m, parent=FXG, ink=0, shadow=False), 'm': m})
TAG = grp('TAG', parent=FXG)
obj('tagp', g_plane(0.3, 0.13), mat_tex('tag', alpha=True, unlit=True), (-0.15, 0, 0), parent=TAG, ink=0)
obj('tags', g_cyl(0.003, 0.003, 0.12, 4), DARKW, (0.02, 0.05, 0), (0, 0, 1.0), TAG, ink=0)
BANG = grp('BANG', parent=FXG); BM = mat_toon('#ffd84a', 0.4)
obj('bang1', g_cyl(0.07, 0.035, 0.32, 14), BM, (0, 0.2, 0), parent=BANG, ink=0.01); obj('bang2', g_sphere(0.05, 12, 10), BM, (0, -0.04, 0), parent=BANG, ink=0.01, smooth=True)
AMB = [{'o': obj('spark', g_octa(1.0), mat_emit('#fff6c8', 5), parent=FXG, ink=0, share='spark', shadow=False), 'p': ((R() - 0.5) * 5, 1.6 + R() * 3, -4 + R() * 5), 'k': R() * 6} for i in range(14)]
FLY = grp('FLY', parent=FXG); obj('flyb', g_sphere(0.018, 10, 8), mat_toon('#1a1418'), parent=FLY, ink=0.003)
WM = mat_fade('#e8f4ff'); set_alpha(WM, 0.8)
WINGS = [obj('wing', g_plane(0.03, 0.018), WM, (s * 0.016, 0.01, 0), parent=FLY, ink=0, shadow=False) for s in (-1, 1)]

# ---------------- key light ----------------
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); S.collection.objects.link(sun)
sun.data.energy = 2.2; sun.data.color = (1.0, 0.95, 0.88); sun.data.angle = math.radians(12); sun.rotation_euler = (math.radians(38), 0, math.radians(-35))
fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'AREA')); S.collection.objects.link(fill)
fill.data.energy = 350; fill.data.size = 6; fill.data.color = (0.85, 0.9, 1.0); fill.location = (0, -9, 4); fill.rotation_euler = (math.radians(70), 0, 0)

# Blender stage, part 4 (V2 — 10-Step Graphics Upgrade from @itsmadeatnight PDF):
#   1. Procedural modeling: wainscot panel moldings, brass picture rails + hood lamps, Parisian balconies/shutters/wires
#   2. Procedural PBR textures: varnished oak parquet + roughness, crimson velvet damask + bump, weathered wood, wet cobble
#   3. Emissive materials: glowing sconces, chandeliers, picture lamps, café lanterns, alternating lit/dark Paris windows
#   4. Baked lighting: zero-cost warm amber light pools + cool violet corner AO decals (zero shadow buffer overhead!)
#   5. Exponential / depth mist: wired via Blender 5.3 Mist pass (distant Paris & far gallery recede subtly)
#   6. Planar / glossy reflections: clearcoat + worn varnish roughness on parquet floor & wet puddle masks on cobblestones
#   7. Instanced particles: shared-mesh soft glowing dust orbs + rain streaks outside Paris exit door
#   8. Selective HDR bloom: Blender 5.3 Compositor Glare (Fog Glow, Threshold 1.45) — bulbs bloom, signs & faces stay sharp!
#   9. Motion blur: intentionally OFF so comedy dialogue expressions stay crisp
#  10. Color grade: AgX Medium-High Contrast + warm highlights / cool violet shadows / soft vignette / fine grain in post
SETS = {}
SET_X = {}
SET_LOOK = {}

# Soft violet ground contact shadow decal (grounds every 2D card onto the glossy floor!)
AO_MAT = mat_decal('corner_ao', opacity=0.72)
POOL_AMBER = mat_decal('light_pool', opacity=0.46, emit_s=1.45, tint='#ffc466')
POOL_SOFT = mat_decal('light_pool', opacity=0.30, emit_s=0.95, tint='#ffd280')
DUST_MAT = mat_decal('dust_orb', opacity=0.78, emit_s=2.2, tint='#ffecb8')
DUST_CL_MAT = mat_decal('dust_orb', opacity=0.74, emit_s=2.1, tint='#ffe3a3')

# Helper: framed painting with thick gilded molding, hanging rail, wires, AND glowing brass picture lamp!
def framed_art(parent, x, y, z, w, h, tex_name, ry=0.0, frame_col='#d6ab42', tilt=0.0, lamp_hood=True):
    g = grp('art_' + tex_name, (x, y, z), (0, ry, tilt), parent=parent)
    fw = 0.085
    fm = mat_toon(frame_col, 0.24, 0.80)
    # 4 molding rails + inner gold bevel
    obj('fr_t', g_box(w + fw * 2, fw, 0.10), fm, (0, h / 2 + fw / 2, 0.02), parent=g, ink=0.008)
    obj('fr_b', g_box(w + fw * 2, fw, 0.10), fm, (0, -h / 2 - fw / 2, 0.02), parent=g, ink=0.008)
    obj('fr_l', g_box(fw, h, 0.10), fm, (-w / 2 - fw / 2, 0, 0.02), parent=g, ink=0.008)
    obj('fr_r', g_box(fw, h, 0.10), fm, (w / 2 + fw / 2, 0, 0.02), parent=g, ink=0.008)
    for sx in (-1, 1):
        for sy in (-1, 1):
            obj('ros', g_sphere(0.058, 10, 8), mat_toon('#f5cf64', 0.20, 0.85), (sx * (w / 2 + fw / 2), sy * (h / 2 + fw / 2), 0.065), parent=g, ink=0.004)
    cv = obj('cv_' + tex_name, g_plane(w, h), mat_tex(tex_name, unlit=True, rough=0.45), (0, 0, 0.015), parent=g, ink=0)
    if lamp_hood:
        # Brass museum picture-rail hanging wires
        wire_m = mat_toon('#b58d38', 0.35, 0.7)
        for sx in (-1, 1):
            obj('pw', g_cyl(0.007, 0.007, 1.35, 6), wire_m, (sx * (w * 0.36), h / 2 + 0.72, 0.01), parent=g, ink=0, shadow=False)
        # Overhead brass hood lamp oriented HORIZONTALLY (0, 0, P2) cleanly below gallery sign!
        ly = h / 2 + fw + 0.14
        obj('lh_arm', g_cyl(0.015, 0.015, 0.22, 8), fm, (0, ly, 0.11), (P2, 0, 0), g, ink=0.003, shadow=False)
        obj('lh_hood', g_cyl(0.044, 0.056, w * 0.60, 12), fm, (0, ly, 0.22), (0, 0, P2), g, ink=0.005, shadow=False)
        obj('lh_bulb', g_box(w * 0.52, 0.028, 0.032), mat_emit('#ffdfa0', 4.0), (0, ly - 0.040, 0.20), parent=g, ink=0, shadow=False)
        # Zero-cost baked warm amber pool on wall behind/above canvas (PDF Step 4!)
        obj('lh_pool', g_plane(w * 2.2, h * 2.0), POOL_SOFT, (0, 0.08, -0.008), parent=g, ink=0, shadow=False)
    return g, cv

def fluted_col(parent, x, z, h=4.2):
    g = grp('col', (x, 0, z), parent=parent)
    st = mat_pbr('marble', rep=(1, 2), coat=0.18, spec=0.45, rough_val=0.48)
    gd = mat_toon('#dfb246', 0.24, 0.78)
    obj('base1', g_box(0.78, 0.24, 0.78), st, (0, 0.12, 0), parent=g, ink=0.008)
    obj('base2', g_cyl(0.32, 0.36, 0.14, 16), gd, (0, 0.31, 0), parent=g, ink=0.005)
    obj('shaft', g_cyl(0.24, 0.27, h - 0.78, 16), st, (0, h / 2, 0), parent=g, ink=0.010, smooth=True)
    for k in range(8):
        a = k * math.pi / 4
        obj('rib', g_box(0.04, h - 0.90, 0.04), mat_toon('#cbbba2', 0.58), (math.cos(a) * 0.255, h / 2, math.sin(a) * 0.255), (0, -a, 0), g, ink=0.002)
    obj('cap1', g_cyl(0.35, 0.26, 0.18, 16), gd, (0, h - 0.30, 0), parent=g, ink=0.005)
    obj('cap2', g_box(0.80, 0.20, 0.80), st, (0, h - 0.10, 0), parent=g, ink=0.008)
    return g

def chandelier(parent, x, y, z):
    g = grp('chan', (x, y, z), parent=parent)
    gd = mat_toon('#e3b84c', 0.20, 0.88)
    obj('chain', g_cyl(0.022, 0.022, 0.92, 8), gd, (0, -0.46, 0), parent=g, ink=0.004)
    obj('ring', g_torus(0.58, 0.044, 24, 8), gd, (0, -0.92, 0), (P2, 0, 0), g, ink=0.006, smooth=True)
    obj('inring', g_torus(0.30, 0.024, 18, 6), gd, (0, -0.92, 0), (P2, 0, 0), g, ink=0.003, smooth=True)
    for k in range(6):
        a = k * math.pi / 3
        bx, bz = math.cos(a) * 0.58, math.sin(a) * 0.58
        obj('arm', g_cyl(0.016, 0.016, 0.58, 6), gd, (bx * 0.5, -0.92, bz * 0.5), (0, -a, P2), g, ink=0.003)
        obj('bulb', g_sphere(0.078, 10, 8), mat_emit('#ffebaa', 4.6), (bx, -0.80, bz), parent=g, ink=0.003, smooth=True)
    return g

def sconce(parent, x, y, z):
    g = grp('sconce', (x, y, z), parent=parent)
    gd = mat_toon('#e0b342', 0.22, 0.82)
    obj('plate', g_cyl(0.10, 0.12, 0.05, 12), gd, (0, 0, 0.02), (P2, 0, 0), g, ink=0.004)
    obj('arm', g_cyl(0.022, 0.022, 0.22, 8), gd, (0, -0.02, 0.12), (P2, 0, 0), g, ink=0.003)
    obj('globe', g_sphere(0.105, 12, 10), mat_emit('#ffea9e', 4.4), (0, 0.10, 0.22), parent=g, ink=0.004, smooth=True)
    # Zero-cost baked warm golden wall halo directly behind every brass sconce (PDF Step 4!)
    obj('sc_pool', g_plane(2.15, 2.35), POOL_AMBER, (0, -0.05, 0.032), parent=g, ink=0, shadow=False)
    return g

def velvet_bench(parent, x, z, ry=0.0):
    g = grp('bench', (x, 0, z), (0, ry, 0), parent=parent)
    wd = mat_toon('#402517', 0.52, 0.35)
    vl = mat_toon('#7d182d', 0.72, 0.22)
    gd = mat_toon('#dfb246', 0.24, 0.80)
    obj('cush', g_rbox(1.56, 0.16, 0.64, 0.06, 3), vl, (0, 0.44, 0), parent=g, ink=0.008)
    obj('trim', g_box(1.58, 0.04, 0.66), gd, (0, 0.35, 0), parent=g, ink=0.004)
    for sx in (-0.64, 0.64):
        for sz in (-0.22, 0.22):
            obj('leg', g_cyl(0.04, 0.032, 0.34, 8), wd, (sx, 0.17, sz), parent=g, ink=0.005)
    return g

def ladder(parent, x, z, ry=0.22):
    g = grp('ladder', (x, 0, z), (0, ry, 0), parent=parent)
    wd = mat_toon('#9c6838', 0.65)
    for sx in (-0.24, 0.24):
        obj('rf', g_box(0.055, 1.56, 0.065), wd, (sx, 0.76, 0.14), (0.18, 0, 0), g, ink=0.006)
        obj('rb', g_box(0.055, 1.56, 0.065), wd, (sx, 0.76, -0.22), (-0.18, 0, 0), g, ink=0.006)
    for i in range(5):
        y = 0.24 + i * 0.28
        z_f = 0.26 - i * 0.05
        obj('stp', g_box(0.50, 0.04, 0.12), wd, (0, y, z_f), parent=g, ink=0.005)
    obj('top', g_box(0.56, 0.05, 0.22), mat_toon('#7c4e28', 0.60), (0, 1.52, -0.04), parent=g, ink=0.006)
    return g

def stanchion_pair(parent, x0, x1, z):
    gd = mat_toon('#e5bc4f', 0.22, 0.85)
    rp = mat_toon('#a81b2a', 0.74)
    for sx in (x0, x1):
        g = grp('st', (sx, 0, z), parent=parent)
        obj('base', g_cyl(0.14, 0.17, 0.06, 16), gd, (0, 0.03, 0), parent=g, ink=0.006)
        obj('post', g_cyl(0.030, 0.034, 0.86, 12), gd, (0, 0.46, 0), parent=g, ink=0.005)
        obj('ball', g_sphere(0.060, 12, 10), gd, (0, 0.92, 0), parent=g, ink=0.005, smooth=True)
    pts = []
    for i in range(13):
        u = i / 12
        pts.append((x0 + (x1 - x0) * u, 0.76 - 0.18 * math.sin(u * math.pi), z))
    rope = obj('rope', g_tube(pts, 0.028, 8), rp, parent=parent, ink=0.005, smooth=True)
    return rope

# ==============================================================================
# SET 1: LOUVRE SALON CARRÉ + RAIN-LIT 1911 PARIS STREET (x = 0)
# ==============================================================================
SET_X['louvre'] = 0
LV = grp('set_louvre', (0, 0, 0))
SETS['louvre'] = LV
# Moody warm interior vs. twilight indigo-violet Paris atmosphere (PDF Steps 3, 5, 10!)
SET_LOOK['louvre'] = ('#2b3b68', 0.48, 1.85, (1.0, 0.89, 0.72))

# PDF Steps 2 & 6: Glossy varnished European oak parquet floor with wear/roughness map + clearcoat reflections!
obj('fl', g_plane(20.0, 10.0), mat_pbr('parquet', 'parquet_rough', rep=(8, 4), coat=0.62, coat_rough=0.10, spec=0.55), (3.5, 0, 1.5), (-P2, 0, 0), LV, ink=0)

# Deep velvet burgundy damask walls + subtle woven fabric bump (PDF Step 2)
DAM = mat_pbr('damask', bump_name='damask_bump', rep=(6, 2), bump_str=0.22, rough_val=0.72, spec=0.24)
obj('wn_l', g_box(13.4, 4.2, 0.18), DAM, (1.20, 2.1, -3.09), parent=LV, ink=0.006)
obj('wn_r', g_box(3.4, 4.2, 0.18), DAM, (11.00, 2.1, -3.09), parent=LV, ink=0.006)
obj('wn_t', g_box(1.42, 1.62, 0.18), DAM, (8.60, 3.39, -3.09), parent=LV, ink=0.006)
obj('ww', g_box(0.18, 4.2, 9.2), DAM, (-5.5, 2.1, 1.5), parent=LV, ink=0.006)
obj('we', g_box(0.18, 4.2, 9.2), DAM, (12.5, 2.1, 1.5), parent=LV, ink=0.006)
obj('ceil_gal', g_plane(18.5, 9.5), mat_toon('#301e2b', 0.85), (3.5, 4.2, 1.5), (P2, 0, 0), LV, ink=0)

# PDF Step 1: Procedural wainscoting molding panels, gilded ceiling crown & walnut baseboard
for sx, sw in ((1.20, 13.4), (11.00, 3.4)):
    obj('bb', g_box(sw, 0.28, 0.09), mat_toon('#2f1c14', 0.55), (sx, 0.14, -2.97), parent=LV, ink=0.005)
    obj('dd', g_box(sw, 0.10, 0.08), mat_toon('#e3d4b8', 0.50), (sx, 0.96, -2.97), parent=LV, ink=0.004)
    # Recessed dark violet corner AO along baseboard & ceiling seams (PDF Step 4!)
    obj('ao_b', g_plane(sw, 0.52), AO_MAT, (sx, 0.52, -2.98), parent=LV, ink=0, shadow=False)
    obj('ao_t', g_plane(sw, 0.65), AO_MAT, (sx, 3.72, -2.98), (0, 0, math.pi), LV, ink=0, shadow=False)
# Decorative recessed wainscot boxes along gallery wall
for wx in (-4.0, -2.9, -1.65, -0.45, 0.75, 1.85, 3.2, 4.5, 5.8, 7.1, 10.2, 11.4):
    obj('wp', g_box(0.92, 0.46, 0.04), mat_toon('#5b1424', 0.78), (wx, 0.58, -2.985), parent=LV, ink=0.004, shadow=False)
obj('cr', g_box(18.2, 0.18, 0.16), mat_toon('#e3b84c', 0.24, 0.75), (3.5, 4.02, -2.96), parent=LV, ink=0.006)
obj('prail', g_cyl(0.018, 0.018, 12.8, 8), mat_toon('#d9ad42', 0.26, 0.8), (1.1, 3.22, -2.97), (0, P2, 0), LV, ink=0.002, shadow=False)

# Baked warm amber floor light pools beneath chandeliers & paintings (PDF Step 4!)
for px, pz, sc in ((-0.2, -1.3, 3.2), (4.0, -1.1, 3.4), (8.6, -1.1, 2.8)):
    obj('fp', g_plane(sc, sc * 0.78), POOL_SOFT, (px, 0.008, pz), (-P2, 0, 0), LV, ink=0, shadow=False)

# 5 fluted veined-marble columns lining the Salon Carré
for cx in (-4.4, -2.35, 2.25, 6.25, 10.65):
    fluted_col(LV, cx, -2.70, 4.12)

# Foreground / side parallax accents
velvet_bench(LV, -2.75, 0.65, 0.25)
velvet_bench(LV, 2.05, 1.15, -0.18)
velvet_bench(LV, 6.55, 1.05, 0.15)
velvet_bench(LV, 10.45, 0.65, -0.22)

# Decorative potted gallery palms / museum urns
for ux in (-3.65, 5.75, 10.10):
    u_g = grp('urn', (ux, 0, -2.18), parent=LV)
    obj('ped', g_box(0.46, 0.62, 0.46), mat_pbr('marble', rep=(1, 1), rough_val=0.52), (0, 0.31, 0), parent=u_g, ink=0.006)
    obj('pot', g_cyl(0.24, 0.16, 0.38, 12), mat_toon('#b8603e', 0.60), (0, 0.80, 0), parent=u_g, ink=0.006)
    obj('bush1', g_sphere(0.32, 12, 10), mat_toon('#317d40', 0.72), (0, 1.18, 0), parent=u_g, ink=0.008, smooth=True)
    obj('bush2', g_sphere(0.24, 10, 8), mat_toon('#469e4d', 0.68), (0.14, 1.38, 0.08), parent=u_g, ink=0.006, smooth=True)

# 6 Glowing brass sconces + 3 Overhead chandeliers
for lx in (-1.35, 1.40, 3.05, 5.15, 7.25, 10.05):
    sconce(LV, lx, 2.48, -2.99)
CHANS = [chandelier(LV, cx, 4.18, -0.35 + (i % 2) * 0.45) for i, cx in enumerate((-0.4, 4.0, 8.6))]

# Zero-shadow warm practical pools (Intel Iris Xe safe — zero Shadow Buffer Full crashes!)
lamp(LV, 0.0, 3.25, -0.8, energy=210, col=(1.0, 0.86, 0.62), r=0.65)
lamp(LV, 4.1, 3.25, -0.6, energy=215, col=(1.0, 0.88, 0.66), r=0.65)
lamp(LV, 8.6, 3.20, -0.8, energy=200, col=(1.0, 0.90, 0.72), r=0.65)

# Museum paintings with brass hood lamps & hanging wires
framed_art(LV, -3.45, 1.85, -2.95, 1.10, 1.38, 'alt_art_1')
framed_art(LV,  1.25, 1.85, -2.95, 0.92, 1.16, 'alt_art_2')
framed_art(LV,  5.55, 1.85, -2.95, 0.90, 1.14, 'alt_art_3')

# HERO MONA LISA
MONA_FRAME, MONA_BACK_OBJ = framed_art(LV, 0.0, 1.76, -2.95, 0.78, 0.98, 'bare_pegs')
MONA_CANVAS = obj('mona_canvas', g_plane(0.78, 0.98), mat_tex('mona_lisa', unlit=True, rough=0.42), (0.0, 1.76, -2.92), parent=LV, ink=0.004)
MONA_BRB = obj('mona_brb', g_plane(0.78, 0.98), mat_tex('brb_note', unlit=True), (0.0, 1.76, -2.925), parent=LV, ink=0)

# Ladder + velvet stanchion ropes
ladder(LV, -1.55, -2.28, 0.28)
ROPE_HERO = stanchion_pair(LV, -1.45, 1.45, -1.18)

# 5 Crisp In-World Signs
obj('sg_salon', g_plane(2.15, 0.58), mat_tex('sign_salon', unlit=True), (0.0, 2.98, -2.94), parent=LV, ink=0.006)
obj('sg_sec', g_plane(1.68, 0.52), mat_tex('sign_security', unlit=True), (3.85, 2.72, -2.94), parent=LV, ink=0.006)
obj('sg_exit', g_plane(1.52, 0.44), mat_tex('sign_exit', unlit=True), (8.60, 2.98, -2.94), parent=LV, ink=0.006)
obj('sg_touch', g_plane(0.56, 0.22), mat_tex('sign_touch', unlit=True), (-1.45, 0.98, -1.12), parent=LV, ink=0.004)
obj('sg_flash', g_plane(0.62, 0.24), mat_tex('sign_flash', unlit=True), (1.35, 1.05, -2.94), parent=LV, ink=0.004)

# Ornate Exit Door
DOOR_PIV = grp('exit_door_piv', (9.28, 0, -2.98), parent=LV)
DOOR_M = mat_toon('#5b341e', 0.55)
obj('door_leaf', g_box(1.36, 2.56, 0.09), DOOR_M, (-0.68, 1.28, 0), parent=DOOR_PIV, ink=0.010)
obj('door_pan1', g_box(1.00, 0.92, 0.11), mat_toon('#704026', 0.58), (-0.68, 1.82, 0), parent=DOOR_PIV, ink=0.005)
obj('door_pan2', g_box(1.00, 0.88, 0.11), mat_toon('#704026', 0.58), (-0.68, 0.68, 0), parent=DOOR_PIV, ink=0.005)
obj('door_kick', g_box(1.34, 0.28, 0.11), mat_toon('#d6aa42', 0.24, 0.8), (-0.68, 0.14, 0), parent=DOOR_PIV, ink=0.004)
obj('door_knob', g_sphere(0.065, 12, 10), mat_toon('#f5cf64', 0.18, 0.9), (-1.18, 1.08, 0.10), parent=DOOR_PIV, ink=0.004, smooth=True)
for jx in (7.86, 9.34):
    obj('jamb', g_box(0.16, 2.66, 0.28), mat_toon('#e3b84c', 0.25, 0.72), (jx, 1.33, -2.98), parent=LV, ink=0.006)
obj('lintel', g_box(1.66, 0.18, 0.28), mat_toon('#e3b84c', 0.25, 0.72), (8.60, 2.65, -2.98), parent=LV, ink=0.006)

# ================= RAIN-LIT TWILIGHT 1911 PARIS STREET OUTSIDE DOOR (ALL 10 PDF STEPS!) =================
PARIS = grp('paris_ext', (8.60, 0, -5.8), parent=LV)
# Step 2 & 6: Rain-wet cobblestone street with mirror puddle roughness map!
obj('cob', g_plane(14.0, 6.2), mat_pbr('cobble', 'cobble_rough', rep=(6, 3), coat=0.55, coat_rough=0.06, spec=0.65), (0, 0.0, 0.2), (-P2, 0, 0), PARIS, ink=0)
# Step 1, 2, 3: Procedural Haussmann buildings with stained plaster, shutters, wrought-iron balconies, lit & dark windows!
WIN_LIT = mat_emit('#ffcf78', 2.6)
WIN_COOL = mat_emit('#7fb9ff', 2.2)
WIN_DARK = mat_toon('#20263a', 0.35, 0.6)
SHUTTER_M = mat_toon('#466d78', 0.70)
IRON_M = mat_toon('#1c1c24', 0.50)
PLASTER = mat_pbr('plaster', rep=(2, 2), rough_val=0.80)
for hi, (hx, tint, hh) in enumerate(((-3.0, '#c8b69d', 4.8), (0.0, '#d9bfa0', 5.4), (3.0, '#b9c8d8', 4.9))):
    hg = grp('haus', (hx, 0, -2.6), parent=PARIS)
    obj('hw', g_box(2.85, hh, 2.0), PLASTER if hi == 1 else mat_toon(tint, 0.76), (0, hh / 2, 0), parent=hg, ink=0.010)
    obj('hr', g_rbox(2.95, 1.1, 2.2, 0.06, 2, 0.7, 0.9), mat_toon('#3e495e', 0.62), (0, hh + 0.45, 0), parent=hg, ink=0.010)
    for wy_i, wy in enumerate((1.4, 2.85, 4.1)):
        for wx_i, wx in enumerate((-0.78, 0.0, 0.78)):
            lit_mode = (hi * 7 + wy_i * 5 + wx_i * 3) % 5
            wm = WIN_LIT if lit_mode in (0, 2) else (WIN_COOL if lit_mode == 3 else WIN_DARK)
            obj('hwin', g_box(0.42, 0.70, 0.06), wm, (wx, wy, 1.02), parent=hg, ink=0.004, shadow=False)
            # Paired French shutters flanking each window
            for sx in (-1, 1):
                obj('shut', g_box(0.14, 0.70, 0.05), SHUTTER_M, (wx + sx * 0.29, wy, 1.03), parent=hg, ink=0.002, shadow=False)
        # Wrought-iron balcony rail running across upper floor
        if wy_i == 1:
            obj('bal', g_box(2.55, 0.07, 0.34), IRON_M, (0, wy - 0.38, 1.16), parent=hg, ink=0.003, shadow=False)
            obj('bral', g_box(2.55, 0.05, 0.05), IRON_M, (0, wy - 0.04, 1.30), parent=hg, ink=0.002, shadow=False)
# Striped café awning + hanging glowing café lanterns + overhead power wires!
for k in range(7):
    obj('awn_s', g_box(0.36, 0.10, 0.95), mat_toon('#c93b44' if k % 2 == 0 else '#efe6d4', 0.65), (-1.08 + k * 0.36, 2.02, -1.2), (0.35, 0, 0), PARIS, ink=0.003, shadow=False)
obj('wire', g_tube([(-3.8, 3.05, -0.5), (-1.5, 2.75, -0.4), (0.8, 2.80, -0.4), (3.4, 3.10, -0.5)], 0.014, 6), IRON_M, parent=PARIS, ink=0, shadow=False)
for lx in (-2.0, -0.6, 0.8, 2.2):
    obj('clnt', g_sphere(0.11, 10, 8), mat_emit('#ffcf78', 4.0), (lx, 2.72, -0.42), parent=PARIS, ink=0.002, shadow=False)
obj('plp', g_cyl(0.05, 0.07, 3.0, 10), IRON_M, (-1.55, 1.5, 0.6), parent=PARIS, ink=0.005)
obj('plb', g_sphere(0.16, 12, 10), mat_emit('#ffe8a0', 4.5), (-1.55, 3.08, 0.6), parent=PARIS, ink=0.004, shadow=False)
# Drifting clouds
P_CLOUDS = []
for i, cx in enumerate((-2.8, 0.2, 3.0)):
    cg = grp('pcl', (cx, 3.6 + (i % 2) * 0.45, -4.5), parent=PARIS); P_CLOUDS.append(cg)
    for k in range(3):
        obj('cp', g_sphere(0.65 - k * 0.10, 12, 8), mat_toon('#8fa3c8', 0.92), (k * 0.55 - 0.55, (k % 2) * 0.18, 0), parent=cg, ink=0, smooth=True, shadow=False)
# PDF Step 7: Instanced thin rain streaks shimmering outside Paris exit door!
RAIN_M = mat_emit('#bcd8ff', 2.2)
RAIN_DROPS = [obj('rn' + str(i), g_cyl(0.006, 0.006, 0.42, 4), RAIN_M, ((i * 0.37) % 3.6 - 1.8, (i * 0.61) % 3.6, -0.4 + (i % 5) * 0.35), (0, 0, 0.16), PARIS, ink=0, share='rain_drop', shadow=False) for i in range(28)]

# Real 3D Camera Flash Rings + PDF Step 7: Soft Glowing Shared-Mesh Dust Orbs (NO chunky white octahedrons!)
FLASH_RING = [obj('flr' + str(i), g_torus(0.55, 0.06, 28, 8), mat_emit('#fffbe0', 5.5), (fx, 1.55, -1.45), parent=LV, ink=0, shadow=False) for i, fx in enumerate((-0.88, 0.72, 0.28))]
SPARKS_LV = [obj('splv' + str(i), g_plane(0.072, 0.072), DUST_MAT, ((i % 7 - 3) * 1.9, 1.3 + (i * 37 % 10) * 0.24, -1.8 + (i % 4) * 0.9), parent=LV, ink=0, share='dust_lv', shadow=False) for i in range(36)]

# ==============================================================================
# SET 2: COZY MOONLIT 1911 PARIS APARTMENT CLOSET (x = 60)
# ==============================================================================
SET_X['closet'] = 60
CL = grp('set_closet', (60, 0, 0))
SETS['closet'] = CL
SET_LOOK['closet'] = ('#1e2d54', 0.45, 0.95, (1.0, 0.84, 0.60))

WPL = mat_pbr('wood_planks', 'wood_planks_rough', rep=(4, 2), rough_val=0.62, spec=0.35)
CFL = mat_pbr('parquet', 'parquet_rough', rep=(3, 3), coat=0.45, coat_rough=0.14, spec=0.48)
room(CL, 5.2, 4.4, 3.4, WPL, CFL, '#281b15', '#c89e3c')
# Ambient glow halos on closet wood walls + swinging bulb
obj('cl_ao', g_plane(5.2, 0.56), AO_MAT, (0, 0.48, -2.18), parent=CL, ink=0, shadow=False)
# Baked warm amber Edison light pool on back wall & crate!
obj('cl_pool', g_plane(2.8, 2.8), POOL_AMBER, (0.05, 1.85, -2.16), parent=CL, ink=0, shadow=False)
lamp(CL, 0.05, 2.35, -0.3, energy=220, col=(1.0, 0.82, 0.50), r=0.40)
lamp(CL, -1.6, 1.95, 0.8, energy=115, col=(0.45, 0.65, 1.0), r=0.50)

# Slatted wooden crate stool under Vincenzo (height 0.52m!)
cr_g = grp('crate', (-0.24, 0, -0.35), parent=CL)
for i in range(4):
    obj('slat', g_box(0.68, 0.11, 0.56), mat_toon('#8f5e36' if i % 2 == 0 else '#7a4d2c', 0.72), (0, 0.07 + i * 0.125, 0), parent=cr_g, ink=0.006)
obj('ctop', g_box(0.72, 0.04, 0.60), mat_toon('#a37042', 0.64), (0, 0.50, 0), parent=cr_g, ink=0.006)

# Crooked Mona Lisa hanging on closet wood wall (no brass gallery lamp — moody bare bulb!)
framed_art(CL, 0.72, 1.48, -1.98, 0.68, 0.86, 'mona_lisa', frame_col='#5e3f24', tilt=-0.06, lamp_hood=False)

# Hanging clothes rod + 5 swaying colorful 1911 garments
obj('rod', g_cyl(0.028, 0.028, 3.4, 10), mat_toon('#cfd6df', 0.25, 0.8), (-0.75, 2.18, -1.45), (0, 0, P2), CL, ink=0.005)
SHIRTS = []
for i, (sx, sc, sh) in enumerate(((-1.95, '#efe8dc', 0.72), (-1.45, '#4b7fa8', 0.68), (-0.98, '#b83c48', 0.76), (-0.52, '#3d8f66', 0.66), (-0.08, '#d9a443', 0.70))):
    sg = grp('shirt', (sx, 2.14, -1.45), parent=CL); SHIRTS.append(sg)
    obj('hk', g_torus(0.06, 0.012, 10, 6), mat_toon('#dfe4ea'), (0, -0.02, 0), parent=sg, ink=0.002)
    obj('cl', g_rbox(0.38, sh, 0.12, 0.04, 2), mat_toon(sc, 0.80), (0, -sh / 2 - 0.08, 0), parent=sg, ink=0.006)

# Corner souvenir shelf & cardboard boxes
obj('shf', g_box(1.4, 0.05, 0.44), mat_toon('#6e4628'), (1.45, 1.98, -1.78), parent=CL, ink=0.005)
obj('bx1', g_rbox(0.56, 0.34, 0.36, 0.02, 2), mat_toon('#be925c'), (1.28, 2.18, -1.76), (0, 0.12, 0), CL, ink=0.006)
obj('bx1_lbl', g_plane(0.46, 0.22), mat_tex('sign_closet_box', unlit=True), (1.28, 2.18, -1.57), (0, 0.12, 0), CL, ink=0)
obj('bx2', g_rbox(0.44, 0.28, 0.34, 0.02, 2), mat_toon('#9a7042'), (1.82, 2.15, -1.76), (0, -0.18, 0), CL, ink=0.006)

# Tiny barred attic window showing glowing moonlit blue Paris sky!
obj('win_bg', g_plane(0.84, 0.92), mat_emit('#5a92e0', 2.1), (-2.55, 1.88, -0.35), (0, P2, 0), CL, ink=0, shadow=False)
for dy in (-0.46, 0.0, 0.46):
    obj('wb', g_box(0.06, 0.05, 0.88), mat_toon('#2c221d'), (-2.52, 1.88 + dy, -0.35), parent=CL, ink=0.004)
for dz in (-0.42, 0.0, 0.42):
    obj('wv', g_box(0.06, 0.96, 0.05), mat_toon('#2c221d'), (-2.52, 1.88, -0.35 + dz), parent=CL, ink=0.004)

# Swinging bare Edison bulb with selective HDR glow!
BULB_PIV = grp('bulb_piv', (0.08, 3.25, -0.30), parent=CL)
obj('cord', g_cyl(0.016, 0.016, 0.86, 6), mat_toon('#1c1816'), (0, -0.43, 0), parent=BULB_PIV, ink=0.003)
obj('edison', g_sphere(0.11, 14, 10), mat_emit('#ffdf8a', 5.2), (0, -0.88, 0), parent=BULB_PIV, ink=0.005, smooth=True, shadow=False)
SPARKS_CL = [obj('spcl' + str(i), g_plane(0.062, 0.062), DUST_CL_MAT, ((i % 5 - 2) * 0.65, 1.0 + (i * 29 % 8) * 0.24, -1.2 + (i % 4) * 0.65), parent=CL, ink=0, share='dust_cl', shadow=False) for i in range(18)]

def animate_sets(f, setname):
    t = f / 30.0
    if setname == 'louvre':
        is_stolen = f >= 290
        show_brb = f >= 731
        MONA_CANVAS.hide_render = is_stolen
        MONA_BRB.hide_render = not show_brb
        if 268 <= f < 290:
            u = (f - 268) / 22.0
            MONA_CANVAS.location = (0.0, 1.76 - u * 0.42, -2.92 + u * 0.14)
            MONA_CANVAS.rotation_euler = (0.08 * u, 0.0, -0.18 * u)
        elif f < 88:
            MONA_CANVAS.location = (0.0, 1.76, -2.92)
            MONA_CANVAS.rotation_euler = (0.0, 0.0, math.sin(f * 0.45 + 1.15) * 0.04)
        else:
            MONA_CANVAS.location = (0.0, 1.76, -2.92)
            MONA_CANVAS.rotation_euler = (0.0, 0.0, 0.0)

        door_open = 0.0 if f < 636 else min(1.0, (f - 636) / 22.0)
        door_open = door_open * door_open * (3 - 2 * door_open)
        DOOR_PIV.rotation_euler = (0.0, -door_open * 1.32, 0.0)

        for i, ch in enumerate(CHANS):
            ch.rotation_euler = (math.cos(t * 1.1 + i) * 0.035, t * 0.25 + i * 1.1, math.sin(t * 1.3 + i) * 0.055)
        ROPE_HERO.rotation_euler = (math.sin(t * 1.7) * 0.04, 0.0, 0.0)
        for i, cg in enumerate(P_CLOUDS):
            cg.location = (((-2.8 + i * 2.9 + t * 0.45 + 4.5) % 9.0) - 4.5, 3.6 + (i % 2) * 0.45, -4.5)
        # Animated rain falling outside open Paris exit door (cleanly in street plane!)
        for i, rn in enumerate(RAIN_DROPS):
            ry = 3.8 - ((t * 5.8 + i * 0.47) % 3.8)
            rx = ((i * 0.37) % 3.4 - 1.7) - (ry * 0.12)
            rn.location = (rx, ry, -1.5 + (i % 5) * 0.28)
        for i, sp in enumerate(SPARKS_LV):
            sp.location = ((i % 7 - 3) * 1.85 + math.sin(t * 0.9 + i) * 0.25,
                           0.75 + ((i * 0.37 + t * 0.22) % 2.8),
                           -1.9 + (i % 4) * 0.95 + math.cos(t * 0.7 + i) * 0.18)
            sc = 0.65 + 0.55 * abs(math.sin(t * 2.4 + i))
            sp.scale = (sc, sc, sc)

        for i, (ft, rg) in enumerate(zip((1143, 1169, 1195), FLASH_RING)):
            dt = f - ft
            vis = 0 <= dt <= 10
            rg.hide_render = not vis
            if vis:
                u = dt / 10.0
                s = 0.3 + u * 1.3
                rg.scale = (s, s, s)
                rg.rotation_euler = (0, 0, u * 1.2)

    elif setname == 'closet':
        BULB_PIV.rotation_euler = (0.0, 0.0, math.sin(t * 2.3) * 0.14)
        for i, sg in enumerate(SHIRTS):
            sg.rotation_euler = (0.0, 0.0, math.sin(t * 2.0 + i * 0.9) * 0.075)
        for i, sp in enumerate(SPARKS_CL):
            sp.location = ((i % 5 - 2) * 0.65 + math.sin(t * 1.1 + i) * 0.16,
                           0.7 + ((i * 0.29 + t * 0.20) % 2.2),
                           -1.2 + (i % 4) * 0.65)

# Blender stage, part 5: key/fill light, 2D character cards (emission + alpha, billboarded to camera), camera.
# ---------------- character cards ----------------
CM = 2.25
CARD_BM = None
CARDS = []
def card_mat(i):
    m = bpy.data.materials.new(f'card{i}'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'IMG'; t.interpolation = 'Linear'
    e = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
    # Calibrated for AgX so #f8f6f2 character faces stay PURE WHITE without triggering HDR bloom (>1.55)!
    nt.links.new(t.outputs['Color'], e.inputs[0]); e.inputs[1].default_value = 1.28
    nt.links.new(t.outputs['Alpha'], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    return m
def get_card(i):
    while len(CARDS) <= i:
        k = len(CARDS); bm = g_plane(CM * 0.6, CM); bmesh.ops.translate(bm, vec=(0, CM / 2 - CM * 0.025, 0), verts=bm.verts)
        o = obj(f'card{k}', bm, card_mat(k), parent=ROOT, ink=0); CARDS.append(o)
    return CARDS[i]

# ---------------- camera ----------------
camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); S.collection.objects.link(cam); S.camera = cam
camd.sensor_fit = 'VERTICAL'; camd.clip_start = 0.05; camd.clip_end = 400; camd.dof.use_dof = True
def B(p): return Vector((p[0], -p[2], p[1]))


# Blender stage, part 6: the per-frame driver. Reads data/frames.json (exported from your story.js in the browser),
# shows the right set, moves the camera, places the character cards, renders, and mixes dissolves. Resumable.
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def show(o, v):
    o.hide_render = not v
    for c in o.children_recursive: c.hide_render = not v
for o_ in FXG.children_recursive: o_.hide_render = True          # FX start hidden; reveal them in animate_sets
NOCEIL = [o for o in S.objects if o.name.startswith('NOCEIL')]   # ceilings stay open so the camera can look in
CS = 1.05
IMG_CACHE = {}
def apply(f, st):
    setname = st.get('set') or st['sid']
    for k_, g_ in SETS.items(): show(g_, k_ == setname)
    for o_ in NOCEIL: o_.hide_render = True
    c_, s_, e_, col_ = SET_LOOK[setname]; bg.inputs[0].default_value = hexc(c_); bg.inputs[1].default_value = s_; sun.data.energy = e_; sun.data.color = col_
    sx = SET_X[setname]; fill.location = (sx, -9, 4); fill.data.energy = 115 if setname == 'louvre' else 65; fill.data.color = (0.64, 0.56, 0.96); FXG.location = (sx, 0, 0)
    animate_sets(f, setname)
    C = st['cam']; cam.location = B(C['pos']); d = B(C['look']) - B(C['pos'])
    q = d.to_track_quat('-Z', 'Y'); q = q @ Quaternion((0, 0, 1), math.radians(C.get('roll', 0))); cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q
    camd.angle_y = math.radians(C['fov'])
    D = st.get('dof', {'focus': 6, 'cinf': 0}); camd.dof.focus_distance = D['focus']; camd.dof.aperture_fstop = 2.2 if D.get('cinf', 0) > 5 else 4.5
    used = set()
# Use clean safe camera-facing tilt (0 pitch) so 2D cards stay upright and grounded!
    for i, a in enumerate(st['actors']):
        o = get_card(i); show(o, True); o.location = (a['x'], a['y'], a['z']); o.scale = (a['s'] * CS,) * 3
        o.rotation_euler = (0, math.atan2(C['pos'][0] - a['x'], C['pos'][2] - a['z']), 0)
        path = os.path.join(DATA, 'cards', f"c{a['id']}.webp")
        if path not in IMG_CACHE: IMG_CACHE[path] = bpy.data.images.load(path, check_existing=True)
        o.active_material.node_tree.nodes['IMG'].image = IMG_CACHE[path]; used.add(path)
    for j in range(len(st['actors']), len(CARDS)): show(CARDS[j], False)
    return used
if DEMO:   # no browser export: a slow orbit over each example set, 3 stills each
    FRAMES = []
    for k, (name, x0) in enumerate(SET_X.items()):
        for j, u in enumerate((0.0, 0.5, 1.0)):
            a = math.radians(-25 + 50 * u)
            FRAMES.append({'f': k * 3 + j, 'sid': name, 'set': name, 'actors': [], 'dof': {'focus': 7, 'cinf': 0},
                           'cam': {'pos': [x0 + 7 * math.sin(a), 2.0, 7 * math.cos(a) - 1], 'look': [x0, 1.4, -3], 'fov': 50, 'roll': 0}})
    FR = [fr['f'] for fr in FRAMES]
import time
BYF = {fr['f']: fr for fr in FRAMES}
def render_to(p): S.render.filepath = p; bpy.ops.render.render(write_still=True)
def mix(pa, pb, w, outp):
    import numpy as np
    A = bpy.data.images.load(pa); Bi = bpy.data.images.load(pb); n = A.size[0] * A.size[1] * 4
    a = np.empty(n, np.float32); b = np.empty(n, np.float32); A.pixels.foreach_get(a); Bi.pixels.foreach_get(b)
    A.pixels.foreach_set(a * (1 - w) + b * w); A.save_render(outp, scene=S)
    bpy.data.images.remove(A); bpy.data.images.remove(Bi)
t0 = time.time(); n = 0
for f in FR:
    outp = os.path.join(OUT, f'f{f:04d}.jpg')
    if RESUME and os.path.exists(outp): continue
    fr = BYF[f]; S.frame_set(f)
    used = apply(f, fr)
    if 'blend' in fr:     # moving dissolve between shots: render both states and mix
        ta, tb = os.path.join(OUT, '_a.jpg'), os.path.join(OUT, '_b.jpg')
        render_to(ta); used |= apply(f, fr['blend']); render_to(tb); mix(ta, tb, fr['blend']['w'], outp)
    else: render_to(outp)
    for pth in list(IMG_CACHE):
        if pth not in used: bpy.data.images.remove(IMG_CACHE.pop(pth))
    n += 1
    if n % 25 == 0: print(f'frame {f}  avg {(time.time() - t0) / n:.2f} s/frame', flush=True)
print(f'done {n} frames, {(time.time() - t0) / max(n, 1):.2f} s/frame')
