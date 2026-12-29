# Blender 5.3.1 EEVEE — Realistic Daylight Corner Bakery / Coffee / Bookshop Plaza!
# Option A (RICKS_SAFE_SKILL_WRAPPER.md): seeded PRNG, bright Ricks G1 daylight (0.58-0.70),
# 4-5 distinct saturated hues (G2), real-world meter scale, PBR bump/roughness maps,
# modular architecture, sidewalk clutter, potted leafy trees, café table & chairs,
# festoon lights, crisp in-world 3D signs (G4, zero logos), sunlit puddle reflections,
# and rising steam + drifting sunlit motes (E7)!

SETS = {}
SET_X = {'bakery_plaza': 0}
SET_LOOK = {'bakery_plaza': ('#86c4f4', 0.85, 1.65, (1.0, 0.95, 0.85))}

RNG = random.Random(24107) # Seeded PRNG (I3) — zero unseeded randomness!

# Rich sunlit AgX exposure calibrated to keep terracotta brick textured & bright (G1 0.58-0.70)
try:
    S.view_settings.view_transform = 'AgX'
    S.view_settings.look = 'AgX - Medium High Contrast'
    S.view_settings.exposure = -0.05
except Exception:
    pass
try:
    W.mist_settings.use_mist = True
    W.mist_settings.start = 12.0
    W.mist_settings.depth = 34.0
    W.mist_settings.falloff = 'QUADRATIC'
except Exception:
    pass

# Calibrate bloom softly for bright sunlit practicals only (cards stay crisp!)
try:
    for node in S.compositing_node_group.nodes:
        if node.type == 'GLARE':
            if 'Threshold' in node.inputs: node.inputs['Threshold'].default_value = 1.9
            if 'Strength' in node.inputs: node.inputs['Strength'].default_value = 0.22
except Exception:
    pass

BP = grp('set_bakery_plaza', (0, 0, 0))
SETS['bakery_plaza'] = BP

# Shared PBR daylight materials (use Box projection on walls so brick/stucco grain pops cleanly!)
BRK = mat_pbr('brick_day', bump_name='brick_bump', rep=(0.45, 0.45), bump_str=0.42, rough_val=0.76, spec=0.22)
STU = mat_pbr('stucco_cream', bump_name='stucco_bump', rep=(0.40, 0.40), bump_str=0.28, rough_val=0.78, spec=0.18)
for _m in (BRK, STU):
    try:
        _nt = _m.node_tree
        _tc = [n for n in _nt.nodes if n.type == 'TEX_COORD'][0]
        _mp = [n for n in _nt.nodes if n.type == 'MAPPING'][0]
        _nt.links.new(_tc.outputs['Object'], _mp.inputs[0])
        for _n in _nt.nodes:
            if _n.type == 'TEX_IMAGE':
                _n.projection = 'BOX'
                _n.projection_blend = 0.15
    except Exception:
        pass
PAV = mat_pbr('paving_stone', 'paving_rough', 'paving_bump', rep=(4, 5), bump_str=0.24, coat=0.12, coat_rough=0.35, spec=0.32)
ASP = mat_pbr('asphalt_day', 'asphalt_rough', rep=(1, 2), coat=0.58, coat_rough=0.06, spec=0.58)
WD  = mat_pbr('wood_plank', bump_name='wood_bump', rep=(0.6, 0.6), bump_str=0.30, rough_val=0.52, spec=0.35)
try:
    _nt = WD.node_tree
    _tc = [n for n in _nt.nodes if n.type == 'TEX_COORD'][0]
    _mp = [n for n in _nt.nodes if n.type == 'MAPPING'][0]
    _nt.links.new(_tc.outputs['Object'], _mp.inputs[0])
    for _n in _nt.nodes:
        if _n.type == 'TEX_IMAGE':
            _n.projection = 'BOX'
except Exception:
    pass
IRON = mat_toon('#283040', 0.40, 0.55)
BRASS = mat_toon('#d8a846', 0.28, 0.85)
STONE = mat_toon('#dcd4c4', 0.72, 0.18)
GLASS = mat_toon('#5a9ec8', 0.08, 0.92, '#78c4f0', 0.18)
LEAF_A = mat_toon('#348a48', 0.65, 0.18)
LEAF_B = mat_toon('#4eaa54', 0.62, 0.18)
POT = mat_toon('#c4623e', 0.68, 0.20)
TEAL = mat_toon('#1c6f6a', 0.52, 0.25)
RED  = mat_toon('#b83c36', 0.50, 0.25)
NAVY = mat_toon('#2f4884', 0.52, 0.25)
CREAM = mat_toon('#f2e8d4', 0.62, 0.20)
STEAM_M = mat_decal('steam_puff', opacity=0.40, emit_s=0.55)
MOTE_M = mat_emit('#fff8dc', 1.15)

