import React from 'react';
import {Mouth3D} from '../oddball_v5/Mouth3D';
import {OA_COLORS} from '../oddball_v5/materials';
import type {Viseme} from '../oddball_v2/MouthViseme';

export interface JackV7Props {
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
 * V7 Stylized 3D Jack Miller:
 * - Slightly taller & leaner proportions (scale=[0.96, 1.03, 0.96]) distinct from stockier Bobby
 * - Clear visible neck between chin & jacket collar!
 * - Sculpted hands with 4 distinct fingers + thumb (zero mittens!)
 * - Eyebrow clearance fix: hair fringe raised cleanly above cocked right eyebrow so it never clips into hair!
 */
export const JackV7: React.FC<JackV7Props> = ({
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
    <group
      position={[position[0] + weightShiftX, position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[0.96, 1.03, 0.96]}
    >
      <mesh position={[0, 0.008, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 24]} />
        <meshBasicMaterial color="#11151E" transparent opacity={0.44} depthWrite={false} />
      </mesh>

      {/* LEGS & SNEAKERS */}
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
            <cylinderGeometry args={[0.084, 0.070, 0.64, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSlate} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* TORSO & OPEN BLUE JACKET */}
      <group position={[0, 0.76 + breathingY, 0]} rotation={[0, 0, -shrugFollowThrough * 0.03]}>
        <mesh position={[0, 0.30, 0]} scale={[1.04, 1.0, 0.80]} castShadow receiveShadow>
          <capsuleGeometry args={[0.20, 0.36, 10, 20]} />
          <meshStandardMaterial color={OA_COLORS.jackOrange} roughness={0.88} />
        </mesh>

        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.015, shrugFollowThrough * (side === 1 ? 0.025 : 0.01), 0]}>
            <mesh
              position={[side * 0.12, 0.30, 0.015]}
              rotation={[0, 0, side * -0.03]}
              scale={[0.58, 1.0, 0.88]}
              castShadow
              receiveShadow
            >
              <capsuleGeometry args={[0.21, 0.35, 10, 18]} />
              <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
            </mesh>
            <mesh position={[side * 0.095, 0.48, 0.17]} rotation={[0.1, 0, side * 0.25]} castShadow>
              <boxGeometry args={[0.06, 0.15, 0.035]} />
              <meshStandardMaterial color="#0066CC" roughness={0.86} />
            </mesh>
            <mesh position={[side * 0.075, 0.29, 0.185]} castShadow>
              <boxGeometry args={[0.022, 0.52, 0.02]} />
              <meshStandardMaterial color="#D4DCE3" roughness={0.35} metalness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Lowered Collar so the warm skin NECK reads clearly! */}
        <mesh position={[0, 0.54, -0.03]} rotation={[0.24, 0, 0]} scale={[1.06, 0.62, 0.95]} castShadow>
          <torusGeometry args={[0.175, 0.052, 10, 20, Math.PI * 1.4]} />
          <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
        </mesh>

