# Blender 5.3.1 EEVEE — Realistic Sunlit Olympic Stadium Hurdle Race!
# Option A (RICKS_SAFE_SKILL_WRAPPER.md): seeded PRNG, bright G1 daylight (0.58-0.70),
# 4-5 distinct hues (terracotta track, emerald turf, cerulean sky, marigold/teal/coral runners),
# real 3D steel-and-striped hurdles (Row 2 Lane 3 topples & bounces at f60 when Leo clips it!),
# breakable crimson FINISH tape snapping open at f81, tiered concrete grandstand w/ audience,
# stadium floodlights, fluttering pennants, and dust puffs!

SETS = {}
SET_X = {'stadium_track': 0}
SET_LOOK = {'stadium_track': ('#86c4f4', 0.90, 1.85, (1.0, 0.96, 0.88))}
RNG = random.Random(31415)

try:
    S.view_settings.view_transform = 'AgX'
    S.view_settings.look = 'AgX - Medium High Contrast'
    S.view_settings.exposure = 0.08
except Exception:
    pass
try:
    W.mist_settings.use_mist = True
    W.mist_settings.start = 18.0
    W.mist_settings.depth = 45.0
    W.mist_settings.falloff = 'QUADRATIC'
except Exception:
    pass
try:
    for node in S.compositing_node_group.nodes:
        if node.type == 'GLARE':
            if 'Threshold' in node.inputs: node.inputs['Threshold'].default_value = 2.0
            if 'Strength' in node.inputs: node.inputs['Strength'].default_value = 0.20
except Exception:
    pass

ST = grp('set_stadium_track', (0, 0, 0))
SETS['stadium_track'] = ST

# Shared realistic stadium PBR materials
TRK = mat_pbr('track_rubber', bump_name='track_bump', rep=(1, 3), bump_str=0.28, rough_val=0.74, spec=0.24)
GRS = mat_pbr('grass_turf', bump_name='grass_bump', rep=(3, 4), bump_str=0.24, rough_val=0.82, spec=0.16)
CON = mat_pbr('concrete_step', bump_name='concrete_bump', rep=(4, 2), bump_str=0.20, rough_val=0.78, spec=0.20)
STL = mat_toon('#c4ccd6', 0.28, 0.85)
DARK = mat_toon('#283042', 0.48, 0.45)
RED  = mat_toon('#d63d3d', 0.46, 0.28)
WHT  = mat_toon('#f8f6f2', 0.56, 0.22)
GOLD = mat_toon('#f2be35', 0.42, 0.35)
TEAL = mat_toon('#1e8c86', 0.48, 0.26)
NAVY = mat_toon('#264278', 0.52, 0.24)
DUST_M = mat_decal('dust_puff', opacity=0.72, emit_s=0.32)

# Bright sunlit sky backdrop far behind the stadium!
obj('sky_bg', g_plane(42.0, 26.0), mat_tex('sky_day', unlit=True), (0, 10.0, -24.0), parent=ST, ink=0, shadow=False)
try:
    S.objects['sky_bg'].active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.88
except Exception:
    pass

# Main Olympic rubber track (4.8m wide -> lanes centered cleanly at -1.16, 0.00, +1.16!)
obj('track', g_plane(4.8, 22.0), TRK, (0, 0, -2.5), (-P2, 0, 0), ST, ink=0)
for side in (-1, 1):
    obj('curb', g_box(0.18, 0.10, 22.0), WHT, (side * 2.48, 0.05, -2.5), parent=ST, ink=0.004)
    obj('turf', g_plane(10.0, 26.0), GRS, (side * 7.57, 0.0, -2.5), (-P2, 0, 0), ST, ink=0)
obj('fin_line', g_box(4.8, 0.015, 0.18), WHT, (0, 0.008, 1.75), parent=ST, ink=0, shadow=False)

# Real 3D Olympic Hurdles (2 rows x 3 lanes, top crossbar height = 0.62 m!)
def make_hurdle(name, x, z):
    # Pivot right at floor base line so tipping forward rotates realistically around ground feet!
    piv = grp(name, (x, 0, z), parent=ST)
    hw = 0.86
    for sx in (-1, 1):
        # Galvanized L-base foot on track + counterweight
        obj('foot', g_box(0.055, 0.045, 0.56), STL, (sx * hw * 0.44, 0.022, -0.24), parent=piv, ink=0.004)
        obj('cw', g_box(0.075, 0.06, 0.12), DARK, (sx * hw * 0.44, 0.032, -0.46), parent=piv, ink=0.003, shadow=False)
        # Upright telescoping steel post
        obj('up', g_cyl(0.022, 0.026, 0.62, 8), STL, (sx * hw * 0.44, 0.31, 0), parent=piv, ink=0.004)
    # Striped white-crimson crossbar (5 segments!)
    for i in range(5):
        bx = -hw * 0.40 + i * (hw * 0.20)
        obj('bar', g_box(hw * 0.198, 0.088, 0.038), WHT if i % 2 == 0 else RED, (bx, 0.61, 0), parent=piv, ink=0.004)
    return piv

