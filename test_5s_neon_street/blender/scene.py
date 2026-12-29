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

# Blender 5.3.1 EEVEE — 5s Rain-Soaked Neon Street Test (Oddball Rules v2.2.0: G6–G17!)
# Showcases ALL 10 PDF techniques inside one compact inked 3D world with 3 Ricks-locked 2D cards:
#   G6  Procedural modular shops (frames, shutters, balconies, awnings, power wires, vending machine)
#   G7  Procedural PBR textures (wet cracked asphalt + roughness, brick + bump, shutters, stained plaster, sidewalk)
#   G8  Emissive neon signs ("NOODLES", "O EN", "LAUNDRY 24H", "ARCADE", "HOT TEA") + 45% dark windows
#   G9  Baked zero-shadow pink/cyan/amber light pools + violet AO (Intel Iris Xe safe!)
#   G10 Saturated twilight indigo Mist fading distant skyline (never grey!)
#   G11 Raytraced clearcoat wet puddle reflections (rough=0.035 puddles mirror neon signs!)
#   G12 72 shared-mesh shimmering rain streaks + rising manhole steam wisps
#   G13 Selective HDR bloom (Threshold=1.55, Strength=0.55 — neon blooms, sign words & faces stay crisp!)
#   G14 Motion blur OFF (comedy clarity)
#   G15 AgX Medium-High Contrast + non-crushed indigo shadows (p5 >= 0.06)
#   G16 Pure white unlit character faces + violet 3D world shadows
#   G17 Zero outlines on transparent FX decals/steam/rain

SETS = {}
SET_X = {'neon_street': 0}
SET_LOOK = {'neon_street': ('#1e2752', 0.58, 0.85, (0.72, 0.80, 1.0))}

# Adjust Mist for dramatic exterior street depth!
try:
    W.mist_settings.use_mist = True
    W.mist_settings.start = 7.5
    W.mist_settings.depth = 20.0
    W.mist_settings.falloff = 'QUADRATIC'
except Exception:
    pass

NS = grp('set_neon_street', (0, 0, 0))
SETS['neon_street'] = NS

# Ground & sidewalks (G7 & G11: raytraced clearcoat puddles mirroring neon signs!)
ASP = mat_pbr('asphalt', 'asphalt_rough', rep=(1, 4), coat=0.68, coat_rough=0.06, spec=0.68)
SW = mat_pbr('sidewalk', 'sidewalk_rough', rep=(2, 8), coat=0.45, coat_rough=0.14, spec=0.52)
obj('road', g_plane(7.2, 34.0), ASP, (0, 0, -10.5), (-P2, 0, 0), NS, ink=0)
obj('sw_l', g_box(4.0, 0.16, 34.0), SW, (-4.9, 0.08, -10.5), parent=NS, ink=0.008)
obj('sw_r', g_box(4.0, 0.16, 34.0), SW, ( 4.9, 0.08, -10.5), parent=NS, ink=0.008)

# Painted yellow/black curb stripes along both sidewalks!
for side in (-1, 1):
    for i in range(18):
        z = 2.0 - i * 1.4
        obj('crb', g_box(0.24, 0.18, 0.68), mat_toon('#e6b63c' if i % 2 == 0 else '#262834', 0.55), (side * 3.05, 0.09, z), parent=NS, ink=0.004, shadow=False)

# Shared materials (G7 & G8)
BRK = mat_pbr('brick', bump_name='brick_bump', rep=(2, 3), bump_str=0.22, rough_val=0.78, spec=0.24)
PLS = mat_pbr('plaster_night', rep=(2, 3), rough_val=0.80, spec=0.20)
SHU = mat_pbr('shutter', rep=(1, 1), rough_val=0.45, spec=0.55)
IRON = mat_toon('#1c1f2e', 0.48, 0.5)
WIN_WARM = mat_emit('#ffcf78', 2.4)
WIN_CYAN = mat_emit('#7ee8ff', 2.1)
WIN_PINK = mat_emit('#ff85c8', 2.0)
WIN_DARK = mat_toon('#1f263e', 0.30, 0.65)

