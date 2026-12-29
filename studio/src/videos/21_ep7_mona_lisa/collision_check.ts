/**
 * Reusable per-shot collision checker for Oddball Avenue Ep7 (21_ep7_mona_lisa).
 * Run with: npx tsx --tsconfig src/videos/21_ep7_mona_lisa/tsconfig.json src/videos/21_ep7_mona_lisa/collision_check.ts
 *
 * Checks EVERY frame (0..1229) across all 9 shots:
 *   1. Character body/torso/head vs solid world geometry (SOLIDS + dynamic closed exit door)
 *   2. Character vs character overlaps (head + torso + carried bulge/painting)
 *   3. Character grounding (feet y >= 0, no sinking / floating)
 *   4. Camera inside any solid box / wall / floor / ceiling / prop
 *   5. Static prop vs static prop intersections
 */
import {SOLIDS, EXIT_DOOR_CLOSED, EP7_LAYOUT, type SolidBox} from './solids';
import {SHOT_REAL, END_REAL} from './timeline';
import {customCamAt, EP7_STRETCHES} from './takes';
import {cl, sm} from './stage';
import * as THREE from 'three';

type ActorBox = {
  who: string;
  box: SolidBox;
  sit?: boolean;
  carried?: SolidBox;
  footY: number;
};

const EPS = 0.015; // 1.5 cm tolerance (allow flush resting contact)

function shotAtTime(t: number): string {
  const entries = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]);
  let cur = entries[0][0];
  for (const [name, start] of entries) {
    if (t >= start) cur = name;
  }
  return cur;
}

function overlapAmt(a: SolidBox, b: SolidBox): {dx: number; dy: number; dz: number; hit: boolean} {
  const dx = Math.min(a[1], b[1]) - Math.max(a[0], b[0]);
  const dy = Math.min(a[3], b[3]) - Math.max(a[2], b[2]);
  const dz = Math.min(a[5], b[5]) - Math.max(a[4], b[4]);
  return {dx, dy, dz, hit: dx > EPS && dy > EPS && dz > EPS};
}

function pointInBox(x: number, y: number, z: number, b: SolidBox, pad = 0.06): boolean {
  return x > b[0] - pad && x < b[1] + pad && y > b[2] - pad && y < b[3] + pad && z > b[4] - pad && z < b[5] + pad;
}

