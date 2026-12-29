# Blender stage, part 4: "The Man Who Stole the Mona Lisa" (1911) — ultra-detailed inked 3D sets!
# Rule 49: Sets are the main attraction (real architecture, trim, textured floor, props in every corner, living background,
# 4+ hue families per frame, bright overall ~0.64, 3D ink outlines on EVERYTHING except the 2D character cards!).
SETS = {}
SET_X = {}
SET_LOOK = {}

# Helper: framed painting with thick gilded molding + ink outline
def framed_art(parent, x, y, z, w, h, tex_name, ry=0.0, frame_col='#d6ab42', tilt=0.0):
    g = grp('art_' + tex_name, (x, y, z), (0, ry, tilt), parent=parent)
    fw = 0.08
    fm = mat_toon(frame_col, 0.30, 0.65)
    # 4 molding rails
    obj('fr_t', g_box(w + fw * 2, fw, 0.09), fm, (0, h / 2 + fw / 2, 0.02), parent=g, ink=0.008)
    obj('fr_b', g_box(w + fw * 2, fw, 0.09), fm, (0, -h / 2 - fw / 2, 0.02), parent=g, ink=0.008)
    obj('fr_l', g_box(fw, h, 0.09), fm, (-w / 2 - fw / 2, 0, 0.02), parent=g, ink=0.008)
    obj('fr_r', g_box(fw, h, 0.09), fm, (w / 2 + fw / 2, 0, 0.02), parent=g, ink=0.008)
    # ornate corner rosettes
    for sx in (-1, 1):
        for sy in (-1, 1):
            obj('ros', g_sphere(0.055, 10, 8), mat_toon('#f2c85c', 0.25, 0.75), (sx * (w / 2 + fw / 2), sy * (h / 2 + fw / 2), 0.06), parent=g, ink=0.004)
    cv = obj('cv_' + tex_name, g_plane(w, h), mat_tex(tex_name, unlit=True), (0, 0, 0.015), parent=g, ink=0)
    return g, cv

def fluted_col(parent, x, z, h=4.2):
    g = grp('col', (x, 0, z), parent=parent)
    st = mat_toon('#e3d7c3', 0.65, 0.2)
    gd = mat_toon('#d6ab42', 0.32, 0.6)
    obj('base1', g_box(0.76, 0.24, 0.76), st, (0, 0.12, 0), parent=g, ink=0.008)
    obj('base2', g_cyl(0.32, 0.36, 0.14, 16), gd, (0, 0.31, 0), parent=g, ink=0.005)
    obj('shaft', g_cyl(0.24, 0.27, h - 0.78, 16), st, (0, h / 2, 0), parent=g, ink=0.010, smooth=True)
    # vertical decorative ridges
    for k in range(8):
        a = k * math.pi / 4
        obj('rib', g_box(0.04, h - 0.90, 0.04), mat_toon('#cbbba2', 0.7), (math.cos(a) * 0.255, h / 2, math.sin(a) * 0.255), (0, -a, 0), g, ink=0.002)
    obj('cap1', g_cyl(0.35, 0.26, 0.18, 16), gd, (0, h - 0.30, 0), parent=g, ink=0.005)
    obj('cap2', g_box(0.78, 0.20, 0.78), st, (0, h - 0.10, 0), parent=g, ink=0.008)
    return g

def chandelier(parent, x, y, z):
    g = grp('chan', (x, y, z), parent=parent)
    gd = mat_toon('#e0b342', 0.25, 0.75)
    obj('chain', g_cyl(0.022, 0.022, 0.92, 8), gd, (0, -0.46, 0), parent=g, ink=0.004)
    obj('ring', g_torus(0.56, 0.042, 24, 8), gd, (0, -0.92, 0), (P2, 0, 0), g, ink=0.006, smooth=True)
    for k in range(6):
        a = k * math.pi / 3
        bx, bz = math.cos(a) * 0.56, math.sin(a) * 0.56
        obj('arm', g_cyl(0.016, 0.016, 0.56, 6), gd, (bx * 0.5, -0.92, bz * 0.5), (0, -a, P2), g, ink=0.003)
        obj('bulb', g_sphere(0.075, 10, 8), mat_emit('#fff2b8', 3.4), (bx, -0.82, bz), parent=g, ink=0.003, smooth=True)
    return g

