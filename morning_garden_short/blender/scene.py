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

# Blender 5.3.1 EEVEE — 5 Warm Golden-Hour 3D Sets for OA_MorningGarden_27s_V1!
# Seeded PRNG (19042), bright Ricks G1 daylight (0.58-0.70), horizontal brick, real-world meter scale,
# rich props & living environment motion in EVERY shot (E7)!

SETS = {}
SET_X = {'garden': 0, 'window': 30, 'kitchen': 60, 'road': 90, 'shop': 120}
SET_LOOK = {
    'garden':  ('#f7cf92', 0.90, 1.75, (1.0, 0.90, 0.72)),
    'window':  ('#f6d49c', 0.85, 1.60, (1.0, 0.90, 0.72)),
    'kitchen': ('#f0cfa2', 0.78, 1.45, (1.0, 0.88, 0.68)),
    'road':    ('#f7cf94', 0.92, 1.80, (1.0, 0.91, 0.74)),
    'shop':    ('#f7d090', 0.92, 1.80, (1.0, 0.90, 0.72)),
}
RNG = random.Random(19042)

try:
    S.view_settings.view_transform = 'AgX'
    S.view_settings.look = 'AgX - Medium High Contrast'
    S.view_settings.exposure = 0.05
except Exception:
    pass
try:
    W.mist_settings.use_mist = True
    W.mist_settings.start = 10.0
    W.mist_settings.depth = 32.0
    W.mist_settings.falloff = 'QUADRATIC'
except Exception:
    pass
try:
    for node in S.compositing_node_group.nodes:
        if node.type == 'GLARE':
            if 'Threshold' in node.inputs: node.inputs['Threshold'].default_value = 1.85
            if 'Strength' in node.inputs: node.inputs['Strength'].default_value = 0.25
except Exception:
    pass

def _box_proj(m):
    try:
        nt = m.node_tree
        tc = [n for n in nt.nodes if n.type == 'TEX_COORD'][0]
        mp = [n for n in nt.nodes if n.type == 'MAPPING'][0]
        nt.links.new(tc.outputs['Object'], mp.inputs[0])
        for n in nt.nodes:
            if n.type == 'TEX_IMAGE':
                n.projection = 'BOX'; n.projection_blend = 0.15
    except Exception:
        pass

BRK = mat_pbr('brick_gold', bump_name='brick_bump', rep=(0.45, 0.45), bump_str=0.38, rough_val=0.74, spec=0.22); _box_proj(BRK)
STU = mat_pbr('stucco_warm', bump_name='stucco_bump', rep=(0.42, 0.42), bump_str=0.24, rough_val=0.76, spec=0.18); _box_proj(STU)
SOIL = mat_pbr('soil_damp', bump_name='soil_bump', rep=(1.5, 1.5), bump_str=0.42, rough_val=0.84, spec=0.16)
GRS = mat_tex('grass_day', rep=(4, 4), rough=0.82)
WD = mat_pbr('wood_oak', bump_name='wood_bump', rep=(0.65, 0.65), bump_str=0.28, rough_val=0.52, spec=0.32); _box_proj(WD)
TILE = mat_tex('kitchen_tile', rep=(3, 2), rough=0.35)
ROAD_M = mat_tex('road_gold', rep=(1, 4), rough=0.62)
PAV = mat_tex('paving_gold', rep=(4, 4), rough=0.65)
SKY_M = mat_tex('sky_golden', unlit=True)
STONE = mat_toon('#dfd6c4', 0.72, 0.18)
TEAL = mat_toon('#288078', 0.54, 0.24)
CREAM = mat_toon('#f7efe0', 0.64, 0.20)
CORAL = mat_toon('#db5a48', 0.56, 0.22)
GOLD = mat_toon('#f2c04c', 0.45, 0.45)
IRON = mat_toon('#2e3442', 0.38, 0.60)
COPPER = mat_toon('#c97a48', 0.28, 0.85)
LEAF_A = mat_toon('#469e50', 0.65, 0.18)
LEAF_B = mat_toon('#62bc5e', 0.62, 0.18)
GLASS = mat_toon('#8ecae8', 0.12, 0.85, '#b8e4fc', 0.25)
STEAM_M = mat_decal('steam_puff', opacity=0.58, emit_s=0.72)
MOTE_M = mat_emit('#fff2be', 1.45)
FLWR_COLS = [mat_toon(c, 0.55) for c in ('#ff6b8b', '#ffd447', '#ff8c42', '#e85d75', '#fff4e0', '#b197fc')]