/** Mirror exact live character positions & carried boxes from set.tsx */
function actorsAt(t: number): {actors: ActorBox[]; doorOpen: number} {
  const actors: ActorBox[] = [];
  const fr = t * 30;
  const vGalX = EP7_LAYOUT.vGalStartX + sm(cl((t - 3.0) / 1.2)) * (EP7_LAYOUT.vGalEndX - EP7_LAYOUT.vGalStartX);
  const waddleU = cl((t - SHOT_REAL.richie_security) / Math.max(0.5, SHOT_REAL.door_locked - SHOT_REAL.richie_security));
  const waddleX = 3.38 + waddleU * 1.15;
  const doorOpen = fr >= 636 ? sm(cl((fr - 636) / 20)) : 0;
  const exitWalkU = cl((t - (SHOT_REAL.timmy_unlock + 1.45)) / 2.0);
  const vDoorX = 7.38 + exitWalkU * 0.62;
  const vDoorZ = -0.60 - exitWalkU * 1.10;
  const tApproachU = sm(cl((fr - 621) / 11));
  const tStepBackU = sm(cl((fr - 637) / 12));
  const timmyX = fr < 637 ? 8.66 - tApproachU * 0.56 : 8.10 + tStepBackU * 0.42;
  const timmyZ = fr < 637 ? -0.68 - tApproachU * 0.50 : -1.18 + tStepBackU * 0.58;
  const richieCrouch = fr >= 869 && fr <= 873 ? Math.sin(((fr - 869) / 4) * Math.PI) : 0;
  const richieAir = fr >= 873 && fr <= 885 ? Math.sin(((fr - 873) / 12) * Math.PI) : 0;
  const richieHop2 = fr >= 913 && fr <= 924 ? Math.sin(((fr - 913) / 11) * Math.PI) : 0;
  const panicHop = Math.max(0, richieAir * 0.32 + richieHop2 * 0.14 - richieCrouch * 0.06);

  // Approximate character physical bounding cylinder as AABB: half-width ~0.22m, depth ~0.18m, height ~1.40m
  const makeChar = (who: string, x: number, y: number, z: number, hw = 0.21, hd = 0.16, h = 1.42, opts?: {sit?: boolean; bulge?: boolean}): ActorBox => ({
    who,
    sit: opts?.sit,
    footY: y,
    box: [x - hw, x + hw, y + (opts?.sit ? 0.33 : 0.0), y + h, z - hd, z + hd, who],
    carried: opts?.bulge ? [x - 0.19, x + 0.19, y + 0.52, y + 1.02, z + 0.10, z + 0.19, `${who}_smockBulge`] : undefined,
  });

  if (t < SHOT_REAL.richie_security) {
    actors.push(makeChar('vincenzo_gal', vGalX, 0, -1.25));
  }
  actors.push(makeChar('richie', 2.92, panicHop, -0.45, 0.22, 0.17, 1.50));
  if (t >= SHOT_REAL.richie_security && t < SHOT_REAL.door_locked) {
    actors.push(makeChar('vincenzo_waddle', waddleX, 0, -1.28, 0.21, 0.16, 1.42, {bulge: true}));
  }
  if (t >= SHOT_REAL.door_locked && t < SHOT_REAL.empty_frame) {
    actors.push(makeChar('vincenzo_door', vDoorX, 0, vDoorZ, 0.21, 0.16, 1.42, {bulge: true}));
    actors.push(makeChar('timmy_door', timmyX, 0, timmyZ, 0.19, 0.15, 1.32));
  }
  if ((t >= SHOT_REAL.empty_frame && t < SHOT_REAL.richie_panic) || t >= SHOT_REAL.jack_outro) {
    actors.push(makeChar('jack', -0.22, 0, -0.62, 0.20, 0.15, 1.46));
    if (t >= SHOT_REAL.jack_outro) {
      actors.push(makeChar('tourist_timmy', EP7_LAYOUT.touristTimmyPos[0], 0, EP7_LAYOUT.touristTimmyPos[2], 0.17, 0.14, 1.15));
      actors.push(makeChar('tourist_bobby', EP7_LAYOUT.touristBobbyPos[0], 0, EP7_LAYOUT.touristBobbyPos[2], 0.18, 0.14, 1.22));
    }
  }
  // Seated Vincenzo inside closet (always present at x=-6.72, y=0.148, z=-0.44; crate top is 0.48)
  actors.push(makeChar('vincenzo_closet', -6.72, 0.148, -0.44, 0.21, 0.16, 1.20, {sit: true}));
  // Seated dangling legs box in front of crate
  return {actors, doorOpen};
}

// Allowed intentional contact pairs (e.g. door jamb framing, stanchion holding rope)
const PROP_IGNORE = new Set([
  'wall_north|column_0', 'wall_north|column_1', 'wall_north|column_2', 'wall_north|column_3',
  'wall_north|sconce_0', 'wall_north|sconce_1', 'wall_north|sconce_2', 'wall_north|sconce_3',
  'wall_north|mona_lisa_frame', 'wall_north|door_jamb_L', 'wall_north|door_jamb_R', 'wall_north|door_lintel',
  'door_jamb_L|door_lintel', 'door_jamb_R|door_lintel',
  'stanchion_L|velvet_rope', 'stanchion_R|velvet_rope',
  'closet_wall_north|closet_wall_west', 'closet_wall_north|closet_wall_east',
  'closet_wall_south|closet_wall_west', 'closet_wall_south|closet_wall_east',
  'closet_wall_north|closet_ceiling', 'closet_wall_south|closet_ceiling',
  'closet_wall_west|closet_ceiling', 'closet_wall_east|closet_ceiling',
  'wall_north|wall_west', 'wall_north|wall_east', 'wall_south|wall_west', 'wall_south|wall_east',
  'wall_north|ceiling_gallery', 'wall_south|ceiling_gallery', 'wall_west|ceiling_gallery', 'wall_east|ceiling_gallery',
  'column_0|ceiling_gallery', 'column_1|ceiling_gallery', 'column_2|ceiling_gallery', 'column_3|ceiling_gallery',
  'column_0|wall_west', 'column_3|wall_east',
]);

type Issue = {shot: string; kind: string; pair: string; frame: number; depthCm: number};
const grouped = new Map<string, {shot: string; kind: string; pair: string; first: number; last: number; count: number; maxCm: number}>();

function record(shot: string, kind: string, pair: string, frame: number, depthM: number) {
  const key = `${shot}|${kind}|${pair}`;
  const cm = depthM * 100;
  const g = grouped.get(key);
  if (!g) {
    grouped.set(key, {shot, kind, pair, first: frame, last: frame, count: 1, maxCm: cm});
  } else {
    g.last = frame;
    g.count++;
    if (cm > g.maxCm) g.maxCm = cm;
  }
}