def sconce(parent, x, y, z):
    g = grp('sconce', (x, y, z), parent=parent)
    gd = mat_toon('#e0b342', 0.25, 0.75)
    obj('plate', g_cyl(0.10, 0.12, 0.05, 12), gd, (0, 0, 0.02), (P2, 0, 0), g, ink=0.004)
    obj('arm', g_cyl(0.022, 0.022, 0.22, 8), gd, (0, -0.02, 0.12), (P2, 0, 0), g, ink=0.003)
    obj('globe', g_sphere(0.10, 12, 10), mat_emit('#ffeaa3', 3.2), (0, 0.10, 0.22), parent=g, ink=0.004, smooth=True)
    return g

def velvet_bench(parent, x, z, ry=0.0):
    g = grp('bench', (x, 0, z), (0, ry, 0), parent=parent)
    wd = mat_toon('#4a2d1d', 0.65)
    vl = mat_toon('#8c2238', 0.80)
    gd = mat_toon('#dfb246', 0.30, 0.7)
    obj('cush', g_rbox(1.56, 0.16, 0.64, 0.06, 3), vl, (0, 0.44, 0), parent=g, ink=0.008)
    obj('trim', g_box(1.58, 0.04, 0.66), gd, (0, 0.35, 0), parent=g, ink=0.004)
    for sx in (-0.64, 0.64):
        for sz in (-0.22, 0.22):
            obj('leg', g_cyl(0.04, 0.032, 0.34, 8), wd, (sx, 0.17, sz), parent=g, ink=0.005)
    return g

def ladder(parent, x, z, ry=0.22):
    g = grp('ladder', (x, 0, z), (0, ry, 0), parent=parent)
    wd = mat_toon('#a87240', 0.75)
    for sx in (-0.24, 0.24):
        obj('rf', g_box(0.055, 1.56, 0.065), wd, (sx, 0.76, 0.14), (0.18, 0, 0), g, ink=0.006)
        obj('rb', g_box(0.055, 1.56, 0.065), wd, (sx, 0.76, -0.22), (-0.18, 0, 0), g, ink=0.006)
    for i in range(5):
        y = 0.24 + i * 0.28
        z_f = 0.26 - i * 0.05
        obj('stp', g_box(0.50, 0.04, 0.12), wd, (0, y, z_f), parent=g, ink=0.005)
    obj('top', g_box(0.56, 0.05, 0.22), mat_toon('#8a582f', 0.7), (0, 1.52, -0.04), parent=g, ink=0.006)
    return g

def stanchion_pair(parent, x0, x1, z):
    gd = mat_toon('#e5bc4f', 0.25, 0.75)
    rp = mat_toon('#b52130', 0.78)
    for sx in (x0, x1):
        g = grp('st', (sx, 0, z), parent=parent)
        obj('base', g_cyl(0.14, 0.17, 0.06, 16), gd, (0, 0.03, 0), parent=g, ink=0.006)
        obj('post', g_cyl(0.030, 0.034, 0.86, 12), gd, (0, 0.46, 0), parent=g, ink=0.005)
        obj('ball', g_sphere(0.060, 12, 10), gd, (0, 0.92, 0), parent=g, ink=0.005, smooth=True)
    # sagging catenary velvet rope
    pts = []
    for i in range(13):
        u = i / 12
        pts.append((x0 + (x1 - x0) * u, 0.76 - 0.18 * math.sin(u * math.pi), z))
    rope = obj('rope', g_tube(pts, 0.028, 8), rp, parent=parent, ink=0.005, smooth=True)
    return rope