POOL_P = mat_decal('pool_pink', opacity=0.28, emit_s=1.05)
POOL_C = mat_decal('pool_cyan', opacity=0.28, emit_s=1.05)
POOL_A = mat_decal('pool_amber', opacity=0.24, emit_s=0.95)
AO_M = mat_decal('corner_ao', opacity=0.72)
STEAM_M = mat_decal('steam_puff', opacity=0.38, emit_s=0.42)

# G6: Modular shop buildings lining BOTH sides of the street (varied width/height/color/awning/signs!)
BUILDING_SPECS = [
    # (side, z, w, h, d, mat, sign, awning_col, pool_mat)
    (-1, -1.8, 3.6, 6.4, 3.4, BRK, 'sign_noodles', '#d93d64', POOL_P),
    (-1, -5.8, 4.0, 7.6, 3.4, PLS, 'sign_laundry', '#288f8a', POOL_C),
    (-1, -10.2, 3.8, 8.8, 3.4, BRK, 'sign_arcade', '#6c3aa8', POOL_A),
    (-1, -14.8, 4.2, 7.2, 3.4, PLS, 'sign_tea', '#c46a35', POOL_A),
    ( 1, -2.2, 3.6, 7.0, 3.4, PLS, 'sign_open', '#2c5a8f', POOL_C),
    ( 1, -6.2, 4.0, 8.4, 3.4, BRK, 'sign_arcade', '#a83666', POOL_P),
    ( 1, -10.6, 3.8, 6.8, 3.4, PLS, 'sign_noodles', '#b55c2e', POOL_A),
    ( 1, -15.2, 4.2, 9.2, 3.4, BRK, 'sign_laundry', '#2a7568', POOL_C),
]

SIGN_OBJS = {}
for idx, (side, z, w, h, d, bmat, sname, awcol, pmat) in enumerate(BUILDING_SPECS):
    bx = side * 5.2
    g = grp(f'bld_{idx}', (bx, 0.16, z), parent=NS)
    # Main tower
    obj('wall', g_box(d, h, w), bmat, (0, h / 2, 0), parent=g, ink=0.012)
    # Roof parapet trim
    obj('par', g_box(d + 0.18, 0.24, w + 0.18), mat_toon('#2f3244', 0.65), (0, h + 0.12, 0), parent=g, ink=0.006, shadow=False)
    # Storefront rolling metal shutter & warm lit entrance glow
    fx = -side * (d / 2 + 0.02)
    obj('shu', g_box(0.08, 2.0, w * 0.42), SHU, (fx, 1.0, -w * 0.22), parent=g, ink=0.005, shadow=False)
    obj('shopwin', g_box(0.08, 1.9, w * 0.44), WIN_WARM if idx % 2 == 0 else WIN_CYAN, (fx, 1.05, w * 0.22), parent=g, ink=0.005, shadow=False)
    # Striped storefront awning angled toward street
    for s in range(5):
        az = -w * 0.36 + s * (w * 0.18)
        obj('awn', g_box(0.95, 0.08, w * 0.175), mat_toon(awcol if s % 2 == 0 else '#efe8dc', 0.62), (fx - side * 0.42, 2.35, az), (0, 0, side * 0.34), g, ink=0.004, shadow=False)
    # Upper-floor windows (45% left dark per Rule G8!) + wrought-iron balconies
    for row_i, wy in enumerate((3.7, 5.2, 6.7)):
        if wy > h - 0.9:
            continue
        for col_i, wz in enumerate((-w * 0.28, 0.0, w * 0.28)):
            mode = (idx * 7 + row_i * 5 + col_i * 3) % 7
            wm = WIN_DARK if mode in (1, 4, 6) else (WIN_WARM if mode in (0, 2) else (WIN_CYAN if mode == 3 else WIN_PINK))
            obj('win', g_box(0.08, 0.85, 0.56), wm, (fx, wy, wz), parent=g, ink=0.003, shadow=False)
        if row_i == 0:
            obj('bal', g_box(0.45, 0.07, w * 0.78), IRON, (fx - side * 0.22, wy - 0.48, 0), parent=g, ink=0.003, shadow=False)
            obj('brl', g_box(0.05, 0.05, w * 0.78), IRON, (fx - side * 0.42, wy - 0.08, 0), parent=g, ink=0.002, shadow=False)
    # Projecting glowing neon signboard (G4 & G8!)
    sg_rot = (0, P2 if side == -1 else -P2, 0)
    so = obj(f'sg_{idx}', g_plane(1.65, 0.62), mat_tex(sname, unlit=True, rough=0.35), (fx - side * 0.95, 3.05, 0.6), sg_rot, g, ink=0.006, shadow=False)
    # Boost neon emission cleanly above HDR bloom threshold!
    try:
        bs = so.active_material.node_tree.nodes['Principled BSDF']
        bs.inputs['Emission Strength'].default_value = 1.95
    except Exception:
        pass
    if idx == 4:
        SIGN_OBJS['open'] = so
    # Baked zero-shadow neon bounce pools on wall & wet street (G9!)
    obj(f'wp_{idx}', g_plane(3.2, 2.8), pmat, (fx - side * 0.06, 2.2, 0.2), (0, P2 if side == -1 else -P2, 0), g, ink=0, shadow=False)
    obj(f'rp_{idx}', g_plane(3.2, 2.4), pmat, (side * 1.95, 0.012, z + 0.4), (-P2, 0, 0), NS, ink=0, shadow=False)

