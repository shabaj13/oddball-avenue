import React from 'react';
import {Mouth3D} from '../oddball_v5/Mouth3D';
import {OA_COLORS} from '../oddball_v5/materials';
import type {Viseme} from '../oddball_v2/MouthViseme';

export interface JackV6Props {
  position: [number, number, number];
  rotationY: number;
  viseme: Viseme;
  blink: boolean;
  halfLidded: number;
  breathingY: number;
  weightShiftX: number;
  headTiltZ: number;
  headTurnY: number;
  eyeDartX: number;
  rightBrowLift: number;
  shrugLift: number;
  shrugFollowThrough: number;
  hairFollowThrough: number;
}

/**
 * Upgraded V6 Stylized 3D Jack Miller:
 * - Sculpted multi-layered hair volume + sideburns + full hairline (NOT a cap with one spike!)
 * - Sculpted jacket collar/lapels, tapered jeans, wrist cuffs, and hands with thumb + fingers
 * - Bigger expressive eyes, curved deadpan half-lids, attached thick brows, and clean rounded lip-sync
 */
export const JackV6: React.FC<JackV6Props> = ({
  position,
  rotationY,
  viseme,
  blink,
  halfLidded,
  breathingY,
  weightShiftX,
  headTiltZ,
  headTurnY,
  eyeDartX,
  rightBrowLift,
  shrugLift,
  shrugFollowThrough,
  hairFollowThrough,
}) => {
  return (
    <group position={[position[0] + weightShiftX, position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Grounded contact shadow directly beneath sneakers */}
      <mesh position={[0, 0.008, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 24]} />
        <meshBasicMaterial color="#11151E" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* === LEGS & SNEAKERS === */}
      {[-0.125, 0.125].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0]}>
          <mesh position={[0, 0.035, 0.055]} castShadow receiveShadow>
            <boxGeometry args={[0.155, 0.07, 0.30]} />
            <meshStandardMaterial color="#F8F8FA" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.092, 0.035]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.095, 0.25]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.08, 0.155]} castShadow>
            <sphereGeometry args={[0.072, 14, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.088, 0.072, 0.64, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSlate} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* === TORSO & OPEN BLUE JACKET (Hip pivot at y=0.76) === */}
      <group position={[0, 0.76 + breathingY, 0]} rotation={[0, 0, -shrugFollowThrough * 0.03]}>
        {/* Inner Bright Orange Crew Tee */}
        <mesh position={[0, 0.31, 0]} scale={[1.04, 1.0, 0.80]} castShadow receiveShadow>
          <capsuleGeometry args={[0.20, 0.37, 10, 20]} />
          <meshStandardMaterial color={OA_COLORS.jackOrange} roughness={0.88} />
        </mesh>

        {/* Left & Right Jacket Panels + Lapels + Silver Zippers */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.015, shrugFollowThrough * (side === 1 ? 0.025 : 0.01), 0]}>
            <mesh
              position={[side * 0.12, 0.31, 0.015]}
              rotation={[0, 0, side * -0.03]}
              scale={[0.58, 1.02, 0.88]}
              castShadow
              receiveShadow
            >
              <capsuleGeometry args={[0.21, 0.36, 10, 18]} />
              <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
            </mesh>
            {/* Jacket lapel fold */}
            <mesh position={[side * 0.095, 0.50, 0.17]} rotation={[0.1, 0, side * 0.25]} castShadow>
              <boxGeometry args={[0.06, 0.16, 0.035]} />
              <meshStandardMaterial color="#0066CC" roughness={0.86} />
            </mesh>
            {/* Silver zipper track */}
            <mesh position={[side * 0.075, 0.30, 0.185]} castShadow>
              <boxGeometry args={[0.022, 0.54, 0.02]} />
              <meshStandardMaterial color="#D4DCE3" roughness={0.35} metalness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Jacket Collar */}
        <mesh position={[0, 0.58, -0.03]} rotation={[0.22, 0, 0]} scale={[1.06, 0.68, 0.95]} castShadow>
          <torusGeometry args={[0.175, 0.058, 10, 20, Math.PI * 1.4]} />
          <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
        </mesh>

        {/* RIGHT ARM (Shrug hand w/ cuff, palm, & sculpted thumb!) */}
        <group position={[0.25, 0.52 + shrugFollowThrough * 0.035, 0.01]} rotation={[-0.18 - shrugLift * 0.52, 0, 0.16 + shrugLift * 0.42]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.24, 8, 14]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.27, 0]} castShadow>
            <sphereGeometry args={[0.069, 12, 10]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          <group position={[0, -0.27, 0]} rotation={[-0.15 - shrugLift * 1.05, 0, 0.05 + shrugLift * 0.35]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.064, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
            </mesh>
            {/* Jacket sleeve cuff */}
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.066, 0.066, 0.045, 14]} />
              <meshStandardMaterial color="#0066CC" roughness={0.86} />
            </mesh>
            {/* Open casual shrug palm + thumb */}
            <group position={[0, -0.29, 0.02]} rotation={[0.25 - shrugLift * 0.65, 0, 0]}>
              <mesh scale={[1.12, 0.90, 0.58]} castShadow>
                <sphereGeometry args={[0.068, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
              <mesh position={[0.058, 0.015, 0.015]} rotation={[0, 0, -0.65]} castShadow>
                <capsuleGeometry args={[0.019, 0.055, 6, 10]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* LEFT ARM (Relaxed idle sway w/ cuff & thumb) */}
        <group position={[-0.25, 0.52, 0.01]} rotation={[-0.08, 0, -0.14 - shrugFollowThrough * 0.05]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.24, 8, 14]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.27, 0]} castShadow>
            <sphereGeometry args={[0.069, 12, 10]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          <group position={[0, -0.27, 0]} rotation={[-0.12, 0, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.064, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
            </mesh>
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.066, 0.066, 0.045, 14]} />
              <meshStandardMaterial color="#0066CC" roughness={0.86} />
            </mesh>
            <group position={[0, -0.29, 0.01]}>
              <mesh scale={[0.92, 1.04, 0.65]} castShadow>
                <sphereGeometry args={[0.066, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
              <mesh position={[0.045, 0.01, 0.03]} rotation={[0.2, 0, -0.5]} castShadow>
                <capsuleGeometry args={[0.018, 0.05, 6, 10]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === HEAD GROUP (TALLER OVAL HEAD, FULL LAYERED SCULPTED HAIR VOLUME, BIGGER EYES) === */}
        <group position={[0, 0.90, 0]} rotation={[0.02, headTurnY, headTiltZ]}>
          <mesh position={[0, -0.27, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.080, 0.17, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
          </mesh>

          <mesh scale={[0.88, 1.08, 0.92]} castShadow receiveShadow>
            <sphereGeometry args={[0.31, 28, 24]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
          </mesh>

          {[-0.275, 0.275].map((ex, idx) => (
            <mesh key={idx} position={[ex, -0.01, -0.01]} scale={[0.55, 0.95, 0.65]} castShadow>
              <sphereGeometry args={[0.064, 14, 12]} />
              <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
            </mesh>
          ))}

          {/* Full Layered Tousled 3D Hair Volume + Sideburns + Bangs (looks like real hair!) */}
          <group position={[0, 0.15, -0.02]} rotation={[0, 0, hairFollowThrough * 0.05]}>
            {/* Thick rounded hair crown */}
            <mesh position={[0, 0.04, -0.02]} scale={[1.02, 0.85, 1.04]} castShadow>
              <sphereGeometry args={[0.29, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            {/* Layered top volume swoops */}
            <mesh position={[-0.08, 0.14, 0.06]} rotation={[0.15, -0.2, 0.3]} scale={[1.4, 0.75, 1.1]} castShadow>
              <sphereGeometry args={[0.15, 18, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            <mesh position={[0.09, 0.16, 0.04]} rotation={[0.1, 0.2, -0.25]} scale={[1.35, 0.82, 1.1]} castShadow>
              <sphereGeometry args={[0.155, 18, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            {/* Side hair locks / hairline at temples */}
            {[-0.25, 0.25].map((tx, i) => (
              <mesh key={i} position={[tx, -0.05, 0.05]} rotation={[0, 0, i === 0 ? 0.18 : -0.18]} scale={[0.45, 1.1, 0.85]} castShadow>
                <capsuleGeometry args={[0.075, 0.14, 6, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
              </mesh>
            ))}
            {/* Swept forehead bangs */}
            {[-0.12, -0.02, 0.09].map((bx, i) => (
              <mesh key={i} position={[bx, 0.02, 0.22]} rotation={[0.42, (i - 1) * 0.15, -0.35 + i * 0.22]} scale={[1.15, 0.65, 0.75]} castShadow>
                <coneGeometry args={[0.078, 0.17, 10]} />
                <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
              </mesh>
            ))}
          </group>

          {/* Bigger Expressive Eyes + Catchlights + Curved Deadpan Half-Lids */}
          {[-0.095, 0.095].map((ex, idx) => (
            <group key={idx} position={[ex + eyeDartX, 0.015, 0.260]}>
              {blink ? (
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.013, 0.075, 4, 8]} />
                  <meshStandardMaterial color="#111111" roughness={0.4} />
                </mesh>
              ) : (
                <>
                  <mesh scale={[0.90, 1.22, 0.58]}>
                    <sphereGeometry args={[0.044, 16, 14]} />
                    <meshStandardMaterial color="#111111" roughness={0.18} />
                  </mesh>
                  <mesh position={[-0.012, 0.012 - halfLidded * 0.010, 0.024]}>
                    <sphereGeometry args={[0.013, 10, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                  {halfLidded > 0.02 && (
                    <mesh
                      position={[0, 0.005, 0.002]}
                      rotation={[halfLidded * 0.35 - 0.1, 0, 0]}
                      scale={[1.02, 1.28, 0.68]}
                    >
                      <sphereGeometry args={[0.046, 16, 12, 0, Math.PI * 2, 0, Math.PI * (0.28 + halfLidded * 0.26)]} />
                      <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
                    </mesh>
                  )}
                </>
              )}
            </group>
          ))}

          {/* Thick Attached Eyebrows (embedded smoothly into brow ridge!) */}
          <mesh position={[-0.098, 0.092, 0.266]} rotation={[0, 0, Math.PI / 2 + 0.04]}>
            <capsuleGeometry args={[0.022, 0.095, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>
          <mesh position={[0.098, 0.096 + rightBrowLift * 0.062, 0.266]} rotation={[0, 0, Math.PI / 2 - 0.04 - rightBrowLift * 0.18]}>
            <capsuleGeometry args={[0.022, 0.098, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>

          {/* Deadpan 3D Mouth */}
          <Mouth3D position={[0, -0.135, 0.265]} viseme={viseme} deadpan scale={0.98} />
        </group>
      </group>
    </group>
  );
};