# ==============================================================================
# SET 1: LOUVRE SALON CARRÉ + SUNLIT 1911 PARIS STREET OUTSIDE EXIT DOOR (x = 0)
# ==============================================================================
SET_X['louvre'] = 0
LV = grp('set_louvre', (0, 0, 0))
SETS['louvre'] = LV
# Bright warm museum key + soft readable atmosphere (target brightness ~0.64!)
SET_LOOK['louvre'] = ('#c4d9ef', 0.65, 2.5, (1.0, 0.94, 0.84))

# Floor & walls (open south wall / ceiling stays hidden via NOCEIL so cameras always see clearly)
obj('fl', g_plane(20.0, 10.0), mat_tex('parquet', rep=(8, 4), rough=0.52), (3.5, 0, 1.5), (-P2, 0, 0), LV, ink=0)
# North wall split cleanly around open Exit Door (x=7.90..9.30, y=0..2.58)
DAM = mat_tex('damask', rep=(6, 2), rough=0.72)
obj('wn_l', g_box(13.4, 4.2, 0.18), DAM, (1.20, 2.1, -3.09), parent=LV, ink=0.006)
obj('wn_r', g_box(3.4, 4.2, 0.18), DAM, (11.00, 2.1, -3.09), parent=LV, ink=0.006)
obj('wn_t', g_box(1.42, 1.62, 0.18), DAM, (8.60, 3.39, -3.09), parent=LV, ink=0.006)
# Side walls
obj('ww', g_box(0.18, 4.2, 9.2), DAM, (-5.5, 2.1, 1.5), parent=LV, ink=0.006)
obj('we', g_box(0.18, 4.2, 9.2), DAM, (12.5, 2.1, 1.5), parent=LV, ink=0.006)
obj('ceil_gal', g_plane(18.5, 9.5), mat_toon('#4d353c'), (3.5, 4.2, 1.5), (P2, 0, 0), LV, ink=0)

# Cream wainscot dado rail + walnut baseboard + gilded ceiling crown
for sx, sw in ((1.20, 13.4), (11.00, 3.4)):
    obj('bb', g_box(sw, 0.28, 0.08), mat_toon('#3b271c'), (sx, 0.14, -2.97), parent=LV, ink=0.005)
    obj('dd', g_box(sw, 0.10, 0.07), mat_toon('#efe4cc'), (sx, 0.96, -2.97), parent=LV, ink=0.004)
obj('cr', g_box(18.2, 0.18, 0.16), mat_toon('#e3b84c', 0.3, 0.6), (3.5, 4.02, -2.96), parent=LV, ink=0.006)

# 6 fluted limestone columns lining the Salon Carré
for cx in (-4.4, -2.35, 2.25, 6.25, 10.65):
    fluted_col(LV, cx, -2.70, 4.12)

# Foreground / side parallax accents (Rule 24 Layer G: plush benches & urns!)
velvet_bench(LV, -2.75, 0.65, 0.25)
velvet_bench(LV, 2.05, 1.15, -0.18)
velvet_bench(LV, 6.55, 1.05, 0.15)
velvet_bench(LV, 10.45, 0.65, -0.22)

# Decorative potted gallery palms / museum urns (rich 4+ hue family greenery!)
for ux in (-3.65, 5.75, 10.10):
    u_g = grp('urn', (ux, 0, -2.18), parent=LV)
    obj('ped', g_box(0.46, 0.62, 0.46), mat_toon('#dfd3be'), (0, 0.31, 0), parent=u_g, ink=0.006)
    obj('pot', g_cyl(0.24, 0.16, 0.38, 12), mat_toon('#c9704c'), (0, 0.80, 0), parent=u_g, ink=0.006)
    obj('bush1', g_sphere(0.32, 12, 10), mat_toon('#3e944d'), (0, 1.18, 0), parent=u_g, ink=0.008, smooth=True)
    obj('bush2', g_sphere(0.24, 10, 8), mat_toon('#55b25b'), (0.14, 1.38, 0.08), parent=u_g, ink=0.006, smooth=True)