# Painted cerulean daylight sky backdrop far behind the avenue
obj('sky_bg', g_plane(28.0, 22.0), mat_tex('sky_day', unlit=True), (0, 8.2, -16.5), parent=BP, ink=0, shadow=False)
try:
    sky_b = S.objects['sky_bg'].active_material.node_tree.nodes['Principled BSDF']
    sky_b.inputs['Emission Strength'].default_value = 0.88
except Exception:
    pass

# Ground: sunlit asphalt road (with broad smooth rain puddle strip for reflections!) + raised sandstone sidewalks
obj('road', g_plane(6.8, 22.0), ASP, (0, 0, -5.0), (-P2, 0, 0), BP, ink=0)
obj('sw_l', g_box(4.6, 0.16, 22.0), PAV, (-5.2, 0.08, -5.0), parent=BP, ink=0.008)
obj('sw_r', g_box(4.6, 0.16, 22.0), PAV, ( 5.2, 0.08, -5.0), parent=BP, ink=0.008)
# Stone curb edging
for side in (-1, 1):
    obj('curb', g_box(0.28, 0.18, 22.0), STONE, (side * 3.04, 0.09, -5.0), parent=BP, ink=0.006)
    # Crosswalk tactile yellow strip
    obj('tact', g_box(0.42, 0.02, 2.2), mat_toon('#e8b83a', 0.60), (side * 2.55, 0.17, -1.6), parent=BP, ink=0.003, shadow=False)