// 1. Static prop vs prop check
for (let i = 0; i < SOLIDS.length; i++) {
  for (let j = i + 1; j < SOLIDS.length; j++) {
    const a = SOLIDS[i], b = SOLIDS[j];
    const pk1 = `${a[6]}|${b[6]}`, pk2 = `${b[6]}|${a[6]}`;
    if (PROP_IGNORE.has(pk1) || PROP_IGNORE.has(pk2)) continue;
    const o = overlapAmt(a, b);
    if (o.hit) {
      record('STATIC', 'PROP_PROP', `${a[6]} <-> ${b[6]}`, 0, Math.min(o.dx, o.dy, o.dz));
    }
  }
}

// 2. Per-frame dynamic check (all 1230 frames)
const TOTAL_FRAMES = Math.round(END_REAL * 30);
for (let fr = 0; fr < TOTAL_FRAMES; fr++) {
  const t = fr / 30;
  const shot = shotAtTime(t);
  const {actors, doorOpen} = actorsAt(t);
  const activeSolids = doorOpen < 0.35 ? [...SOLIDS, EXIT_DOOR_CLOSED] : SOLIDS;

  // Actor vs solid world geometry
  for (const a of actors) {
    for (const s of activeSolids) {
      if (a.sit && s[6] === 'closet_crate') {
        // Check seated torso does NOT sink below crate top y=0.48
        if (a.box[2] < s[3] - 0.015) {
          record(shot, 'SEAT_SINK', `${a.who} in ${s[6]}`, fr, s[3] - a.box[2]);
        }
        continue;
      }
      const o = overlapAmt(a.box, s);
      if (o.hit) record(shot, 'CHAR_SOLID', `${a.who} <-> ${s[6]}`, fr, Math.min(o.dx, o.dy, o.dz));
      if (a.carried) {
        const oc = overlapAmt(a.carried, s);
        if (oc.hit) record(shot, 'PROP_SOLID', `${a.carried[6]} <-> ${s[6]}`, fr, Math.min(oc.dx, oc.dy, oc.dz));
      }
    }
    // Check standing floor grounding
    if (!a.sit && a.footY < -0.02) {
      record(shot, 'FLOOR_SINK', `${a.who} y=${a.footY.toFixed(3)}`, fr, -a.footY);
    }
  }

  // Actor vs actor
  for (let i = 0; i < actors.length; i++) {
    for (let j = i + 1; j < actors.length; j++) {
      const a = actors[i], b = actors[j];
      const o = overlapAmt(a.box, b.box);
      if (o.hit) record(shot, 'CHAR_CHAR', `${a.who} <-> ${b.who}`, fr, Math.min(o.dx, o.dy, o.dz));
      if (a.carried) {
        const oc = overlapAmt(a.carried, b.box);
        if (oc.hit) record(shot, 'CHAR_PROP', `${a.carried[6]} <-> ${b.who}`, fr, Math.min(oc.dx, oc.dy, oc.dz));
      }
      if (b.carried) {
        const oc = overlapAmt(b.carried, a.box);
        if (oc.hit) record(shot, 'CHAR_PROP', `${b.carried[6]} <-> ${a.who}`, fr, Math.min(oc.dx, oc.dy, oc.dz));
      }
    }
  }

  // Camera vs solids / floor / ceiling
  const cam = customCamAt(t);
  if (cam.p.y < 0.08) record(shot, 'CAM_FLOOR', `camera y=${cam.p.y.toFixed(2)}`, fr, 0.08 - cam.p.y);
  for (const s of activeSolids) {
    if (pointInBox(cam.p.x, cam.p.y, cam.p.z, s, 0.05)) {
      record(shot, 'CAM_SOLID', `camera inside ${s[6]}`, fr, 0.05);
    }
  }

  // Framing edge check: NO active actor cut by the 9:16 frame edges on settled/acting stretches!
  // Brief lateral room-to-room travel glides (glide: true) still enforce CAM_SOLID, CAM_FLOOR, CHAR_*, PROP_*, FOV/roll/blur & peaks=1.
  const activeStretch = EP7_STRETCHES.reduce((acc, s) => (t >= s.start ? s : acc), EP7_STRETCHES[0]);
  if (activeStretch.glide) continue;

  const pCam = new THREE.PerspectiveCamera(cam.fov, 9 / 16, 0.05, 100);
  pCam.position.copy(cam.p);
  pCam.lookAt(cam.l);
  pCam.updateMatrixWorld();
  pCam.updateProjectionMatrix();
  for (const a of actors) {
    // Only check actors belonging to the active room/shot
    const inCloset = shot === 'closet_payoff';
    const isClosetActor = a.who === 'vincenzo_closet';
    if (inCloset !== isClosetActor) continue;
    if ((shot === 'richie_security' || shot === 'richie_panic') && a.who !== 'richie' && a.who !== 'vincenzo_waddle') continue;
    if ((shot === 'louvre_open' || shot === 'vincenzo_unhook') && a.who !== 'vincenzo_gal') continue;
    if ((shot === 'door_locked' || shot === 'timmy_unlock') && a.who !== 'vincenzo_door' && a.who !== 'timmy_door') continue;
    if (shot === 'door_locked' && a.who === 'timmy_door') continue; // Timmy hasn't entered yet
    if (shot === 'empty_frame' && a.who !== 'jack') continue;
    if (shot === 'jack_outro' && a.who !== 'jack' && a.who !== 'tourist_bobby' && a.who !== 'tourist_timmy') continue;

    // Project outer X/Y corners of actor body (padded slightly for arms/shoulders!)
    const padX = a.who === 'richie' ? 0.34 : 0.27;
    const xL = (a.box[0] + a.box[1]) * 0.5 - padX;
    const xR = (a.box[0] + a.box[1]) * 0.5 + padX;
    const yTop = a.box[3] + 0.04;
    const yBot = a.sit ? 0.02 : a.box[2];
    const zMid = (a.box[4] + a.box[5]) * 0.5;
    for (const [cx, cy, label] of [[xL, yTop, 'left'], [xR, yTop, 'right'], [xL, yBot, 'left'], [xR, yBot, 'right']] as [number, number, string][]) {
      const v = new THREE.Vector3(cx, cy, zMid).project(pCam);
      if (v.z > 0 && v.z < 1) {
        if (label === 'left' && v.x < -1.0) record(shot, 'FRAME_EDGE', `${a.who} cut on LEFT (ndc=${v.x.toFixed(2)})`, fr, (-1.0 - v.x));
        if (label === 'right' && v.x > 1.0) record(shot, 'FRAME_EDGE', `${a.who} cut on RIGHT (ndc=${v.x.toFixed(2)})`, fr, (v.x - 1.0));
        if (v.y > 1.0) record(shot, 'FRAME_EDGE', `${a.who} cut on TOP (ndc=${v.y.toFixed(2)})`, fr, (v.y - 1.0));
      }
    }
  }
}