# 6 Glowing brass sconces + 3 Overhead hanging chandeliers (animated gentle sway!)
for lx in (-1.35, 1.40, 3.05, 5.15, 7.25, 10.05):
    sconce(LV, lx, 2.48, -2.99)
CHANS = [chandelier(LV, cx, 4.18, -0.35 + (i % 2) * 0.45) for i, cx in enumerate((-0.4, 4.0, 8.6))]

# Warm museum point lights (few well-placed lights -> zero EEVEE shadow buffer overflow!)
lamp(LV, 0.0, 3.25, -0.8, energy=260, col=(1.0, 0.90, 0.72), r=0.55)
lamp(LV, 4.1, 3.25, -0.6, energy=260, col=(1.0, 0.92, 0.76), r=0.55)
lamp(LV, 8.6, 3.20, -0.8, energy=250, col=(1.0, 0.95, 0.82), r=0.55)

# Museum paintings on the walls
framed_art(LV, -3.45, 1.85, -2.95, 1.10, 1.38, 'alt_art_1')
framed_art(LV,  1.25, 1.85, -2.95, 0.92, 1.16, 'alt_art_2')
framed_art(LV,  5.55, 1.85, -2.95, 0.90, 1.14, 'alt_art_3')

# HERO MONA LISA: permanent gold wall frame + animated removable canvas + pegs/BRB note swap!
MONA_FRAME, MONA_BACK_OBJ = framed_art(LV, 0.0, 1.76, -2.95, 0.78, 0.98, 'bare_pegs')
MONA_CANVAS = obj('mona_canvas', g_plane(0.78, 0.98), mat_tex('mona_lisa', unlit=True), (0.0, 1.76, -2.92), parent=LV, ink=0.004)
MONA_BRB = obj('mona_brb', g_plane(0.78, 0.98), mat_tex('brb_note', unlit=True), (0.0, 1.76, -2.925), parent=LV, ink=0)

# Wooden stepladder + velvet stanchion ropes
ladder(LV, -1.55, -2.28, 0.28)
ROPE_HERO = stanchion_pair(LV, -1.45, 1.45, -1.18)

# 5 Funny In-World Signs inside Louvre (Rule 37!)
obj('sg_salon', g_plane(2.15, 0.58), mat_tex('sign_salon', unlit=True), (0.0, 2.98, -2.95), parent=LV, ink=0.006)
obj('sg_sec', g_plane(1.68, 0.52), mat_tex('sign_security', unlit=True), (3.85, 2.72, -2.95), parent=LV, ink=0.006)
obj('sg_exit', g_plane(1.52, 0.44), mat_tex('sign_exit', unlit=True), (8.60, 2.98, -2.95), parent=LV, ink=0.006)
obj('sg_touch', g_plane(0.56, 0.22), mat_tex('sign_touch', unlit=True), (-1.45, 0.98, -1.12), parent=LV, ink=0.004)
obj('sg_flash', g_plane(0.62, 0.24), mat_tex('sign_flash', unlit=True), (1.35, 1.05, -2.95), parent=LV, ink=0.004)

# Ornate Exit Door + Full 3D Sunlit 1911 Paris Street behind it!
DOOR_PIV = grp('exit_door_piv', (9.28, 0, -2.98), parent=LV)
DOOR_M = mat_toon('#6b3f24', 0.62)
obj('door_leaf', g_box(1.36, 2.56, 0.09), DOOR_M, (-0.68, 1.28, 0), parent=DOOR_PIV, ink=0.010)
obj('door_pan1', g_box(1.00, 0.92, 0.11), mat_toon('#804c2c', 0.65), (-0.68, 1.82, 0), parent=DOOR_PIV, ink=0.005)
obj('door_pan2', g_box(1.00, 0.88, 0.11), mat_toon('#804c2c', 0.65), (-0.68, 0.68, 0), parent=DOOR_PIV, ink=0.005)
obj('door_kick', g_box(1.34, 0.28, 0.11), mat_toon('#d6aa42', 0.3, 0.7), (-0.68, 0.14, 0), parent=DOOR_PIV, ink=0.004)
obj('door_knob', g_sphere(0.065, 12, 10), mat_toon('#f2c85c', 0.2, 0.85), (-1.18, 1.08, 0.10), parent=DOOR_PIV, ink=0.004, smooth=True)
# Gold arched door casing
for jx in (7.86, 9.34):
    obj('jamb', g_box(0.16, 2.66, 0.28), mat_toon('#e3b84c', 0.3, 0.65), (jx, 1.33, -2.98), parent=LV, ink=0.006)