        {/* RIGHT ARM (Open-palm shrug with sculpted fingers + thumb — no mittens!) */}
        <group position={[0.25, 0.51 + shrugFollowThrough * 0.035, 0.01]} rotation={[-0.18 - shrugLift * 0.52, 0, 0.16 + shrugLift * 0.42]}>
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
            <mesh position={[0, -0.24, 0]} castShadow>
              <cylinderGeometry args={[0.066, 0.066, 0.045, 14]} />
              <meshStandardMaterial color="#0066CC" roughness={0.86} />
            </mesh>
            {/* Sculpted Palm + 4 Fingers + Thumb */}
            <group position={[0, -0.29, 0.02]} rotation={[0.25 - shrugLift * 0.65, 0, 0]}>
              <mesh scale={[1.05, 0.85, 0.52]} castShadow>
                <sphereGeometry args={[0.060, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
              {/* 4 Fingers */}
              {[-0.038, -0.013, 0.013, 0.038].map((fx, fi) => (
                <mesh key={fi} position={[fx, -0.062 - (fi === 1 || fi === 2 ? 0.008 : 0), 0.005]} castShadow>
                  <capsuleGeometry args={[0.013, 0.052, 5, 8]} />
                  <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
                </mesh>
              ))}
              {/* Thumb */}
              <mesh position={[0.060, 0.005, 0.015]} rotation={[0, 0, -0.68]} castShadow>
                <capsuleGeometry args={[0.017, 0.052, 5, 8]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* LEFT ARM (Relaxed idle sway w/ sculpted fingers + thumb) */}
        <group position={[-0.25, 0.51, 0.01]} rotation={[-0.08, 0, -0.14 - shrugFollowThrough * 0.05]}>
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
              <mesh scale={[0.88, 0.96, 0.58]} castShadow>
                <sphereGeometry args={[0.058, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
              {[-0.032, -0.011, 0.011, 0.032].map((fx, fi) => (
                <mesh key={fi} position={[fx, -0.058, 0.006]} castShadow>
                  <capsuleGeometry args={[0.012, 0.045, 5, 8]} />
                  <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
                </mesh>
              ))}
              <mesh position={[0.048, 0.008, 0.025]} rotation={[0.2, 0, -0.52]} castShadow>
                <capsuleGeometry args={[0.016, 0.046, 5, 8]} />
                <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === HEAD GROUP (RAISED +0.05m FOR CLEAR VISIBLE NECK + HAIRLINE CLEARANCE ABOVE BROWS!) === */}
        <group position={[0, 0.95, 0]} rotation={[0.02, headTurnY, headTiltZ]}>
          {/* Clearly Visible Neck */}
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.082, 0.22, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
          </mesh>

          <mesh scale={[0.86, 1.08, 0.90]} castShadow receiveShadow>
            <sphereGeometry args={[0.31, 28, 24]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
          </mesh>

          {[-0.270, 0.270].map((ex, idx) => (
            <mesh key={idx} position={[ex, -0.01, -0.01]} scale={[0.55, 0.95, 0.65]} castShadow>
              <sphereGeometry args={[0.064, 14, 12]} />
              <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
            </mesh>
          ))}

          {/* Hair raised slightly (+0.035m) so cocked right eyebrow NEVER clips into bangs! */}
          <group position={[0, 0.185, -0.02]} rotation={[0, 0, hairFollowThrough * 0.05]}>
            <mesh position={[0, 0.04, -0.02]} scale={[1.00, 0.85, 1.02]} castShadow>
              <sphereGeometry args={[0.285, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.60]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            <mesh position={[-0.08, 0.14, 0.06]} rotation={[0.15, -0.2, 0.3]} scale={[1.4, 0.75, 1.1]} castShadow>
              <sphereGeometry args={[0.15, 18, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            <mesh position={[0.09, 0.16, 0.04]} rotation={[0.1, 0.2, -0.25]} scale={[1.35, 0.82, 1.1]} castShadow>
              <sphereGeometry args={[0.155, 18, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            {[-0.245, 0.245].map((tx, i) => (
              <mesh key={i} position={[tx, -0.07, 0.05]} rotation={[0, 0, i === 0 ? 0.18 : -0.18]} scale={[0.45, 1.1, 0.85]} castShadow>
                <capsuleGeometry args={[0.075, 0.14, 6, 12]} />
                <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
              </mesh>
            ))}
            {[-0.12, -0.02, 0.09].map((bx, i) => (
              <mesh key={i} position={[bx, 0.03, 0.21]} rotation={[0.38, (i - 1) * 0.15, -0.35 + i * 0.22]} scale={[1.15, 0.60, 0.70]} castShadow>
                <coneGeometry args={[0.072, 0.15, 10]} />
                <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
              </mesh>
            ))}
          </group>

          {/* Expressive Eyes + Catchlights + Curved Deadpan Half-Lids */}
          {[-0.092, 0.092].map((ex, idx) => (
            <group key={idx} position={[ex + eyeDartX, 0.005, 0.258]}>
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

          {/* Thick Eyebrows clearly BELOW hairline (y=0.075 + 0.048 lift = max 0.123, safely under bangs!) */}
          <mesh position={[-0.095, 0.075, 0.270]} rotation={[0, 0, Math.PI / 2 + 0.04]}>
            <capsuleGeometry args={[0.022, 0.095, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>
          <mesh position={[0.095, 0.078 + rightBrowLift * 0.045, 0.270]} rotation={[0, 0, Math.PI / 2 - 0.04 - rightBrowLift * 0.18]}>
            <capsuleGeometry args={[0.022, 0.098, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>

          <Mouth3D position={[0, -0.14, 0.262]} viseme={viseme} deadpan scale={0.98} />
        </group>
      </group>
    </group>
  );
};