# Row 1 @ z=-2.65, Row 2 @ z=-0.15
for lx in (-1.18, 0.00, 1.18):
    make_hurdle(f'h1_{lx}', lx, -2.65)
H2_L = make_hurdle('h2_mia', -1.18, -0.15)
H2_C = make_hurdle('h2_sam',  0.00, -0.15)
H2_R = make_hurdle('h2_leo',  1.18, -0.15) # TOPPLES & BOUNCES when Leo clips @ f60!

# Real 3D FINISH gantry posts + sleek waist-height crimson FINISH ribbon (never blocks faces!)
for side in (-1, 1):
    obj('fp', g_cyl(0.055, 0.065, 2.25, 10), WHT, (side * 2.28, 1.12, 1.75), parent=ST, ink=0.006)
    obj('fpc', g_sphere(0.08, 10, 8), GOLD, (side * 2.28, 2.28, 1.75), parent=ST, ink=0.004, shadow=False)
TAPE_M = mat_toon('#e23434', 0.45, 0.25)
TAPE_L = grp('tape_l', (-2.26, 0.86, 1.75), parent=ST)
obj('tpl', g_box(2.26, 0.075, 0.015), TAPE_M, (1.13, 0, 0), parent=TAPE_L, ink=0.002, shadow=False)
TAPE_R = grp('tape_r', ( 2.26, 0.86, 1.75), parent=ST)
obj('tpr', g_box(2.26, 0.075, 0.015), TAPE_M, (-1.13, 0, 0), parent=TAPE_R, ink=0.002, shadow=False)

# Tiered concrete stadium grandstand behind track + colorful seeded spectators + roof canopy!
for tier in range(6):
    ty = 0.45 + tier * 0.62
    tz = -10.5 - tier * 1.15
    obj(f'tr_{tier}', g_box(18.0, 0.60, 1.15), CON, (0, ty, tz), parent=ST, ink=0.006, shadow=False)
    # Seeded colorful seated crowd blocks (simple readable silhouettes for background life!)
    for cx_i in range(-12, 13):
        if RNG.random() < 0.22: continue
        sx = cx_i * 0.68 + RNG.uniform(-0.10, 0.10)
        scol = [RED, GOLD, TEAL, NAVY, WHT][RNG.randrange(5)]
        obj(f'sp_{tier}_{cx_i}', g_box(0.32, 0.42, 0.24), scol, (sx, ty + 0.46, tz + 0.18), parent=ST, ink=0.002, shadow=False)
        obj(f'sh_{tier}_{cx_i}', g_sphere(0.12, 12, 10), WHT if RNG.random() > 0.35 else mat_toon('#f0d8c2'), (sx, ty + 0.78, tz + 0.18), parent=ST, ink=0.002, smooth=True, shadow=False)

# Angled stadium canopy roof + side-only columns (keeps center clear!) + stadium floodlights!
obj('canopy', g_box(19.0, 0.28, 7.2), NAVY, (0, 6.2, -13.6), (0.14, 0, 0), ST, ink=0.008, shadow=False)
for sx in (-6.8, 6.8):
    obj('col', g_cyl(0.18, 0.22, 6.4, 10), STL, (sx, 3.2, -10.4), parent=ST, ink=0.006, shadow=False)
for side in (-1, 1):
    obj('flp', g_cyl(0.14, 0.20, 9.2, 8), STL, (side * 6.4, 4.6, -9.2), parent=ST, ink=0.005, shadow=False)
    obj('flh', g_box(1.4, 0.72, 0.32), DARK, (side * 6.4, 9.1, -9.0), (0.35, 0, 0), ST, ink=0.005, shadow=False)
    obj('flb', g_box(1.18, 0.50, 0.08), mat_emit('#fff8dc', 2.4), (side * 6.4, 9.0, -8.82), (0.35, 0, 0), ST, ink=0, shadow=False)