obj('lintel', g_box(1.66, 0.18, 0.28), mat_toon('#e3b84c', 0.3, 0.65), (8.60, 2.65, -2.98), parent=LV, ink=0.006)

# Real 3D Parisian Street Outside Door (cobblestones, Haussmann buildings, mansard roofs, awning, clouds!)
PARIS = grp('paris_ext', (8.60, 0, -5.8), parent=LV)
obj('cob', g_plane(14.0, 6.2), mat_tex('cobble', rep=(6, 3), rough=0.82), (0, 0.0, 0.2), (-P2, 0, 0), PARIS, ink=0)
for hx, hcol, hh in ((-3.0, '#efe1c4', 4.6), (0.0, '#e6c5a3', 5.2), (3.0, '#d8e4ed', 4.8)):
    hg = grp('haus', (hx, 0, -2.6), parent=PARIS)
    obj('hw', g_box(2.85, hh, 2.0), mat_toon(hcol, 0.72), (0, hh / 2, 0), parent=hg, ink=0.010)
    obj('hr', g_rbox(2.95, 1.1, 2.2, 0.06, 2, 0.7, 0.9), mat_toon('#556275', 0.65), (0, hh + 0.45, 0), parent=hg, ink=0.010)
    for wy in (1.4, 2.9, 4.1):
        for wx in (-0.75, 0.0, 0.75):
            obj('hwin', g_box(0.45, 0.72, 0.06), mat_toon('#6ea4d6', 0.25, 0.5), (wx, wy, 1.02), parent=hg, ink=0.004)
# Café awning + Paris streetlamp
obj('awn', g_box(2.6, 0.10, 0.95), mat_toon('#c93b44', 0.65), (0.0, 2.05, -1.2), (0.35, 0, 0), PARIS, ink=0.006)
obj('plp', g_cyl(0.05, 0.07, 3.0, 10), mat_toon('#2c303a'), (-1.55, 1.5, 0.6), parent=PARIS, ink=0.005)
obj('plb', g_sphere(0.16, 12, 10), mat_emit('#fff2be', 2.8), (-1.55, 3.08, 0.6), parent=PARIS, ink=0.004)
P_CLOUDS = []
for i, cx in enumerate((-2.8, 0.2, 3.0)):
    cg = grp('pcl', (cx, 3.6 + (i % 2) * 0.45, -4.5), parent=PARIS); P_CLOUDS.append(cg)
    for k in range(3):
        obj('cp', g_sphere(0.65 - k * 0.10, 12, 8), mat_toon('#ffffff', 0.92), (k * 0.55 - 0.55, (k % 2) * 0.18, 0), parent=cg, ink=0.006, smooth=True)

# Real 3D Camera Flash Starbursts (at outro!) & Sparkle Particles (floating across gallery!)
FLASH_RING = [obj('flr' + str(i), g_torus(0.55, 0.06, 28, 8), mat_emit('#fffbe0', 5.0), (fx, 1.55, -1.45), parent=LV, ink=0) for i, fx in enumerate((-0.88, 0.72, 0.28))]
SPARKS_LV = [obj('splv' + str(i), g_octa(0.024), mat_emit('#ffe89a', 3.4), ((i % 7 - 3) * 1.9, 1.3 + (i * 37 % 10) * 0.24, -1.8 + (i % 4) * 0.9), parent=LV, ink=0, shadow=False) for i in range(28)]