# Helper: realistic modular storefront building
def build_shop(name, loc, rot_y, w, h, d, wall_mat, trim_mat, sign_name, aw_col, win_cols=2):
    g = grp(name, loc, (0, rot_y, 0), BP)
    # Main facade box
    obj('wall', g_box(w, h, d), wall_mat, (0, h / 2, 0), parent=g, ink=0.012)
    # Baseboard stone plinth
    obj('plinth', g_box(w + 0.08, 0.42, d + 0.08), STONE, (0, 0.21, 0), parent=g, ink=0.006)
    # Mid cornice & roof parapet cornice
    obj('mid_c', g_box(w + 0.18, 0.22, d + 0.18), STONE, (0, 2.88, 0), parent=g, ink=0.006, shadow=False)
    obj('top_c', g_box(w + 0.26, 0.30, d + 0.26), STONE, (0, h + 0.12, 0), parent=g, ink=0.008, shadow=False)
    # Rooftop brick chimney
    obj('chim', g_box(0.55, 0.85, 0.55), BRK, (w * 0.28, h + 0.62, -0.3), parent=g, ink=0.006, shadow=False)
    fz = d / 2 + 0.03
    # Shop door + brass handle + transom window
    dx = -w * 0.26
    obj('dfrm', g_box(1.06, 2.18, 0.12), trim_mat, (dx, 1.09, fz), parent=g, ink=0.005, shadow=False)
    obj('door', g_box(0.90, 2.04, 0.14), WD, (dx, 1.02, fz + 0.01), parent=g, ink=0.004, shadow=False)
    obj('dglass', g_box(0.62, 0.82, 0.16), GLASS, (dx, 1.44, fz + 0.02), parent=g, ink=0.002, shadow=False)
    obj('hdl', g_sphere(0.04, 8, 6), BRASS, (dx + 0.32, 1.00, fz + 0.10), parent=g, ink=0, shadow=False)
    # Recessed display window w/ reflective glass pane sitting CLEAR in front of frame!
    wx = w * 0.18
    obj('wfrm', g_box(1.48, 1.48, 0.10), trim_mat, (wx, 1.38, fz), parent=g, ink=0.005, shadow=False)
    obj('wgls', g_box(1.30, 1.30, 0.04), GLASS, (wx, 1.38, fz + 0.055), parent=g, ink=0.002, shadow=False)
    obj('wm1', g_box(0.06, 1.32, 0.06), CREAM, (wx, 1.38, fz + 0.08), parent=g, ink=0.002, shadow=False)
    obj('wm2', g_box(1.32, 0.06, 0.06), CREAM, (wx, 1.42, fz + 0.08), parent=g, ink=0.002, shadow=False)
    obj('wsill', g_box(1.62, 0.10, 0.24), STONE, (wx, 0.64, fz + 0.07), parent=g, ink=0.003, shadow=False)
    # Striped canvas awning angled cleanly toward street
    for s in range(6):
        ax = -w * 0.40 + s * (w * 0.16)
        obj('awn', g_box(w * 0.158, 0.07, 1.05), aw_col if s % 2 == 0 else CREAM, (ax, 2.48, fz + 0.44), (0.34, 0, 0), g, ink=0.004, shadow=False)
    # Upper-floor windows + wrought-iron balcony railings (glass clear in front of frame!)
    for row_i, wy in enumerate((4.05, 5.70)):
        if wy > h - 0.85:
            continue
        for ci in range(win_cols):
            ux = -w * 0.24 + ci * (w * 0.48 / max(1, win_cols - 1)) if win_cols > 1 else 0
            obj('uf', g_box(0.86, 1.12, 0.10), CREAM, (ux, wy, fz), parent=g, ink=0.004, shadow=False)
            obj('ug', g_box(0.70, 0.96, 0.04), GLASS, (ux, wy, fz + 0.055), parent=g, ink=0.002, shadow=False)
            obj('um', g_box(0.72, 0.05, 0.06), CREAM, (ux, wy, fz + 0.08), parent=g, ink=0.001, shadow=False)
            obj('us', g_box(0.98, 0.09, 0.22), STONE, (ux, wy - 0.58, fz + 0.07), parent=g, ink=0.003, shadow=False)
            if row_i == 0:
                obj('fbx', g_box(0.76, 0.18, 0.20), WD, (ux, wy - 0.46, fz + 0.15), parent=g, ink=0.003, shadow=False)
                for bi in (-0.22, 0, 0.22):
                    obj('flw', g_sphere(0.11, 12, 10), LEAF_A if bi == 0 else LEAF_B, (ux + bi, wy - 0.34, fz + 0.17), parent=g, ink=0.002, smooth=True, shadow=False)
                obj('flr', g_sphere(0.05, 8, 6), RED, (ux + 0.12, wy - 0.28, fz + 0.21), parent=g, ink=0.001, smooth=True, shadow=False)
        if row_i == 0:
            obj('bal', g_box(w * 0.78, 0.08, 0.48), STONE, (0, wy - 0.65, fz + 0.22), parent=g, ink=0.004, shadow=False)
            obj('brl', g_box(w * 0.78, 0.05, 0.05), IRON, (0, wy - 0.18, fz + 0.44), parent=g, ink=0.002, shadow=False)
            for bx in range(7):
                px = -w * 0.36 + bx * (w * 0.12)
                obj('bst', g_cyl(0.015, 0.015, 0.48, 5), IRON, (px, wy - 0.42, fz + 0.44), parent=g, ink=0, shadow=False)
    # Drainpipe running vertically on corner
    obj('pipe', g_cyl(0.045, 0.045, h, 8), IRON, (w / 2 - 0.06, h / 2, fz + 0.04), parent=g, ink=0.003, shadow=False)
    # Crisp 3D painted shop sign mounted above awning (G4, zero logos!)
    if sign_name:
        obj(f'sb_{name}', g_box(2.05, 0.72, 0.10), IRON, (0, 3.06, fz + 0.18), parent=g, ink=0.005, shadow=False)
        so = obj(f'sg_{name}', g_plane(1.94, 0.64), mat_tex(sign_name, unlit=True), (0, 3.06, fz + 0.24), parent=g, ink=0, shadow=False)
        try:
            so.active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.55
        except Exception:
            pass
    return g

# Hero back-framing Bakery & Coffee corner buildings + side Bookshop framing the avenue cleanly!
build_shop('bakery_hero', (-1.95, 0.16, -6.2),  0.14, 3.8, 6.8, 2.8, BRK, TEAL, 'sign_bakery', TEAL, 2)
build_shop('coffee_hero', ( 2.05, 0.16, -6.3), -0.14, 3.8, 7.2, 2.8, STU, RED,  'sign_coffee', RED,  2)
build_shop('books_l', (-5.05, 0.16, -2.5),  P2, 4.2, 6.6, 2.8, STU, NAVY, 'sign_books', NAVY, 2)
build_shop('cafe_r',  ( 5.05, 0.16, -2.5), -P2, 4.2, 6.4, 2.8, BRK, TEAL, 'sign_bakery', TEAL, 2)