def flower(parent, loc, h=0.28, idx=0):
    g = grp('flw', loc, parent=parent)
    obj('stm', g_cyl(0.012, 0.016, h, 5), LEAF_A, (0, h / 2, 0), parent=g, ink=0, shadow=False)
    obj('blm', g_sphere(0.075, 10, 8), FLWR_COLS[idx % len(FLWR_COLS)], (0, h + 0.03, 0), parent=g, ink=0.003, smooth=True, shadow=False)
    obj('ctr', g_sphere(0.030, 8, 6), GOLD, (0, h + 0.06, 0.04), parent=g, ink=0, smooth=True, shadow=False)
    return g

def add_sky(parent, z=-15.0):
    so = obj('sky', g_plane(26.0, 18.0), SKY_M, (0, 6.2, z), parent=parent, ink=0, shadow=False)
    try: so.active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.85
    except Exception: pass

def add_motes(parent, n=12):
    return [obj(f'mt_{i}', g_sphere(0.012, 6, 4), MOTE_M, (RNG.uniform(-2.2, 2.2), RNG.uniform(0.5, 2.8), RNG.uniform(-2.2, 1.4)), parent=parent, ink=0, smooth=True, shadow=False) for i in range(n)]

# ========================= 1. GARDEN (SET_X = 0) =========================
G1 = grp('set_garden', (0, 0, 0)); SETS['garden'] = G1
add_sky(G1, -10.5)
obj('lawn', g_plane(16, 16), GRS, (0, 0, -2.0), (-P2, 0, 0), G1, ink=0)
# Stone garden stepping path
for i, pz in enumerate((1.8, 0.8, -0.2, -1.2)):
    obj('stp', g_cyl(0.32, 0.34, 0.05, 12), STONE, (0.45 + math.sin(i) * 0.14, 0.025, pz), parent=G1, ink=0.004, shadow=False)
# Cottage facade behind garden (open teal-shuttered window!)
obj('cwall', g_box(7.8, 4.8, 1.6), STU, (0, 2.4, -3.55), parent=G1, ink=0.010)
obj('cbase', g_box(7.9, 0.65, 1.68), BRK, (0, 0.32, -3.55), parent=G1, ink=0.008)
obj('croof', g_box(8.4, 0.38, 2.3), CORAL, (0, 4.9, -3.35), (0.28, 0, 0), G1, ink=0.008, shadow=False)
# Upper dormer/attic trim + hanging ivy framing cozy cottage facade
for sx in (-1.35, 1.55):
    obj('ufrm', g_box(0.88, 0.96, 0.14), CREAM, (sx, 3.65, -2.74), parent=G1, ink=0.004, shadow=False)
    obj('ugls', g_box(0.72, 0.80, 0.06), GLASS, (sx, 3.65, -2.68), parent=G1, ink=0.002, shadow=False)
    obj('ushl', g_box(0.28, 0.96, 0.08), TEAL, (sx - 0.58, 3.65, -2.66), parent=G1, ink=0.003, shadow=False)
    obj('ushr', g_box(0.28, 0.96, 0.08), TEAL, (sx + 0.58, 3.65, -2.66), parent=G1, ink=0.003, shadow=False)
# Open cozy window opening with warm interior backing & shutters
obj('win_in', g_box(1.42, 1.18, 0.12), mat_emit('#ffe8b6', 0.65), (0.18, 1.56, -2.72), parent=G1, ink=0, shadow=False)
obj('wfr_t', g_box(1.62, 0.10, 0.22), CREAM, (0.18, 2.18, -2.68), parent=G1, ink=0.004, shadow=False)
obj('wfr_b', g_box(1.70, 0.12, 0.28), STONE, (0.18, 0.94, -2.64), parent=G1, ink=0.004, shadow=False)
for sx in (-1, 1):
    obj('sh', g_box(0.42, 1.24, 0.08), TEAL, (0.18 + sx * 0.96, 1.56, -2.62), (0, sx * 0.22, 0), G1, ink=0.004, shadow=False)
    # Flower box under window
obj('wbx', g_box(1.56, 0.22, 0.26), WD, (0.18, 0.84, -2.52), parent=G1, ink=0.004, shadow=False)
for fi in range(7):
    flower(G1, (-0.42 + fi * 0.20, 0.94, -2.52), 0.22, fi)
# White picket garden fence along sides
for side in (-1, 1):
    for i in range(5):
        obj('pk', g_box(0.11, 0.92, 0.05), CREAM, (side * (1.85 + i * 0.30), 0.46, -0.45), parent=G1, ink=0.003, shadow=False)
    obj('prl', g_box(1.65, 0.07, 0.06), CREAM, (side * 2.45, 0.68, -0.45), parent=G1, ink=0.003, shadow=False)