# ==============================================================================
# SET 2: COZY 1911 PARIS APARTMENT CLOSET (x = 60)
# ==============================================================================
SET_X['closet'] = 60
CL = grp('set_closet', (60, 0, 0))
SETS['closet'] = CL
SET_LOOK['closet'] = ('#3d4f78', 0.65, 1.3, (1.0, 0.88, 0.68))

WPL = mat_tex('wood_planks', rep=(4, 2), rough=0.80)
room(CL, 5.2, 4.4, 3.4, WPL, mat_tex('parquet', rep=(3, 3), rough=0.72), '#3c291d', '#d6aa42')
lamp(CL, 0.05, 2.35, -0.3, energy=260, col=(1.0, 0.84, 0.56), r=0.35)
lamp(CL, -1.6, 1.95, 0.8, energy=110, col=(0.55, 0.70, 1.0), r=0.45)  # cool moon-blue fill contrast!

# Slatted wooden crate stool under Vincenzo (height 0.52m!)
cr_g = grp('crate', (-0.24, 0, -0.35), parent=CL)
for i in range(4):
    obj('slat', g_box(0.68, 0.11, 0.56), mat_toon('#9e6c3f' if i % 2 == 0 else '#8a5b34', 0.78), (0, 0.07 + i * 0.125, 0), parent=cr_g, ink=0.006)
obj('ctop', g_box(0.72, 0.04, 0.60), mat_toon('#b07c4b', 0.72), (0, 0.50, 0), parent=cr_g, ink=0.006)

# Crooked Mona Lisa hanging on closet wood wall!
framed_art(CL, 0.72, 1.48, -1.98, 0.68, 0.86, 'mona_lisa', frame_col='#5e3f24', tilt=-0.06)

# Hanging clothes rod + 5 swaying colorful 1911 garments
obj('rod', g_cyl(0.028, 0.028, 3.4, 10), mat_toon('#cfd6df', 0.3, 0.7), (-0.75, 2.18, -1.45), (0, 0, P2), CL, ink=0.005)
SHIRTS = []
for i, (sx, sc, sh) in enumerate(((-1.95, '#efe8dc', 0.72), (-1.45, '#4b7fa8', 0.68), (-0.98, '#b83c48', 0.76), (-0.52, '#3d8f66', 0.66), (-0.08, '#d9a443', 0.70))):
    sg = grp('shirt', (sx, 2.14, -1.45), parent=CL); SHIRTS.append(sg)
    obj('hk', g_torus(0.06, 0.012, 10, 6), mat_toon('#dfe4ea'), (0, -0.02, 0), parent=sg, ink=0.002)
    obj('cl', g_rbox(0.38, sh, 0.12, 0.04, 2), mat_toon(sc, 0.82), (0, -sh / 2 - 0.08, 0), parent=sg, ink=0.006)

# Corner souvenir shelf & cardboard boxes (Rule 49 clutter!)
obj('shf', g_box(1.4, 0.05, 0.44), mat_toon('#7d5130'), (1.45, 1.98, -1.78), parent=CL, ink=0.005)
obj('bx1', g_rbox(0.56, 0.34, 0.36, 0.02, 2), mat_toon('#c99d66'), (1.28, 2.18, -1.76), (0, 0.12, 0), CL, ink=0.006)
obj('bx1_lbl', g_plane(0.46, 0.22), mat_tex('sign_closet_box', unlit=True), (1.28, 2.18, -1.57), (0, 0.12, 0), CL, ink=0)
obj('bx2', g_rbox(0.44, 0.28, 0.34, 0.02, 2), mat_toon('#a87c4b'), (1.82, 2.15, -1.76), (0, -0.18, 0), CL, ink=0.006)

# Tiny barred attic window showing moonlit blue Paris sky!
obj('win_bg', g_plane(0.84, 0.92), mat_emit('#5a86c8', 1.2), (-2.55, 1.88, -0.35), (0, P2, 0), CL, ink=0)
for dy in (-0.46, 0.0, 0.46):
    obj('wb', g_box(0.06, 0.05, 0.88), mat_toon('#2c221d'), (-2.52, 1.88 + dy, -0.35), parent=CL, ink=0.004)
