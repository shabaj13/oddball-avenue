# Blender stage, part 6 (Oddball v2.3.0): feet-anchor trimmed billboard placement,
# contact-shadow grounding, mirrored wet-floor reflections, clamped ±12° tilt-to-camera (D7).
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def show(o, v):
    o.hide_render = not v
    for c in o.children_recursive: c.hide_render = not v
for o_ in FXG.children_recursive: o_.hide_render = True
NOCEIL = [o for o in S.objects if o.name.startswith('NOCEIL')]
CS = 1.05
IMG_CACHE = {}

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
    # D7: Gentle f-stop so background character cards remain crisp (no glowing blobs)
    D = st.get('dof', {'focus': 6, 'cinf': 0})
    camd.dof.focus_distance = D['focus']
    camd.dof.aperture_fstop = 4.5 if D.get('cinf', 0) > 3 else 6.4

    used = set()
    for i, a in enumerate(st['actors']):
        slot = get_card(i)
        piv, real_o, mir_o, sh_o = slot['piv'], slot['real'], slot['mir'], slot['sh']
        show(piv, True)
        sc = a['s'] * CS
        ax, ay, az = a['x'], a['y'], a['z']
        piv.location = (ax, ay, az)
        # Feet-anchor billboard yaw + clamped ±12° vertical tilt-to-camera (D7)
        dx_c = C['pos'][0] - ax
        dy_c = C['pos'][1] - (ay + 1.1)
        dz_c = C['pos'][2] - az
        dist_xz = max(0.5, math.hypot(dx_c, dz_c))
        yaw = math.atan2(dx_c, dz_c)
        tilt = clamp(math.atan2(dy_c, dist_xz), math.radians(-12.0), math.radians(12.0))
        piv.rotation_euler = (-tilt * 0.25, yaw, 0)

        # Trimmed card bbox metadata (backward compatible with legacy untrimmed frames.json)
        cw = a.get('cardW', 1.35) * sc
        ch = a.get('cardH', 2.25) * sc
        anx = a.get('anchorX', 0.5)
        any_ = a.get('anchorY', 0.975)
        off_x = (0.5 - anx) * cw
        off_y = (any_ - 0.5) * ch

        real_o.location = (off_x, off_y, 0.0)
        real_o.scale = (cw, ch, 1.0)
        # Paired mirrored duplicate below wet floor (negative Y scale for crisp glossy puddle reflection!)
        mir_o.location = (off_x, -off_y - 2.0 * ay, 0.0)
        mir_o.scale = (cw, -ch, 1.0)
        # Contact shadow ellipse stays anchored cleanly on the floor y=0.016 regardless of jump height
        sh_sc = clamp(1.0 - ay * 0.65, 0.45, 1.0)
        sh_o.location = (0.0, 0.016 - ay, 0.0)
        sh_o.scale = (sc * sh_sc, sc * sh_sc, 1.0)

        path = os.path.join(DATA, 'cards', f"c{a['id']}.webp")
        if path not in IMG_CACHE:
            IMG_CACHE[path] = bpy.data.images.load(path, check_existing=True)
        real_o.active_material.node_tree.nodes['IMG'].image = IMG_CACHE[path]
        mir_o.active_material.node_tree.nodes['IMG'].image = IMG_CACHE[path]
        used.add(path)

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