# Hero raised damp soil flowerbed right in front of Dad!
obj('bed_f', g_box(2.8, 0.22, 1.05), WD, (-0.35, 0.11, -0.95), parent=G1, ink=0.006)
obj('bed_s', g_box(2.64, 0.18, 0.90), SOIL, (-0.35, 0.15, -0.95), parent=G1, ink=0, shadow=False)
G_FLW = []
for i in range(18):
    fx = -1.42 + (i % 9) * 0.26 + RNG.uniform(-0.04, 0.04)
    fz = -1.22 + (i // 9) * 0.42 + RNG.uniform(-0.04, 0.04)
    G_FLW.append(flower(G1, (fx, 0.24, fz), 0.26 + RNG.uniform(0, 0.12), i))
# Watering can prop + wicker basket
obj('wcan', g_cyl(0.14, 0.16, 0.28, 12), TEAL, (-1.45, 0.14, -0.42), parent=G1, ink=0.005)
obj('bskt', g_cyl(0.20, 0.15, 0.22, 12), WD, (0.62, 0.11, -0.48), parent=G1, ink=0.005)
lamp(G1, -1.5, 3.2, 1.8, energy=240, col=(1.0, 0.90, 0.72), r=1.5)
G_MOTES = add_motes(G1, 14)

# ========================= 2. WINDOW (SET_X = 30) =========================
G2 = grp('set_window', (30, 0, 0)); SETS['window'] = G2
add_sky(G2, -8.5)
obj('w_back', g_box(9.0, 6.0, 0.2), STU, (0, 2.2, -2.5), parent=G2, ink=0, shadow=False)
obj('w_tile', g_box(4.8, 1.8, 0.18), TILE, (0, 1.2, -2.38), parent=G2, ink=0, shadow=False)
obj('w_sign', g_plane(1.35, 0.46), mat_tex('sign_kitchen', unlit=True), (0.0, 2.38, -2.30), parent=G2, ink=0.004, shadow=False)
# Warm sunlit foreground window sill + opaque lower wall (hides legs!) + gingham curtains!
obj('w_apron', g_box(3.4, 0.96, 0.36), STU, (0, 0.44, -0.35), parent=G2, ink=0.005)
obj('sill', g_box(2.8, 0.14, 0.56), WD, (0, 0.92, -0.35), parent=G2, ink=0.007)
obj('wf_l', g_box(0.20, 2.2, 0.22), CREAM, (-1.28, 1.95, -0.32), parent=G2, ink=0.005, shadow=False)
obj('wf_r', g_box(0.20, 2.2, 0.22), CREAM, ( 1.28, 1.95, -0.32), parent=G2, ink=0.005, shadow=False)
obj('wf_t', g_box(2.80, 0.22, 0.24), CREAM, ( 0.00, 2.98, -0.32), parent=G2, ink=0.005, shadow=False)
for sx in (-1, 1):
    obj('curt', g_box(0.46, 2.0, 0.08), TEAL, (sx * 1.02, 1.96, -0.52), parent=G2, ink=0.004, shadow=False)
# Foreground blooming flowers framing left & right edges (clear of Daughter's smiling face!)
for fx, idx in ((-1.08, 0), (-0.82, 1), (-0.56, 2), (0.56, 3), (0.82, 4), (1.08, 5)):
    flower(G2, (fx, 0.96, -0.08), 0.22 + (idx % 2) * 0.05, idx)
lamp(G2, 0.0, 2.6, 1.4, energy=230, col=(1.0, 0.90, 0.72), r=1.4)
W_MOTES = add_motes(G2, 10)

# ========================= 3. KITCHEN (SET_X = 60) =========================
G3 = grp('set_kitchen', (60, 0, 0)); SETS['kitchen'] = G3
obj('k_fl', g_plane(10, 10), WD, (0, 0, -1.0), (-P2, 0, 0), G3, ink=0)
obj('k_wb', g_box(8.5, 4.8, 0.2), STU, (0, 2.4, -2.55), parent=G3, ink=0, shadow=False)
obj('k_tl', g_box(5.6, 1.4, 0.10), TILE, (0, 1.50, -2.42), parent=G3, ink=0.004, shadow=False)
# Honey-oak base cabinets + countertop + sunlit window + crisp unclipped sign!
obj('cab', g_box(4.8, 0.88, 0.78), WD, (0, 0.44, -2.02), parent=G3, ink=0.007)
obj('ctop', g_box(4.95, 0.08, 0.86), STONE, (0, 0.90, -2.00), parent=G3, ink=0.005)
obj('kwin', g_box(1.45, 1.08, 0.10), mat_emit('#fff2ce', 0.95), (1.32, 1.95, -2.36), parent=G3, ink=0.004, shadow=False)
obj('ksgn', g_plane(1.52, 0.52), mat_tex('sign_kitchen', unlit=True), (-0.75, 2.42, -2.28), parent=G3, ink=0.004, shadow=False)
# Retro cream/iron stove positioned cleanly BESIDE Mom (x=+0.32) with simmering copper soup pot & kettle!
obj('stove', g_box(0.98, 0.88, 0.78), CREAM, (0.38, 0.44, -1.62), parent=G3, ink=0.006)
obj('st_top', g_box(1.02, 0.06, 0.82), IRON, (0.38, 0.89, -1.62), parent=G3, ink=0.004, shadow=False)
obj('ov_win', g_box(0.68, 0.42, 0.05), IRON, (0.38, 0.42, -1.21), parent=G3, ink=0.003, shadow=False)
obj('ov_hdl', g_cyl(0.02, 0.02, 0.62, 6), GOLD, (0.38, 0.68, -1.16), (0, 0, P2), G3, ink=0, shadow=False)
for kx in (0.06, 0.26, 0.50, 0.70):
    obj('knob', g_sphere(0.036, 8, 6), IRON, (kx, 0.80, -1.20), parent=G3, ink=0, shadow=False)
obj('pot', g_cyl(0.22, 0.20, 0.28, 16), COPPER, (0.28, 1.06, -1.52), parent=G3, ink=0.005)
obj('poth', g_cyl(0.03, 0.03, 0.54, 8), IRON, (0.28, 1.12, -1.52), (0, 0, P2), G3, ink=0.002, shadow=False)
obj('kettle', g_sphere(0.16, 12, 10), CORAL, (0.64, 1.06, -1.72), parent=G3, ink=0.004, smooth=True)
# Cutting board + bright veggies
obj('cbd', g_box(0.56, 0.04, 0.34), WD, (-1.28, 0.96, -1.85), parent=G3, ink=0.003, shadow=False)
obj('tom', g_sphere(0.06, 8, 6), CORAL, (-1.40, 1.03, -1.82), parent=G3, ink=0.002, smooth=True, shadow=False)
obj('car', g_cone(0.04, 0.22, 8), mat_toon('#ff7a29', 0.55), (-1.16, 1.01, -1.82), (0, 0, 1.35), G3, ink=0.002, shadow=False)
# Hanging warm pendant lamp
obj('pwire', g_cyl(0.015, 0.015, 1.4, 5), IRON, (0, 3.25, -1.35), parent=G3, ink=0, shadow=False)
obj('pshd', g_cone(0.32, 0.22, 12, True), GOLD, (0, 2.55, -1.35), parent=G3, ink=0.004, shadow=False)
lamp(G3, 0.0, 2.35, -0.8, energy=260, col=(1.0, 0.88, 0.66), r=1.2)
K_STEAM = [obj(f'kst_{i}', g_plane(0.62, 0.62), STEAM_M, (0.28, 1.25, -1.48), parent=G3, ink=0, share='stm_s', shadow=False) for i in range(8)]

# ========================= 4. ROAD & CAR MACRO (SET_X = 90) =========================
G4 = grp('set_road', (90, 0, 0)); SETS['road'] = G4
add_sky(G4, -14.0)
ROAD_FLOOR = obj('rd_fl', g_plane(8.5, 42.0), ROAD_M, (0, 0, -6.0), (-P2, 0, 0), G4, ink=0)
# Scrolling tree-lined hedges & lampposts for real driving motion!
ROAD_SCROLL = []
for i in range(10):
    z = 4.0 - i * 3.8
    for side in (-1, 1):
        tr = grp('rtr', (side * 3.85, 0, z), parent=G4)
        obj('trk', g_cyl(0.10, 0.13, 1.6, 8), WD, (0, 0.8, 0), parent=tr, ink=0.005)
        obj('crn', g_sphere(0.95, 14, 10), LEAF_A if (i + side) % 2 == 0 else LEAF_B, (0, 2.2, 0), parent=tr, ink=0.006, smooth=True, shadow=False)
        ROAD_SCROLL.append((tr, side * 3.85, z))
# Hero retro sky-blue/cream OPEN-TOP CONVERTIBLE so Dad & passenger flower crate show clearly!
CAR_R, CAR_WHEELS = make_car(G4, body='#45a6d4', roof='#f8f1e2', loc=(0, 0, 0), ry=0.0)
for child in list(CAR_R.children_recursive):
    if any(child.name.startswith(pref) for pref in ('cabin', 'roof', 'pillar')):
        child.hide_render = True
# Low clear windshield trim rail so Dad & flowers sit fully visible!
obj('wtrim', g_box(1.74, 0.06, 0.08), IRON, (0, 0.94, 0.72), parent=CAR_R, ink=0.004, shadow=False)
# Wooden crate overflowing with bright garden flowers right inside passenger side!
obj('fcrt', g_box(0.58, 0.34, 0.50), WD, (0.42, 0.96, -0.02), parent=CAR_R, ink=0.004, shadow=False)
for i in range(6):
    flower(CAR_R, (0.26 + (i % 3) * 0.16, 1.12, -0.14 + (i // 3) * 0.22), 0.28, i)

# Dedicated unobstructed close-up macro dashboard stage at z=10.0 (f480–522)!
DM = grp('dash_macro', (0, 0, 10.0), parent=G4)
obj('dm_bg', g_box(3.4, 2.2, 0.15), mat_toon('#36526c', 0.65), (0, 1.25, -0.65), parent=DM, ink=0, shadow=False)
obj('dm_top', g_box(1.45, 0.56, 0.42), IRON, (0, 0.94, -0.25), parent=DM, ink=0.006, shadow=False)
obj('dm_trim', g_box(1.36, 0.08, 0.44), GOLD, (0, 1.06, -0.22), parent=DM, ink=0.003, shadow=False)
obj('dm_g1', g_cyl(0.14, 0.14, 0.06, 18), CREAM, (-0.32, 1.14, -0.10), (0, 0, 0), DM, ink=0.004, shadow=False)
obj('sw_r', g_torus(0.24, 0.032, 26, 8), IRON, (-0.32, 1.08, 0.10), (0.22, 0, 0), DM, ink=0.004, shadow=False)
obj('ign_b', g_cyl(0.055, 0.055, 0.06, 14), mat_toon('#c8cfd6', 0.3, 0.8), (0.14, 1.02, -0.02), (0, 0, 0), DM, ink=0.003, shadow=False)
KEY_O = obj('key', g_box(0.18, 0.06, 0.03), GOLD, (0.20, 1.02, 0.04), parent=DM, ink=0.003, shadow=False)
BLINK_M = mat_emit('#ffb82e', 3.4)
BLINK_O = obj('blnk', g_cone(0.065, 0.13, 6), BLINK_M, (0.02, 1.24, -0.05), (0, 0, -P2), DM, ink=0, shadow=False)
lamp(G4, 0.0, 2.2, 11.8, energy=190, col=(1.0, 0.92, 0.76), r=1.0)
lamp(G4, -1.2, 3.8, 2.2, energy=260, col=(1.0, 0.92, 0.74), r=1.5)

# ========================= 5. NEIGHBORHOOD SHOP (SET_X = 120) =========================
G5 = grp('set_shop', (120, 0, 0)); SETS['shop'] = G5
add_sky(G5, -13.0)
obj('spav', g_plane(16.0, 14.0), PAV, (0, 0, -2.0), (-P2, 0, 0), G5, ink=0)
# Corner market storefront w/ brick base + cream plaster + crisp FRESH MARKET sign!
obj('sh_w', g_box(6.8, 5.2, 1.6), BRK, (0, 2.6, -4.4), parent=G5, ink=0.010)
obj('sh_top', g_box(7.0, 0.28, 1.8), STONE, (0, 5.25, -4.3), parent=G5, ink=0.008, shadow=False)
obj('sh_win', g_box(2.2, 1.6, 0.10), GLASS, (-1.45, 1.55, -3.56), parent=G5, ink=0.004, shadow=False)
obj('sh_dr', g_box(1.1, 2.1, 0.12), WD, (1.65, 1.05, -3.56), parent=G5, ink=0.004, shadow=False)
# Striped amber/teal canvas awning + crisp 3D sign
for s in range(7):
    obj('sawn', g_box(0.86, 0.08, 1.35), TEAL if s % 2 == 0 else GOLD, (-2.55 + s * 0.85, 2.58, -3.05), (0.32, 0, 0), G5, ink=0.004, shadow=False)
obj('sh_sb', g_box(2.45, 0.80, 0.12), IRON, (0, 3.22, -3.48), parent=G5, ink=0.005, shadow=False)
obj('sh_sg', g_plane(2.34, 0.72), mat_tex('sign_market', unlit=True), (0, 3.22, -3.40), parent=G5, ink=0, shadow=False)
# Timber market stall filled with bright crates of veggies & flowers!
obj('st_b', g_box(2.9, 0.86, 0.92), WD, (0.45, 0.43, -2.05), parent=G5, ink=0.006)
obj('st_top', g_box(3.05, 0.08, 1.04), CREAM, (0.45, 0.88, -2.05), parent=G5, ink=0.004)
for ci, (cx, col) in enumerate(((-0.55, CORAL), (0.05, GOLD), (0.65, LEAF_A), (1.25, mat_toon('#ff7a29', 0.55)))):
    obj('crt', g_box(0.50, 0.16, 0.48), WD, (cx, 0.98, -2.05), parent=G5, ink=0.003, shadow=False)
    for pi in (-0.12, 0.02, 0.14):
        obj('prd', g_sphere(0.085, 8, 6), col, (cx + pi, 1.12, -2.05 + (pi * 0.4)), parent=G5, ink=0.002, smooth=True, shadow=False)
# Side flower buckets + parked sedan edge on left!
for fi in range(5):
    flower(G5, (-1.65 + fi * 0.18, 0.36, -2.05), 0.36, fi + 1)
obj('fbkt', g_cyl(0.24, 0.18, 0.36, 12), TEAL, (-1.30, 0.18, -2.05), parent=G5, ink=0.004)
# Parked blue sedan on left curb
CAR_S, _ = make_car(G5, body='#45a6d4', roof='#f8f1e2', loc=(-2.85, 0, -2.65), ry=0.45)
lamp(G5, 0.0, 3.4, 1.8, energy=260, col=(1.0, 0.90, 0.72), r=1.5)
S_MOTES = add_motes(G5, 12)

def animate_sets(f, setname):
    t = f / 30.0
    if setname == 'garden':
        for i, fl in enumerate(G_FLW):
            fl.rotation_euler = (0.04 * math.sin(t * 2.5 + i), 0, 0.05 * math.cos(t * 2.1 + i * 0.7))
        for i, mt in enumerate(G_MOTES):
            mt.location = (math.sin(t * 0.8 + i) * 2.0, 0.7 + ((t * 0.3 + i * 0.27) % 2.1), -1.0 + math.cos(t * 0.6 + i) * 1.2)
    elif setname == 'window':
        for i, mt in enumerate(W_MOTES):
            mt.location = (math.sin(t * 0.7 + i) * 1.6, 1.0 + ((t * 0.25 + i * 0.3) % 1.8), -0.4 + math.cos(t * 0.6 + i) * 0.8)
    elif setname == 'kitchen':
        for i, st in enumerate(K_STEAM):
            life = (t * 0.8 + i / len(K_STEAM)) % 1.0
            st.location = (0.28 + math.sin(life * 5.0 + i) * 0.12, 1.24 + life * 1.35, -1.48)
            sc = 0.40 + life * 1.25
            st.scale = (sc, sc, sc)
    elif setname == 'road':
        # Keep retro convertible open-top so Dad & flower crate remain visible!
        for _ch in CAR_R.children_recursive:
            if any(_ch.name.startswith(_pf) for _pf in ('cabin', 'roof', 'pillar')):
                _ch.hide_render = True
        # Turn ignition key macro f480–522 + blinking amber turn signal arrow!
        ang = min(1.0, max(0.0, (f - 492) / 14.0)) * 0.9
        KEY_O.rotation_euler = (0, 0, -ang)
        blink_on = (f % 18) < 9
        try: BLINK_M.node_tree.nodes['Emission'].inputs[1].default_value = 3.8 if blink_on else 0.15
        except Exception: pass
        # Scroll trees smoothly backward + spin car wheels!
        dist = max(0, f - 523) * 0.28
        for tr, tx, tz in ROAD_SCROLL:
            z = ((tz + dist + 18.0) % 38.0) - 18.0
            tr.location = (tx, 0, z)
        for wh in CAR_WHEELS:
            wh.rotation_euler = (dist * 2.8, 0, 0)
    elif setname == 'shop':
        for i, mt in enumerate(S_MOTES):
            mt.location = (math.sin(t * 0.8 + i) * 2.2, 0.8 + ((t * 0.3 + i * 0.27) % 2.1), -1.0 + math.cos(t * 0.6 + i) * 1.2)

# Blender stage, part 5 (Oddball v2.4.0): dual-layer body + transparent face overlay cards,
# feet-anchor pivot, contact-shadow ellipse, glossy-ray-excluded real cards + paired mirrored
# body+face cards below wet road for crisp puddle face reflections (D7 / D11).
import os
CARDS = []

def _ensure_contact_tex():
    p = os.path.join(DATA, 'tex', 'contact_shadow.png')
    if os.path.exists(p):
        return p
    w = h = 128
    im = bpy.data.images.new('contact_shadow_gen', width=w, height=h, alpha=True)
    px = [0.0] * (w * h * 4)
    for y in range(h):
        ny = (y / (h - 1) - 0.5) * 2.0
        for x in range(w):
            nx = (x / (w - 1) - 0.5) * 2.0
            d = (nx * nx + ny * ny) ** 0.5
            a = max(0.0, 1.0 - d) ** 1.8 * 0.62
            i = (y * w + x) * 4
            px[i], px[i + 1], px[i + 2], px[i + 3] = 0.08, 0.05, 0.18, a
    im.pixels.foreach_set(px)
    im.filepath_raw = p; im.file_format = 'PNG'; im.save()
    return p

_CONTACT_MAT = None
def get_contact_mat():
    global _CONTACT_MAT
    if _CONTACT_MAT is not None:
        return _CONTACT_MAT
    p = _ensure_contact_tex()
    m = bpy.data.materials.new('contact_shadow'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p, check_existing=True)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = hexc('#1a1230'); em.inputs[1].default_value = 0.18
    mx = nt.nodes.new('ShaderNodeMixShader')
    mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 0.55
    nt.links.new(t.outputs['Alpha'], mm.inputs[0])
    nt.links.new(mm.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs[0])
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    _CONTACT_MAT = m
    return m

def card_mat(name, glossy_only=False, emit_s=1.28):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'IMG'; t.interpolation = 'Linear'
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = emit_s
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    lp = nt.nodes.new('ShaderNodeLightPath')
    nt.links.new(t.outputs['Color'], e.inputs[0])
    if glossy_only:
        mul_g = nt.nodes.new('ShaderNodeMath'); mul_g.operation = 'MULTIPLY'
        nt.links.new(t.outputs['Alpha'], mul_g.inputs[0])
        nt.links.new(lp.outputs['Is Glossy Ray'], mul_g.inputs[1])
        nt.links.new(mul_g.outputs[0], mx.inputs[0])
    else:
        inv_g = nt.nodes.new('ShaderNodeMath'); inv_g.operation = 'SUBTRACT'; inv_g.inputs[0].default_value = 1.0
        nt.links.new(lp.outputs['Is Glossy Ray'], inv_g.inputs[1])
        mul_a = nt.nodes.new('ShaderNodeMath'); mul_a.operation = 'MULTIPLY'
        nt.links.new(t.outputs['Alpha'], mul_a.inputs[0])
        nt.links.new(inv_g.outputs[0], mul_a.inputs[1])
        nt.links.new(mul_a.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(e.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs[0])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    return m

def get_card(i):
    while len(CARDS) <= i:
        k = len(CARDS)
        piv = grp(f'card_piv{k}', parent=ROOT)
        b_real = obj(f'body{k}', g_plane(1.0, 1.0), card_mat(f'cb{k}_r', False, 1.28), parent=piv, ink=0, shadow=False)
        f_real = obj(f'face{k}', g_plane(1.0, 1.0), card_mat(f'cf{k}_r', False, 1.30), parent=piv, ink=0, shadow=False)
        b_mir  = obj(f'bmir{k}', g_plane(1.0, 1.0), card_mat(f'cb{k}_m', True, 0.88), parent=piv, ink=0, shadow=False)
        f_mir  = obj(f'fmir{k}', g_plane(1.0, 1.0), card_mat(f'cf{k}_m', True, 0.90), parent=piv, ink=0, shadow=False)
        sh_o   = obj(f'sh{k}',   g_plane(0.54, 0.28), get_contact_mat(), (0, 0.016, 0), (-P2, 0, 0), piv, ink=0, shadow=False)
        for ch in (b_real, f_real, b_mir, f_mir, sh_o):
            try: ch.visible_shadow = False
            except Exception: pass
        CARDS.append({'piv': piv, 'b_real': b_real, 'f_real': f_real, 'b_mir': b_mir, 'f_mir': f_mir, 'sh': sh_o})
    return CARDS[i]

camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); S.collection.objects.link(cam); S.camera = cam
camd.sensor_fit = 'VERTICAL'; camd.clip_start = 0.05; camd.clip_end = 400; camd.dof.use_dof = True
def B(p): return Vector((p[0], -p[2], p[1]))

# Blender stage, part 6 (Oddball v2.4.0): dual-layer body+face card placement,
# 0.012 m z-fight-safe face overlay offset, contact-shadow grounding, mirrored wet reflections,
# clamped ±12° tilt-to-camera, and gentle DoF (D7 / D11).
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def show(o, v):
    o.hide_render = not v
    for c in o.children_recursive: c.hide_render = not v
for o_ in FXG.children_recursive: o_.hide_render = True
NOCEIL = [o for o in S.objects if o.name.startswith('NOCEIL')]
CS = 1.05
FACE_Z_OFFSET = 0.012  # 12 mm along camera-facing card normal (zero z-fighting!)
IMG_CACHE = {}

def _load_img(fname, used):
    path = os.path.join(DATA, 'cards', fname)
    if path not in IMG_CACHE:
        IMG_CACHE[path] = bpy.data.images.load(path, check_existing=True)
    used.add(path)
    return IMG_CACHE[path]

def apply(f, st):
    setname = st.get('set') or st['sid']
    for k_, g_ in SETS.items(): show(g_, k_ == setname)
    for o_ in NOCEIL: o_.hide_render = True
    c_, s_, e_, col_ = SET_LOOK[setname]
    bg.inputs[0].default_value = hexc(c_); bg.inputs[1].default_value = s_
    sun.data.energy = e_; sun.data.color = col_
    sx = SET_X[setname]; fill.location = (sx, -9, 4)
    fill.data.energy = 115
    fill.data.color = (0.94, 0.92, 0.88); FXG.location = (sx, 0, 0)
    animate_sets(f, setname)

    C = st['cam']
    cpos = [C['pos'][0] + sx, C['pos'][1], C['pos'][2]]
    clook = [C['look'][0] + sx, C['look'][1], C['look'][2]]
    cam.location = B(cpos); d = B(clook) - B(cpos)
    q = d.to_track_quat('-Z', 'Y'); q = q @ Quaternion((0, 0, 1), math.radians(C.get('roll', 0)))
    cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q
    camd.angle_y = math.radians(C['fov'])
    D = st.get('dof', {'focus': 6, 'cinf': 0})
    camd.dof.focus_distance = D['focus']
    camd.dof.aperture_fstop = 5.0 if D.get('cinf', 0) > 3 else 7.1

    used = set()
    for i, a in enumerate(st['actors']):
        slot = get_card(i)
        piv = slot['piv']
        show(piv, True)
        sc = a['s'] * CS
        ax, ay, az = a['x'] + sx, a['y'], a['z']
        piv.location = (ax, ay, az)

        dx_c = cpos[0] - ax
        dy_c = cpos[1] - (ay + 1.1)
        dz_c = cpos[2] - az
        dist_xz = max(0.5, math.hypot(dx_c, dz_c))
        yaw = math.atan2(dx_c, dz_c)
        tilt = clamp(math.atan2(dy_c, dist_xz), math.radians(-12.0), math.radians(12.0))
        piv.rotation_euler = (-tilt * 0.25, yaw, 0)

        # Body card placement (anchored at feet 0,0)
        bw = a['bodyW'] * sc
        bh = a['bodyH'] * sc
        bx = (0.5 - a['bodyAnchorX']) * bw
        by = (a['bodyAnchorY'] - 0.5) * bh
        slot['b_real'].location = (bx, by, 0.0)
        slot['b_real'].scale = (bw, bh, 1.0)
        slot['b_mir'].location = (bx, -by - 2.0 * ay, 0.0)
        slot['b_mir'].scale = (bw, -bh, 1.0)
        bi = _load_img(a['bodyFile'], used)
        slot['b_real'].active_material.node_tree.nodes['IMG'].image = bi
        slot['b_mir'].active_material.node_tree.nodes['IMG'].image = bi

        # Face overlay card placement (12 mm in front of body card -> zero z-fighting!)
        if a.get('faceFile'):
            slot['f_real'].hide_render = False
            slot['f_mir'].hide_render = False
            fw = a['faceW'] * sc
            fh = a['faceH'] * sc
            fx = (0.5 - a['faceAnchorX']) * fw
            fy = (a['faceAnchorY'] - 0.5) * fh
            slot['f_real'].location = (fx, fy, FACE_Z_OFFSET)
            slot['f_real'].scale = (fw, fh, 1.0)
            slot['f_mir'].location = (fx, -fy - 2.0 * ay, FACE_Z_OFFSET)
            slot['f_mir'].scale = (fw, -fh, 1.0)
            fi = _load_img(a['faceFile'], used)
            slot['f_real'].active_material.node_tree.nodes['IMG'].image = fi
            slot['f_mir'].active_material.node_tree.nodes['IMG'].image = fi
        else:
            slot['f_real'].hide_render = True
            slot['f_mir'].hide_render = True

        # Grounded contact-shadow ellipse
        sh_sc = clamp(1.0 - ay * 0.65, 0.45, 1.0)
        slot['sh'].location = (0.0, 0.016 - ay, 0.0)
        slot['sh'].scale = (sc * sh_sc, sc * sh_sc, 1.0)

    for j in range(len(st['actors']), len(CARDS)):
        show(CARDS[j]['piv'], False)
    return used

if DEMO:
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
    if 'blend' in fr:
        ta, tb = os.path.join(OUT, '_a.jpg'), os.path.join(OUT, '_b.jpg')
        render_to(ta); used |= apply(f, fr['blend']); render_to(tb); mix(ta, tb, fr['blend']['w'], outp)
    else:
        render_to(outp)
    for pth in list(IMG_CACHE):
        if pth not in used: bpy.data.images.remove(IMG_CACHE.pop(pth))
    n += 1
    if n % 25 == 0: print(f'frame {f}  avg {(time.time() - t0) / n:.2f} s/frame', flush=True)
print(f'done {n} frames, {(time.time() - t0) / max(n, 1):.2f} s/frame')