for dz in (-0.42, 0.0, 0.42):
    obj('wv', g_box(0.06, 0.96, 0.05), mat_toon('#2c221d'), (-2.52, 1.88, -0.35 + dz), parent=CL, ink=0.004)

# Swinging bare Edison bulb
BULB_PIV = grp('bulb_piv', (0.08, 3.25, -0.30), parent=CL)
obj('cord', g_cyl(0.016, 0.016, 0.86, 6), mat_toon('#1c1816'), (0, -0.43, 0), parent=BULB_PIV, ink=0.003)
obj('edison', g_sphere(0.11, 14, 10), mat_emit('#ffdf92', 4.5), (0, -0.88, 0), parent=BULB_PIV, ink=0.005, smooth=True)
SPARKS_CL = [obj('spcl' + str(i), g_octa(0.022), mat_emit('#ffe8a4', 3.2), ((i % 5 - 2) * 0.65, 1.0 + (i * 29 % 8) * 0.24, -1.2 + (i % 4) * 0.65), parent=CL, ink=0, shadow=False) for i in range(16)]

def animate_sets(f, setname):
    t = f / 30.0
    if setname == 'louvre':
        # 1. Mona Lisa canvas unhook slide (f268..f290) -> hidden while Vincenzo holds it -> BRB note at f731!
        is_stolen = f >= 290
        show_brb = f >= 731
        MONA_CANVAS.hide_render = is_stolen
        MONA_BRB.hide_render = not show_brb
        if 268 <= f < 290:
            u = (f - 268) / 22.0
            MONA_CANVAS.location = (0.0, 1.76 - u * 0.42, -2.92 + u * 0.14)
            MONA_CANVAS.rotation_euler = (0.08 * u, 0.0, -0.18 * u)
        elif f < 88:
            # Frame 0 already mid-action: gentle wobble while Vincenzo scrubs/jiggles!
            MONA_CANVAS.location = (0.0, 1.76, -2.92)
            MONA_CANVAS.rotation_euler = (0.0, 0.0, math.sin(f * 0.45 + 1.15) * 0.04)
        else:
            MONA_CANVAS.location = (0.0, 1.76, -2.92)
            MONA_CANVAS.rotation_euler = (0.0, 0.0, 0.0)

        # 2. Exit door swings smoothly open after Timmy unlocks at f636!
        door_open = 0.0 if f < 636 else min(1.0, (f - 636) / 22.0)
        door_open = door_open * door_open * (3 - 2 * door_open)
        DOOR_PIV.rotation_euler = (0.0, -door_open * 1.32, 0.0)

        # 3. Living environment: swaying chandeliers, velvet rope, drifting Paris clouds, floating 3D dust sparkles!
        for i, ch in enumerate(CHANS):
            ch.rotation_euler = (math.cos(t * 1.1 + i) * 0.035, t * 0.25 + i * 1.1, math.sin(t * 1.3 + i) * 0.055)
        ROPE_HERO.rotation_euler = (math.sin(t * 1.7) * 0.04, 0.0, 0.0)
        for i, cg in enumerate(P_CLOUDS):
            cg.location = (((-2.8 + i * 2.9 + t * 0.45 + 4.5) % 9.0) - 4.5, 3.6 + (i % 2) * 0.45, -4.5)
        for i, sp in enumerate(SPARKS_LV):
            sp.location = ((i % 7 - 3) * 1.85 + math.sin(t * 0.9 + i) * 0.25,
                           0.75 + ((i * 0.37 + t * 0.22) % 2.8),
                           -1.9 + (i % 4) * 0.95 + math.cos(t * 0.7 + i) * 0.18)
            sp.rotation_euler = (t * 1.5 + i, t * 1.1, i)
            sc = 0.65 + 0.55 * abs(math.sin(t * 2.4 + i))
            sp.scale = (sc, sc, sc)

        # 4. Camera flash shock rings at outro (f1143, f1169, f1195)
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
            sp.rotation_euler = (t * 1.7 + i, t * 1.3, 0)