# Front-facing hero glowing "NOODLES" & "O EN" signs framing characters whole inside frame!
HERO_S_L = obj('hero_sg_l', g_plane(1.42, 0.54), mat_tex('sign_noodles', unlit=True), (-0.98, 2.82, -4.15), (0, 0.12, 0), NS, ink=0.006, shadow=False)
HERO_S_R = obj('hero_sg_r', g_plane(1.30, 0.54), mat_tex('sign_open', unlit=True), ( 0.98, 2.86, -4.25), (0, -0.12, 0), NS, ink=0.006, shadow=False)
for ho in (HERO_S_L, HERO_S_R):
    try:
        ho.active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.05
    except Exception:
        pass

# Distant city skyline towers receding into indigo Mist (G10!)
SKY_M = mat_toon('#283362', 0.85)
for i, (tx, th, tw) in enumerate(((-4.2, 16, 3.4), (-0.8, 22, 3.8), (2.4, 18, 3.2), (5.5, 14, 3.6))):
    obj(f'sky_{i}', g_box(tw, th, 2.8), SKY_M, (tx, th / 2, -21.5), parent=NS, ink=0, shadow=False)

# Solitary glowing vending machine on left sidewalk (Section 90!)
vm = grp('vend', (-2.42, 0.16, -2.55), (0, 0.25, 0), NS)
obj('vbody', g_rbox(0.88, 1.85, 0.56, 0.04, 2), mat_toon('#34527a', 0.38, 0.5), (0, 0.92, 0), parent=vm, ink=0.008)
obj('vscr', g_box(0.68, 1.05, 0.05), mat_emit('#d6fff8', 2.6), (0, 1.20, 0.28), parent=vm, ink=0, shadow=False)
obj('vpool', g_plane(2.4, 2.2), POOL_C, (0.2, 0.02, 0.9), (-P2, 0, 0), vm, ink=0, shadow=False)

# Streetlamps + tangled overhead power wires across the street!
for side in (-1, 1):
    for lz in (0.6, -4.4, -9.4, -14.4):
        lp = grp('lp', (side * 2.95, 0.16, lz), parent=NS)
        obj('post', g_cyl(0.05, 0.07, 4.2, 8), IRON, (0, 2.1, 0), parent=lp, ink=0.005)
        obj('arm', g_cyl(0.032, 0.032, 1.05, 6), IRON, (-side * 0.48, 4.15, 0), (0, 0, P2), lp, ink=0.003, shadow=False)
        obj('bulb', g_sphere(0.16, 12, 10), mat_emit('#ffd980', 4.8), (-side * 0.95, 4.05, 0), parent=lp, ink=0.004, shadow=False)
