import React from 'react';
import {Mouth3D} from './Mouth3D';
import {OA_COLORS} from './materials';
import type {Viseme} from '../oddball_v2/MouthViseme';

export interface Jack3DProps {
  position: [number, number, number];
  rotationY: number;
  viseme: Viseme;
  blink: boolean;
  halfLidded: number; // 0..1 for deadpan upper eyelids
  breathingY: number;
  weightShiftX: number;
  headTiltZ: number;
  headTurnY: number;
  eyeDartX: number;
  rightBrowLift: number;
  shrugLift: number; // 0..1
  shrugFollowThrough: number; // delayed shoulder/jacket settle
  hairFollowThrough: number;
}

/**
 * Full 3D Stylized Toon/Pixar-like Jack Miller (CHAR-01):
 * - Distinct taller tapered-oval head, taller tousled brown hair tufts, slimmer build
 * - Matte open bright blue zip-up jacket over bright orange crew tee, silver zippers, dark slate jeans
 * - Deadpan half-lidded eyes + eye catchlights + thick expressive brows + follow-through shrug
 */
export const Jack3D: React.FC<Jack3DProps> = ({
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
          {/* Unrolled straight dark slate jeans */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.078, 0.072, 0.64, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSlate} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* === TORSO & OPEN BLUE JACKET (Hip pivot at y=0.76) === */}
      <group position={[0, 0.76 + breathingY, 0]} rotation={[0, 0, -shrugFollowThrough * 0.035]}>
        {/* Inner Bright Orange Crew-Neck Tee */}
        <mesh position={[0, 0.31, 0]} scale={[1.04, 1.0, 0.80]} castShadow receiveShadow>
          <capsuleGeometry args={[0.20, 0.37, 10, 20]} />
          <meshStandardMaterial color={OA_COLORS.jackOrange} roughness={0.88} />
        </mesh>

        {/* Left & Right Open Bright Blue Jacket Panels + Silver Zippers */}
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
            {/* Silver zipper track */}
            <mesh position={[side * 0.075, 0.30, 0.185]} castShadow>
              <boxGeometry args={[0.022, 0.56, 0.02]} />
              <meshStandardMaterial color="#D4DCE3" roughness={0.35} metalness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Jacket Collar */}
        <mesh position={[0, 0.57, -0.03]} rotation={[0.22, 0, 0]} scale={[1.06, 0.65, 0.95]} castShadow>
          <torusGeometry args={[0.175, 0.055, 10, 20, Math.PI * 1.4]} />
          <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
        </mesh>

        {/* RIGHT ARM (Viewer's left in front view — executes deadpan open-palm shrug!) */}
        <group position={[0.25, 0.52 + shrugFollowThrough * 0.035, 0.01]} rotation={[-0.18 - shrugLift * 0.52, 0, 0.16 + shrugLift * 0.42]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.24, 8, 14]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          {/* Seamless elbow joint sphere */}
          <mesh position={[0, -0.27, 0]} castShadow>
            <sphereGeometry args={[0.069, 12, 10]} />
            <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
          </mesh>
          <group position={[0, -0.27, 0]} rotation={[-0.15 - shrugLift * 1.05, 0, 0.05 + shrugLift * 0.35]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.064, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.jackBlue} roughness={0.84} />
            </mesh>
            {/* Open casual shrug palm */}
            <mesh position={[0, -0.28, 0.02]} rotation={[0.25 - shrugLift * 0.65, 0, 0]} scale={[1.15, 0.85, 0.65]} castShadow>
              <sphereGeometry args={[0.072, 14, 12]} />
              <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* LEFT ARM (Relaxed idle sway) */}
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
            <mesh position={[0, -0.28, 0.01]} scale={[0.95, 1.05, 0.72]} castShadow>
              <sphereGeometry args={[0.068, 14, 12]} />
              <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* === HEAD GROUP (TALLER OVAL TAPERED SILHOUETTE + HAIR OVERLAP) === */}
        <group position={[0, 0.90, 0]} rotation={[0.02, headTurnY, headTiltZ]}>
          {/* Slim neck */}
          <mesh position={[0, -0.27, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.075, 0.17, 16]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
          </mesh>

          {/* Taller narrower geometric-oval head */}
          <mesh scale={[0.88, 1.08, 0.92]} castShadow receiveShadow>
            <sphereGeometry args={[0.31, 28, 24]} />
            <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
          </mesh>

          {/* Ears */}
          {[-0.275, 0.275].map((ex, idx) => (
            <mesh key={idx} position={[ex, -0.01, -0.01]} scale={[0.55, 0.95, 0.65]} castShadow>
              <sphereGeometry args={[0.064, 14, 12]} />
              <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.65} />
            </mesh>
          ))}

          {/* Sculpted Tousled Dark Brown 3D Hair Volume + Follow-Through Tuft */}
          <group position={[0, 0.13, -0.03]} rotation={[0, 0, hairFollowThrough * 0.06]}>
            <mesh scale={[0.95, 0.78, 0.98]} castShadow>
              <sphereGeometry args={[0.295, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            {/* Front side-swept fringe bangs */}
            <mesh position={[-0.08, 0.04, 0.23]} rotation={[0.35, -0.2, -0.45]} scale={[1.2, 0.65, 0.7]} castShadow>
              <coneGeometry args={[0.075, 0.18, 10]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            <mesh position={[0.09, 0.06, 0.22]} rotation={[0.3, 0.2, 0.35]} scale={[1.1, 0.65, 0.7]} castShadow>
              <coneGeometry args={[0.068, 0.16, 10]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
            {/* Crown tuft */}
            <mesh position={[0.08, 0.23, 0.02]} rotation={[-0.15, 0, -0.35]} castShadow>
              <coneGeometry args={[0.065, 0.16, 10]} />
              <meshStandardMaterial color={OA_COLORS.jackHair} roughness={0.82} />
            </mesh>
          </group>

          {/* Eyes + Eye Darts + Catchlights + Curved Deadpan Half-Lids */}
          {[-0.095, 0.095].map((ex, idx) => (
            <group key={idx} position={[ex + eyeDartX, 0.015, 0.265]}>
              {blink ? (
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.011, 0.065, 4, 8]} />
                  <meshStandardMaterial color="#111111" roughness={0.4} />
                </mesh>
              ) : (
                <>
                  <mesh scale={[0.85, 1.15, 0.55]}>
                    <sphereGeometry args={[0.036, 16, 14]} />
                    <meshStandardMaterial color="#111111" roughness={0.18} />
                  </mesh>
                  <mesh position={[-0.010, 0.010 - halfLidded * 0.008, 0.020]}>
                    <sphereGeometry args={[0.010, 10, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                  {/* Curved skin-colored upper eyelid cap for natural deadpan half-lid */}
                  {halfLidded > 0.02 && (
                    <mesh
                      position={[0, 0.004, 0.002]}
                      rotation={[halfLidded * 0.35 - 0.1, 0, 0]}
                      scale={[0.98, 1.24, 0.66]}
                    >
                      <sphereGeometry args={[0.0385, 16, 12, 0, Math.PI * 2, 0, Math.PI * (0.28 + halfLidded * 0.26)]} />
                      <meshStandardMaterial color={OA_COLORS.jackSkin} roughness={0.62} />
                    </mesh>
                  )}
                </>
              )}
            </group>
          ))}

          {/* Thick Expressive Eyebrows (Left stays flat/low, Right cocks high & arched in Beat 2/3!) */}
          <mesh position={[-0.10, 0.088, 0.275]} rotation={[0, 0, Math.PI / 2 + 0.04]}>
            <capsuleGeometry args={[0.019, 0.088, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>
          <mesh position={[0.10, 0.092 + rightBrowLift * 0.062, 0.275]} rotation={[0, 0, Math.PI / 2 - 0.04 - rightBrowLift * 0.18]}>
            <capsuleGeometry args={[0.019, 0.092, 6, 10]} />
            <meshStandardMaterial color="#111111" roughness={0.65} />
          </mesh>

          {/* Deadpan 3D Mouth (flat/slight smirk, rounded vowels during "Yeah, that tracks.") */}
          <Mouth3D position={[0, -0.135, 0.265]} viseme={viseme} deadpan scale={0.95} />
        </group>
      </group>
    </group>
  );
};
