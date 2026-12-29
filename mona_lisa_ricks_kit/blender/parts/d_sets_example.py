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
