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
BACK_VIEWS = {'V3L', 'V3R', 'V4'}
VIEW_BUCKET_LIMITS = [22.5, 67.5, 112.5, 157.5, 180.0]
HYSTERESIS_DEG = 5.0
CROSSFADE_FRAMES = 2
ACTOR_VIEW_STATE = {}
IMG_CACHE = {}

def _wrap180(deg):
    d = ((deg + 180.0) % 360.0 + 360.0) % 360.0 - 180.0
    return 180.0 if d == -180.0 else d

def _pick_view_bucket(facing_deg, cam_pos, actor_pos, state=None):
    """CAST_SPEC v2.1 §8.3: rel = wrap180(to_cam - facing) with 5 deg hysteresis."""
    cam_dir = math.degrees(math.atan2(cam_pos[0] - actor_pos[0], cam_pos[2] - actor_pos[2]))
    rel = _wrap180(cam_dir - facing_deg)
    a = abs(rel)
    idx = 4
    for i, lim in enumerate(VIEW_BUCKET_LIMITS):
        if a < lim:
            idx = i
            break
    if state and state.get('bucket') is not None and idx != state['bucket']:
        lower = 0.0 if idx == 0 else VIEW_BUCKET_LIMITS[idx - 1]
        upper = VIEW_BUCKET_LIMITS[idx]
        if abs(a - lower) < HYSTERESIS_DEG or abs(a - upper) < HYSTERESIS_DEG:
            idx = state['bucket']
    if idx in (0, 4):
        return f'V{idx}', idx
    side = 'L' if rel < 0 else 'R'
    return f'V{idx}{side}', idx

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
    # Ricks-safe contrast ratio (bright mean, deep shadows): raise key, cut fill (~15-25% of key).
    sun.data.energy = e_ * 1.35; sun.data.color = col_
    sx = SET_X[setname]; fill.location = (sx, -9, 4)
    fill.data.energy = 42 if setname in ('bakery_plaza', 'stadium_track') else 38
    fill.data.color = (0.82, 0.89, 1.0) if setname in ('bakery_plaza', 'stadium_track') else (0.58, 0.50, 0.96); FXG.location = (sx, 0, 0)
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
        # Multi-view card swap with 5 deg hysteresis + 2-frame crossfade state (CAST_SPEC v2.1 §8.3)
        actor_key = a.get('who') or f'slot_{i}'
        st_v = ACTOR_VIEW_STATE.setdefault(actor_key, {'bucket': None, 'view': None, 'prev_view': None, 'xfade': 0})
        view_bucket = a.get('view')
        if view_bucket is None and 'facing_deg' in a:
            view_bucket, b_idx = _pick_view_bucket(float(a['facing_deg']), C['pos'], (ax, ay, az), st_v)
            if st_v['bucket'] is not None and b_idx != st_v['bucket']:
                st_v['prev_view'] = st_v['view']
                st_v['xfade'] = CROSSFADE_FRAMES
            st_v['bucket'] = b_idx
            st_v['view'] = view_bucket
        if st_v['xfade'] > 0:
            st_v['xfade'] -= 1
        views_map = a.get('viewFiles') or {}
        body_file = views_map.get(view_bucket, a['bodyFile']) if view_bucket else a['bodyFile']
        bi = _load_img(body_file, used)
        slot['b_real'].active_material.node_tree.nodes['IMG'].image = bi
        slot['b_mir'].active_material.node_tree.nodes['IMG'].image = bi

        # Face overlay card placement (12 mm in front of body card -> zero z-fighting!)
        # Always hide face card on back views V3L / V3R / V4.
        show_face = bool(a.get('faceFile')) and (view_bucket not in BACK_VIEWS)
        if show_face:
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
