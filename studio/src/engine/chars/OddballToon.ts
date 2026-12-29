/**
 * Oddball Avenue — Shared 2.5D Toon Cel, Fixed Shine & Constant-Width Ink Outline Shaders
 *
 * Implements:
 *   1. Real-light 2-step cel shadow (`uKeyDir` updated LIVE from the scene's actual DirectionalLight!)
 *   2. Fixed stylized specular shine highlight present on every character in every frame
 *   3. Constant screen-space thickness `#111111` ink outline (torso keeps the same outline from any angle!)
 */
import * as THREE from 'three';

const TOON_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewNormal;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TOON_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uShadowTint;
  uniform vec3 uKeyDir;      // world-space unit vector pointing TOWARD the real key light
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uShine;      // 0..1 fixed cel shine strength
  uniform float uShineSize;  // dot threshold (e.g. 0.885)
  varying vec3 vWorldNormal;
  varying vec3 vViewNormal;
  varying vec2 vUv;

  void main() {
    vec4 tex = uHasMap > 0.5 ? texture2D(uMap, vUv) : vec4(1.0);
    vec3 base = uColor * tex.rgb;

    // 1. Real-light cel shadow following the scene's actual DirectionalLight
    float ndl = dot(normalize(vWorldNormal), normalize(uKeyDir));
    float lit = smoothstep(0.06, 0.24, ndl);
    vec3 shadeCol = mix(base * uShadowTint, base, lit);

    // 2. Fixed view-space cel shine highlight (present on every character in every frame!)
    vec3 vn = normalize(vViewNormal);
    float specDot = dot(vn, normalize(vec3(-0.40, 0.56, 0.72)));
    float shineMask = smoothstep(uShineSize, uShineSize + 0.035, specDot);
    // Subtle crisp upper-left rim sheen for depth pop
    float rimDot = (1.0 - max(0.0, vn.z)) * max(0.0, vn.y * 0.7 - vn.x * 0.5);
    float rimMask = smoothstep(0.46, 0.62, rimDot) * 0.14 * uShine;

    vec3 finalCol = mix(shadeCol, vec3(1.0), shineMask * uShine) + vec3(1.0) * rimMask;
    gl_FragColor = vec4(finalCol, tex.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const OUTLINE_VERT = /* glsl */ `
  uniform float uThickness;  // clip-space uniform outline width (same px regardless of angle/zoom!)
  uniform float uAspect;
  void main() {
    vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec3 vn = normalize(normalMatrix * normal);
    vec2 dir = length(vn.xy) > 0.0001 ? normalize(vn.xy) : vec2(0.0, 1.0);
    clipPos.xy += vec2(dir.x / max(0.25, uAspect), dir.y) * uThickness * clipPos.w;
    gl_Position = clipPos;
  }
`;

const OUTLINE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
  }
`;

const _dummyTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
_dummyTex.needsUpdate = true;

export function createOddballToonMat(opts: {
  color?: string;
  map?: THREE.Texture | null;
  shadowTint?: string;
  shine?: number;
  shineSize?: number;
  keyDir?: THREE.Vector3;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: TOON_VERT,
    fragmentShader: TOON_FRAG,
    uniforms: {
      uColor: {value: new THREE.Color(opts.color ?? '#FFFFFF')},
      uShadowTint: {value: new THREE.Color(opts.shadowTint ?? '#C8D3E4')},
      uKeyDir: {value: (opts.keyDir ?? new THREE.Vector3(-0.52, 0.64, 0.56)).clone().normalize()},
      uMap: {value: opts.map ?? _dummyTex},
      uHasMap: {value: opts.map ? 1.0 : 0.0},
      uShine: {value: opts.shine ?? 0.36},
      uShineSize: {value: opts.shineSize ?? 0.89},
    },
  });
}

export function createInkOutlineMat(thickness = 0.0115, aspect = 9 / 16, color = '#111111'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: OUTLINE_VERT,
    fragmentShader: OUTLINE_FRAG,
    side: THREE.BackSide,
    depthWrite: true,
    uniforms: {
      uThickness: {value: thickness},
      uAspect: {value: aspect},
      uColor: {value: new THREE.Color(color)},
    },
  });
}

/** Finds the dominant active DirectionalLight world direction in the Three.js scene. */
export function findSceneKeyLightDir(scene: THREE.Scene, out: THREE.Vector3): THREE.Vector3 {
  let bestIntensity = -1;
  let found = false;
  scene.traverse((obj) => {
    const dl = obj as THREE.DirectionalLight;
    if (dl.isDirectionalLight && dl.intensity > bestIntensity) {
      bestIntensity = dl.intensity;
      out.copy(dl.position);
      if (out.lengthSq() > 0.0001) {
        out.normalize();
        found = true;
      }
    }
  });
  if (!found) out.set(-0.52, 0.64, 0.56).normalize();
  return out;
}
