import {EP8V2_SOLIDS} from './layout';
import {customCamAt} from './takes';
import {END_REAL} from './timeline';

const totalFrames = Math.ceil(END_REAL * 30);
let hits = 0;

for (let f = 0; f < totalFrames; f++) {
  const c = customCamAt(f / 30);
  for (const s of EP8V2_SOLIDS) {
    if (
      c.p.x > s.min[0] - 0.25 && c.p.x < s.max[0] + 0.25 &&
      c.p.y > s.min[1] - 0.15 && c.p.y < s.max[1] + 0.25 &&
      c.p.z > s.min[2] - 0.25 && c.p.z < s.max[2] + 0.25
    ) {
      console.error(`CAM_SOLID_HIT: f=${f} (${c.p.x.toFixed(2)},${c.p.y.toFixed(2)},${c.p.z.toFixed(2)}) <-> ${s.id}`);
      hits++;
    }
  }
}

console.log(`EP8_V2_COLLISION_CHECK: ${hits} hits across ${totalFrames} frames`);
process.exit(hits > 0 ? 1 : 0);