# (Removed duplicate floating signs — clean real building-mounted BAKERY & COFFEE signs read crisply!)

# Helper: potted olive/ficus tree with layered leafy crown (sways gently in animate_sets!)
TREES = []
def potted_tree(loc, sc=1.0):
    g = grp('tree', loc, parent=BP)
    obj('pot', g_cyl(0.28 * sc, 0.20 * sc, 0.44 * sc, 12), POT, (0, 0.22 * sc, 0), parent=g, ink=0.006)
    obj('rim', g_cyl(0.30 * sc, 0.30 * sc, 0.06 * sc, 12), POT, (0, 0.44 * sc, 0), parent=g, ink=0.005, shadow=False)
    crown = grp('crown', (0, 0.46 * sc, 0), parent=g)
    obj('trunk', g_cyl(0.05 * sc, 0.07 * sc, 0.72 * sc, 8), WD, (0, 0.36 * sc, 0), parent=crown, ink=0.004)
    for ox, oy, oz, r in ((0, 0.85, 0, 0.42), (-0.24, 0.76, 0.14, 0.30), (0.26, 0.78, -0.10, 0.32), (0.04, 1.12, 0.08, 0.28)):
        obj('lf', g_sphere(r * sc, 16, 12), LEAF_A if RNG.random() > 0.45 else LEAF_B, (ox * sc, oy * sc, oz * sc), parent=crown, ink=0.003, smooth=True, shadow=False)
    TREES.append(crown)

potted_tree((-2.28, 0.16, -2.55), 1.05)
potted_tree(( 2.38, 0.16, -2.45), 0.98)
potted_tree((-2.45, 0.16, -0.45), 0.90)
potted_tree(( 2.48, 0.16, -0.35), 0.92)

# Realistic sidewalk café set (left foreground corner, clear of character safe zone!)
def cafe_table(loc):
    g = grp('ctab', loc, parent=BP)
    obj('ped', g_cyl(0.05, 0.06, 0.72, 10), IRON, (0, 0.36, 0), parent=g, ink=0.004)
    obj('base', g_cyl(0.28, 0.30, 0.04, 12), IRON, (0, 0.02, 0), parent=g, ink=0.004)
    obj('top', g_cyl(0.42, 0.42, 0.04, 18), CREAM, (0, 0.74, 0), parent=g, ink=0.005)
    obj('cup', g_cyl(0.05, 0.04, 0.10, 10), RED, (-0.12, 0.81, 0.06), parent=g, ink=0.002, shadow=False)
    obj('vas', g_cyl(0.04, 0.05, 0.14, 8), TEAL, (0.14, 0.83, -0.04), parent=g, ink=0.002, shadow=False)
    obj('fl', g_sphere(0.055, 8, 6), mat_toon('#ffd148', 0.55), (0.14, 0.94, -0.04), parent=g, ink=0.002, shadow=False)
    for sx in (-0.56, 0.56):
        ch = grp('chair', (sx, 0, 0.08), (0, -0.4 if sx > 0 else 0.4, 0), g)
        obj('seat', g_box(0.36, 0.04, 0.36), WD, (0, 0.44, 0), parent=ch, ink=0.004)
        obj('back', g_box(0.36, 0.36, 0.04), WD, (0, 0.66, -0.16), parent=ch, ink=0.004, shadow=False)
        for lx in (-0.14, 0.14):
            for lz in (-0.14, 0.14):
                obj('leg', g_cyl(0.018, 0.018, 0.44, 5), IRON, (lx, 0.22, lz), parent=ch, ink=0, shadow=False)

cafe_table((-1.95, 0.16, -3.55))

# Sidewalk A-frame chalkboard menu (right midground)
af = grp('aframe', (1.98, 0.16, -3.15), (0, -0.35, 0), BP)
obj('afb', g_box(0.56, 0.84, 0.06), WD, (0, 0.42, 0), (-0.18, 0, 0), af, ink=0.005)
obj('afm', g_plane(0.46, 0.66), mat_tex('menu_board', unlit=True), (0, 0.44, 0.04), (-0.18, 0, 0), af, ink=0, shadow=False)