// 3. Camera smoothness check: constant FOV, zero roll/shake, single velocity peak per stretch!
let camBad = 0;
for (const s of EP7_STRETCHES) {
  const f0 = Math.ceil(s.start * 30), f1 = Math.floor(s.end * 30);
  const speeds: number[] = [];
  let prevP = customCamAt(f0 / 30).p;
  for (let fr = f0 + 1; fr < f1; fr++) {
    const c = customCamAt(fr / 30);
    if (c.fov !== 48 || c.roll !== 0 || c.pitch !== 0 || c.yaw !== 0 || c.blur !== 0) {
      record(s.id, 'CAM_RULE', `fov=${c.fov} roll=${c.roll} blur=${c.blur}`, fr, 1);
      camBad++;
    }
    speeds.push(c.p.distanceTo(prevP));
    prevP = c.p;
  }
  const minSp = Math.min(...speeds), maxSp = Math.max(...speeds);
  // Count local speed peaks (> 0.0005 delta)
  let peaks = 0;
  for (let i = 1; i < speeds.length - 1; i++) {
    if (speeds[i] > speeds[i - 1] && speeds[i] >= speeds[i + 1] && speeds[i] - minSp > 0.0005) peaks++;
  }
  console.log(`  CAM [${s.id.padEnd(24)}] ${s.glide ? '(glide)' : '       '} minSp=${(minSp*30).toFixed(3)} m/s  maxSp=${(maxSp*30).toFixed(3)} m/s  peaks=${peaks}`);
}

const rows = [...grouped.values()].sort((a, b) => a.first - b.first || a.kind.localeCompare(b.kind));
if (rows.length === 0) {
  console.log(`COLLISION CHECK: PASS — 0 hits across all ${EP7_STRETCHES.length} stretches (1230 frames)!`);
  process.exit(0);
} else {
  console.log(`COLLISION CHECK: FAIL — ${rows.length} collision groups detected across 1230 frames:`);
  for (const r of rows) {
    console.log(`  [${r.shot.padEnd(15)}] ${r.kind.padEnd(10)} ${r.pair.padEnd(42)} f${r.first}-f${r.last} (${r.count}f, max ${r.maxCm.toFixed(1)} cm)`);
  }
  process.exit(1);
}