for wz in (-2.0, -4.8, -8.2, -11.5):
    obj('wire', g_tube([(-3.6, 4.35, wz), (-1.2, 3.85, wz + 0.15), (1.2, 3.92, wz - 0.12), (3.6, 4.42, wz)], 0.016, 6), IRON, parent=NS, ink=0, shadow=False)

# Hero subtle glowing neon pools near characters (G9 & G11 — soft enough to keep reflections dominant!)
obj('hp1', g_plane(2.4, 2.1), POOL_P, (-1.05, 0.014, -1.2), (-P2, 0, 0), NS, ink=0, shadow=False)
obj('hp2', g_plane(2.3, 2.0), POOL_C, ( 1.05, 0.014, -1.6), (-P2, 0, 0), NS, ink=0, shadow=False)
obj('hp3', g_plane(1.9, 1.7), POOL_A, ( 0.02, 0.015, -0.8), (-P2, 0, 0), NS, ink=0, shadow=False)

# Only 2 shadow-free practical point lamps (Intel Iris Xe safe!)
lamp(NS, -0.8, 3.2, -0.5, energy=185, col=(1.0, 0.62, 0.86), r=0.8)
lamp(NS,  1.2, 3.0, -1.2, energy=185, col=(0.55, 0.94, 1.0), r=0.8)

# G12: 64 fine translucent shimmering rain streaks (subtle, never slashing faces!) + 8 rising manhole steam wisps!
def mat_rain():
    m = bpy.data.materials.new('rain_fine'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = hexc('#cfe4ff'); em.inputs[1].default_value = 1.05
    mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 0.36
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m
RAIN_MAT = mat_rain()
def _rain_x(i):
    rx = (((i * 0.89) % 6.8) - 3.4)
    # Part a soft framing window around center foreground faces
    return rx + (0.55 if 0 <= rx < 0.55 else -0.55 if -0.55 < rx < 0 else 0.0)
RAIN = [obj(f'rn_{i}', g_cyl(0.0022, 0.0022, 0.34, 4), RAIN_MAT, (_rain_x(i), (i * 0.61) % 4.5, 2.8 - ((i * 1.37) % 10.5)), (0, 0, 0.14), NS, ink=0, share='rain_s', shadow=False) for i in range(64)]
STEAM = [obj(f'st_{i}', g_plane(0.68, 0.68), STEAM_M, (-0.55, 0.2, -2.95), parent=NS, ink=0, share='stm_s', shadow=False) for i in range(8)]

def animate_sets(f, setname):
    t = f / 30.0
    # Flickering half-dead "O EN" neon sign (Section 90!)
    flick = 0.28 if (f % 37 in (0, 1, 2, 19) or (60 <= f <= 66 and f % 2 == 0)) else 2.05
    try:
        HERO_S_R.active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = flick
    except Exception:
        pass
    # Fine rain streaks falling continuously
    for i, rn in enumerate(RAIN):
        ry = 4.8 - ((t * 8.4 + i * 0.43) % 4.8)
        rx = _rain_x(i) - ry * 0.08
        rz = 2.8 - ((i * 1.37) % 10.5)
        if i % 3 != 0 and rz > -0.6:
            rz -= 4.2
        rn.location = (rx, ry, rz)
    # Rising manhole steam wisps
    for i, st in enumerate(STEAM):
        life = (t * 0.65 + i / len(STEAM)) % 1.0
        st.location = (-0.55 + math.sin(life * 5.0 + i) * 0.22, 0.18 + life * 1.85, -2.95 + math.cos(life * 4.0 + i) * 0.12)
        sc = 0.45 + life * 1.45
        st.scale = (sc, sc, sc)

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
    fill.data.energy = 115 if setname == 'louvre' else 65
    fill.data.color = (0.64, 0.56, 0.96); FXG.location = (sx, 0, 0)
    animate_sets(f, setname)

    C = st['cam']; cam.location = B(C['pos']); d = B(C['look']) - B(C['pos'])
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
        ax, ay, az = a['x'], a['y'], a['z']
        piv.location = (ax, ay, az)

        dx_c = C['pos'][0] - ax
        dy_c = C['pos'][1] - (ay + 1.1)
        dz_c = C['pos'][2] - az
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