# Streetlamps + warm overhead café festoon string lights
BULBS = []
for side in (-1, 1):
    for lz in (-0.2, -4.6):
        lp = grp('lp', (side * 2.90, 0.16, lz), parent=BP)
        obj('post', g_cyl(0.05, 0.075, 4.1, 8), IRON, (0, 2.05, 0), parent=lp, ink=0.005)
        obj('cap', g_cyl(0.18, 0.12, 0.18, 10), IRON, (0, 4.12, 0), parent=lp, ink=0.004, shadow=False)
        obj('bulb', g_sphere(0.14, 10, 8), mat_emit('#fff3c4', 2.4), (0, 4.02, 0), parent=lp, ink=0.003, shadow=False)
# Draped string cable + warm festoon bulbs across avenue
obj('strw', g_tube([(-2.90, 3.85, -2.4), (-1.0, 3.42, -2.4), (1.0, 3.40, -2.4), (2.90, 3.85, -2.4)], 0.015, 6), IRON, parent=BP, ink=0, shadow=False)
for i in range(9):
    u = i / 8.0
    bx = -2.4 + u * 4.8
    by = 3.42 + (abs(u - 0.5) * 2.0) ** 2 * 0.34
    bm = mat_emit('#ffe69a', 2.2)
    bo = obj(f'fb_{i}', g_sphere(0.065, 8, 6), bm, (bx, by, -2.4), parent=BP, ink=0, shadow=False)
    BULBS.append((bo, bm))

# Street bollards lining the sidewalk edge
for side in (-1, 1):
    for bz in (-1.0, -3.2):
        obj('bol', g_cyl(0.075, 0.09, 0.72, 10), IRON, (side * 2.75, 0.52, bz), parent=BP, ink=0.004)
        obj('blt', g_sphere(0.075, 8, 6), BRASS, (side * 2.75, 0.90, bz), parent=BP, ink=0.003, shadow=False)

# Gentle shadow-free fill bounce lamps (keep bright sunlit G1 target 0.58-0.70, Intel Iris Xe safe!)
lamp(BP, -1.6, 3.5, 0.8, energy=260, col=(1.0, 0.95, 0.84), r=1.4)
lamp(BP,  1.8, 3.5, 0.6, energy=210, col=(0.86, 0.94, 1.0), r=1.4)

# E7 Living environment: subtle tiny sunlit dust motes + rising warm bakery steam wisps!
MOTES = [obj(f'mt_{i}', g_sphere(0.010, 8, 6), MOTE_M, (RNG.uniform(-2.6, 2.6), RNG.uniform(0.6, 3.4), RNG.uniform(-4.5, 1.0)), parent=BP, ink=0, share='mote_s', smooth=True, shadow=False) for i in range(14)]
STEAM = [obj(f'st_{i}', g_plane(0.55, 0.55), STEAM_M, (-1.15, 0.4, -3.2), parent=BP, ink=0, share='stm_s', shadow=False) for i in range(6)]

def animate_sets(f, setname):
    t = f / 30.0
    # Gentle breeze swaying potted olive/ficus crowns
    for i, tr in enumerate(TREES):
        tr.rotation_euler = (0.025 * math.sin(t * 2.2 + i * 1.1), 0, 0.032 * math.cos(t * 1.9 + i * 0.8))
    # Subtle warm twinkle on festoon café bulbs
    for i, (_, bm) in enumerate(BULBS):
        try:
            bm.node_tree.nodes['Emission'].inputs[1].default_value = 1.9 + 0.5 * math.sin(t * 4.5 + i * 0.9)
        except Exception:
            pass
    # Floating sunlit motes
    for i, mt in enumerate(MOTES):
        mt.location = (
            math.sin(t * 0.9 + i * 1.7) * 2.2,
            0.9 + ((t * 0.35 + i * 0.31) % 2.4),
            -2.4 + math.cos(t * 0.7 + i * 2.1) * 1.8,
        )
    # Rising warm bakery steam wisps
    for i, st in enumerate(STEAM):
        life = (t * 0.75 + i / len(STEAM)) % 1.0
        st.location = (-1.18 + math.sin(life * 5.0 + i) * 0.16, 0.55 + life * 1.65, -3.15)
        sc = 0.40 + life * 1.15
        st.scale = (sc, sc, sc)