# 3 Crisp in-world 3D stadium signs (G4, zero logos — J2!)
def stadium_sign(name, tex_name, loc, w, h, rot=(0, 0, 0)):
    obj(f'sb_{name}', g_box(w + 0.16, h + 0.16, 0.16), DARK, loc, rot, ST, ink=0.006, shadow=False)
    so = obj(f'sg_{name}', g_plane(w, h), mat_tex(tex_name, unlit=True), (loc[0], loc[1], loc[2] + 0.10), rot, ST, ink=0, shadow=False)
    try: so.active_material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.65
    except Exception: pass

stadium_sign('track', 'sign_track', (-2.15, 3.85, -8.5), 2.35, 0.78, (0, 0.08, 0))
stadium_sign('final', 'sign_final', ( 0.00, 4.90, -8.8), 3.15, 1.02)
stadium_sign('timer', 'sign_timer', ( 2.15, 3.85, -8.5), 2.35, 0.78, (0, -0.08, 0))

# Fluttering colorful stadium pennant flags along the track infield fence (E7 living environment!)
FLAGS = []
for side in (-1, 1):
    obj('rail', g_box(0.08, 0.08, 16.0), WHT, (side * 2.95, 0.95, -2.2), parent=ST, ink=0.003, shadow=False)
    for fi, fz in enumerate((-7.5, -5.0, -2.5, 0.0, 2.5)):
        obj('fpost', g_cyl(0.03, 0.03, 1.1, 6), STL, (side * 2.95, 0.55, fz), parent=ST, ink=0, shadow=False)
        fp = grp(f'fl_{side}_{fi}', (side * 2.95, 1.05, fz), parent=ST)
        obj('fpn', g_box(0.04, 0.32, 0.48), [RED, GOLD, TEAL][fi % 3], (0, 0.16, 0.24), parent=fp, ink=0.003, shadow=False)
        FLAGS.append(fp)

# Track dust puffs triggered when Leo clips Hurdle 2 (@ f59-75) + Sam finish pop!
DUSTS = [obj(f'ds_{i}', g_plane(0.55, 0.55), DUST_M, (1.18, -5.0, -0.15), parent=ST, ink=0, share='dst_s', shadow=False) for i in range(6)]

# Soft daylight fill bounce lamps (shadow-free for Intel Iris Xe safety!)
lamp(ST, -2.0, 4.2, 2.5, energy=220, col=(1.0, 0.96, 0.86), r=1.5)
lamp(ST,  2.2, 4.0, 1.5, energy=190, col=(0.86, 0.94, 1.0), r=1.5)

def animate_sets(f, setname):
    t = f / 30.0
    # 1. Fluttering stadium pennant flags
    for i, fp in enumerate(FLAGS):
        fp.rotation_euler = (0, 0.28 * math.sin(t * 7.5 + i * 0.9), 0.10 * math.cos(t * 5.2 + i))
    # 2. Hurdle 2 Lane 3 TOPPLES & BOUNCES when Leo clips it @ t = 1.98 s (f59.4)!
    if t < 1.98:
        H2_R.rotation_euler = (0, 0, 0)
    else:
        dt = t - 1.98
        ang = min(math.pi * 0.48, dt * 4.4)
        bounce = 0.08 * math.exp(-6.0 * max(0.0, dt - 0.34)) * math.sin(max(0.0, dt - 0.34) * 28.0) if dt > 0.34 else 0.0
        H2_R.rotation_euler = (ang - bounce, 0, 0)
    # 3. Breakable crimson FINISH tape snaps outward when Sam hits z=+1.75 @ t = 2.66 s (f80)!
    if t < 2.66:
        TAPE_L.rotation_euler = (0, 0, 0)
        TAPE_R.rotation_euler = (0, 0, 0)
    else:
        dt = t - 2.66
        ang = min(1.35, dt * 7.8)
        TAPE_L.rotation_euler = (0, -ang, 0)
        TAPE_R.rotation_euler = (0,  ang, 0)
    # 4. Dust puff burst at Leo's hurdle clip!
    for i, ds in enumerate(DUSTS):
        if 1.98 <= t <= 2.55:
            life = (t - 1.98) / 0.57
            a = i * 1.05
            ds.location = (1.18 + math.cos(a) * life * 0.85, 0.22 + life * 0.72 + (i % 2) * 0.18, -0.05 + math.sin(a) * life * 0.55)
            sc = (0.45 + life * 1.25) * (1.0 - life * 0.35)
            ds.scale = (sc, sc, sc)
        else:
            ds.location = (1.18, -5.0, -0.15)
