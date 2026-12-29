# Blender stage, part 5 (Oddball v2.3.0): feet-anchor pivot cards, contact-shadow ellipse,
# glossy-ray-excluded real cards + paired mirrored duplicate cards for crisp wet puddle reflections (D7).
import os
UNIT_PLANE_BM = None
CARDS = []

def _ensure_contact_tex():
    p = os.path.join(DATA, 'tex', 'contact_shadow.png')
    if os.path.exists(p):
        return p
    # Fallback procedural soft radial ellipse via Blender image API if missing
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
    im.filepath_raw = p
    im.file_format = 'PNG'
    im.save()
    return p

_CONTACT_MAT = None
def get_contact_mat():
    global _CONTACT_MAT
    if _CONTACT_MAT is not None:
        return _CONTACT_MAT
    p = _ensure_contact_tex()
    m = bpy.data.materials.new('contact_shadow')
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p, check_existing=True)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    df = nt.nodes.new('ShaderNodeEmission'); df.inputs[0].default_value = hexc('#1a1230'); df.inputs[1].default_value = 0.18
    mx = nt.nodes.new('ShaderNodeMixShader')
    mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 0.55
    nt.links.new(t.outputs['Alpha'], mm.inputs[0])
    nt.links.new(mm.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(df.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs[0])
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        pass
    _CONTACT_MAT = m
    return m

def card_mat(i, glossy_only=False):
    m = bpy.data.materials.new(f'card{i}_{"mir" if glossy_only else "real"}')
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'IMG'; t.interpolation = 'Linear'
    # Calibrated for AgX so #f8f6f2 character faces stay >= 235/255 without clipping (D3)
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = 0.88 if glossy_only else 1.28
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    lp = nt.nodes.new('ShaderNodeLightPath')
    # D7: Real cards skip glossy reflection rays; mirrored duplicate cards ONLY appear in glossy rays!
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
    try:
        m.surface_render_method = 'DITHERED'
    except Exception:
        pass
    return m

def get_card(i):
    while len(CARDS) <= i:
        k = len(CARDS)
        piv = grp(f'card_piv{k}', parent=ROOT)
        # Unit 1x1 plane centered at origin; scaled & offset by trimmed {cardW, cardH, anchorX, anchorY}
        real_o = obj(f'card{k}', g_plane(1.0, 1.0), card_mat(k, glossy_only=False), parent=piv, ink=0, shadow=False)
        mir_o = obj(f'card_mir{k}', g_plane(1.0, 1.0), card_mat(k, glossy_only=True), parent=piv, ink=0, shadow=False)
        # D7: Soft radial contact-shadow ellipse grounded under feet (radius ~ 0.9 * BW)
        sh_o = obj(f'card_sh{k}', g_plane(0.54, 0.28), get_contact_mat(), (0, 0.016, 0), (-P2, 0, 0), piv, ink=0, shadow=False)
        for ch in (real_o, mir_o, sh_o):
            try:
                ch.visible_shadow = False
            except Exception:
                pass
        CARDS.append({'piv': piv, 'real': real_o, 'mir': mir_o, 'sh': sh_o})
    return CARDS[i]

# ---------------- camera ----------------
camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); S.collection.objects.link(cam); S.camera = cam
camd.sensor_fit = 'VERTICAL'; camd.clip_start = 0.05; camd.clip_end = 400; camd.dof.use_dof = True
def B(p): return Vector((p[0], -p[2], p[1]))
