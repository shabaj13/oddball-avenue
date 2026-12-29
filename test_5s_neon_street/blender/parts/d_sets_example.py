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
