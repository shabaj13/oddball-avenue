import React from 'react';
import {Mouth3D} from '../oddball_v5/Mouth3D';
import {OA_COLORS} from '../oddball_v5/materials';
import type {Viseme} from '../oddball_v2/MouthViseme';

export interface BobbyV6Props {
  position: [number, number, number];
  rotationY: number;
  viseme: Viseme;
  blink: boolean;
  bounceY: number;
  squashY: number;
  torsoLeanX: number;
  headForwardZ: number;
  pointArmWave: number;
  fistPump: number;
  stringSway: number;
  angerShakeX: number;
}

/**
 * Upgraded V6 Stylized 3D Bobby Brown:
 * - Sculpted backwards orange cap with prominent rear visor + front snapback cutout + hair spikes
 * - Big readable horizontal/down-right pointing arm with wrist cuff, sculpted palm & extended index finger + thumb
 * - Larger expressive eyes, thick attached V-brows, head-forward anger posture, raised shoulders, and leg/shoe shadows
 */
export const BobbyV6: React.FC<BobbyV6Props> = ({
  position,
  rotationY,
  viseme,
  blink,
  bounceY,
  squashY,
  torsoLeanX,
  headForwardZ,
  pointArmWave,
  fistPump,
  stringSway,
  angerShakeX,
}) => {
  const squashXZ = 1 / Math.sqrt(Math.max(0.84, squashY));

  return (
    <group position={[position[0] + angerShakeX, position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Grounded contact shadow directly beneath sneakers */}
      <mesh position={[0, 0.008, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.36, 24]} />
        <meshBasicMaterial color="#11151E" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      <group position={[0, bounceY, 0]} scale={[squashXZ, squashY, squashXZ]}>
        {/* === LEGS & SNEAKERS === */}
        {[-0.13, 0.13].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.035, 0.055]} castShadow receiveShadow>
              <boxGeometry args={[0.16, 0.07, 0.30]} />
              <meshStandardMaterial color="#F8F8FA" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.095, 0.035]} castShadow receiveShadow>
              <boxGeometry args={[0.15, 0.10, 0.25]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.082, 0.155]} castShadow>
              <sphereGeometry args={[0.074, 14, 12]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
            </mesh>
            {/* Sculpted Jeans w/ subtle knee taper */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.092, 0.076, 0.60, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbyJeans} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.17, 0]} castShadow>
              <cylinderGeometry args={[0.086, 0.086, 0.08, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbyCuff} roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* === TORSO & HOODIE (Hip pivot at y=0.73) === */}
        <group position={[0, 0.73, 0]} rotation={[torsoLeanX, 0, 0]}>
          <mesh position={[0, 0.32, 0]} scale={[1.16, 1.0, 0.90]} castShadow receiveShadow>
            <capsuleGeometry args={[0.23, 0.34, 10, 20]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.07, 0]} scale={[1.15, 1.0, 0.90]} castShadow>
            <cylinderGeometry args={[0.23, 0.22, 0.09, 20]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.20, 0.18]} scale={[1.15, 0.85, 0.45]} castShadow>
            <boxGeometry args={[0.28, 0.19, 0.10]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.88} />
          </mesh>
          {/* Hood collar (shoulders hunched UP slightly in anger!) */}
          <mesh position={[0, 0.57, -0.05]} rotation={[0.25, 0, 0]} scale={[1.16, 0.74, 1.05]} castShadow>
            <torusGeometry args={[0.19, 0.078, 12, 24]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
          </mesh>

          {/* Swaying 3D White Drawstrings */}
          {[-0.065, 0.065].map((sx, idx) => (
            <group key={idx} position={[sx, 0.53, 0.195]} rotation={[0.20, 0, stringSway * (idx === 0 ? 1 : 1.15)]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.015, 0.22, 6, 10]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
              </mesh>
            </group>
          ))}

          {/* BIG READABLE POINTING ARM (Extended wide out & forward straight at the crooked car!) */}
          <group position={[-0.29, 0.54, 0.04]} rotation={[-1.18 - pointArmWave * 0.24, 0.0, 0.38]}>
            {/* Shoulder & Upper Arm */}
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.076, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.28, 0]} castShadow>
              <sphereGeometry args={[0.074, 12, 10]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            {/* Forearm + Wrist Cuff + Pointing Hand w/ Thumb & Extended Index Finger */}
            <group position={[0, -0.28, 0]} rotation={[-0.12 - pointArmWave * 0.12, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.066, 0.20, 8, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.23, 0]} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.045, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.9} />
              </mesh>
              <group position={[0, -0.28, 0]}>
                <mesh scale={[0.95, 0.9, 0.72]} castShadow>
                  <sphereGeometry args={[0.068, 14, 12]} />
                  <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
                </mesh>
                {/* Pointing index finger */}
                <mesh position={[0, -0.11, 0.015]} rotation={[0.15, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.022, 0.12, 6, 10]} />
                  <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
                </mesh>
                {/* Thumb */}
                <mesh position={[0.05, -0.02, 0.035]} rotation={[0.2, 0, -0.55]} castShadow>
                  <capsuleGeometry args={[0.020, 0.06, 6, 10]} />
                  <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
                </mesh>
              </group>
            </group>
          </group>

          {/* LEFT ARM — CLENCHED FIST PUMPING */}
          <group position={[0.29, 0.54, 0.02]} rotation={[-0.38 - fistPump * 0.45, 0, -0.34 - fistPump * 0.15]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.28, 0]} castShadow>
              <sphereGeometry args={[0.072, 12, 10]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[-0.55 - fistPump * 0.3, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.065, 0.20, 8, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.23, 0]} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.045, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.28, 0.02]} scale={[1.05, 1.0, 1.15]} castShadow>
                <sphereGeometry args={[0.076, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
              </mesh>
            </group>
          </group>

          {/* === HEAD GROUP (STOCKY JAW, CLEAR BACKWARDS CAP, BIGGER EYES & THICK ATTACHED BROWS) === */}
          <group position={[0, 0.87, headForwardZ]}>
            <mesh position={[0, -0.25, -headForwardZ * 0.4]} castShadow>
              <cylinderGeometry args={[0.088, 0.098, 0.16, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.65} />
            </mesh>

            {/* Stockier Squarish-Round Head */}
            <mesh scale={[1.08, 0.94, 0.98]} castShadow receiveShadow>
              <sphereGeometry args={[0.31, 28, 24]} />
              <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
            </mesh>

            {[-0.33, 0.33].map((ex, idx) => (
              <mesh key={idx} position={[ex, -0.02, -0.02]} scale={[0.6, 0.95, 0.7]} castShadow>
                <sphereGeometry args={[0.068, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.65} />
              </mesh>
            ))}

            {[-0.30, 0.30].map((sx, idx) => (
              <mesh key={idx} position={[sx, 0.03, 0.03]} scale={[0.4, 0.9, 0.7]} castShadow>
                <boxGeometry args={[0.07, 0.12, 0.10]} />
                <meshStandardMaterial color={OA_COLORS.bobbyHair} roughness={0.85} />
              </mesh>
            ))}

            {/* Unmistakable Backwards Orange Baseball Cap (LONG rear brim + front snapback cutout + hair spikes!) */}
            <group position={[0, 0.09, -0.02]} rotation={[-0.10, 0, 0]}>
              <mesh scale={[1.10, 0.88, 1.06]} castShadow>
                <sphereGeometry args={[0.305, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
                <meshStandardMaterial color={OA_COLORS.bobbyCap} roughness={0.70} />
              </mesh>
              <mesh position={[0, 0.275, 0]} castShadow>
                <sphereGeometry args={[0.034, 12, 10]} />
                <meshStandardMaterial color="#D9620F" roughness={0.7} />
              </mesh>
              {/* Long distinctive rear cap brim sticking out behind head! */}
              <mesh position={[0, 0.02, -0.39]} rotation={[0.14, 0, 0]} scale={[1.05, 0.12, 1.45]} castShadow>
                <cylinderGeometry args={[0.21, 0.24, 0.18, 20]} />
                <meshStandardMaterial color="#D9620F" roughness={0.72} />
              </mesh>
              {/* Snapback strap + semicircular dark forehead cutout + spiky hair tuft */}
              <mesh position={[0, 0.04, 0.295]} castShadow>
                <boxGeometry args={[0.21, 0.048, 0.035]} />
                <meshStandardMaterial color="#B84B0A" roughness={0.72} />
              </mesh>
              {[-0.055, 0.0, 0.055].map((hx, i) => (
                <mesh key={i} position={[hx, 0.115 + (i === 1 ? 0.03 : 0), 0.278]} rotation={[-0.15, (i - 1) * 0.22, (i - 1) * -0.28]} castShadow>
                  <coneGeometry args={[0.046, 0.13, 10]} />
                  <meshStandardMaterial color={OA_COLORS.bobbyHair} roughness={0.85} />
                </mesh>
              ))}
            </group>

            {/* Bigger Expressive Fiery Eyes + Catchlights */}
            {[-0.105, 0.105].map((ex, idx) => (
              <group key={idx} position={[ex, 0.005, 0.282]}>
                {blink ? (
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.014, 0.08, 4, 8]} />
                    <meshStandardMaterial color="#111111" roughness={0.4} />
                  </mesh>
                ) : (
                  <>
                    <mesh scale={[0.92, 1.28, 0.58]}>
                      <sphereGeometry args={[0.050, 16, 14]} />
                      <meshStandardMaterial color="#111111" roughness={0.18} />
                    </mesh>
                    <mesh position={[-0.015, 0.022, 0.026]}>
                      <sphereGeometry args={[0.015, 10, 8]} />
                      <meshBasicMaterial color="#FFFFFF" />
                    </mesh>
                  </>
                )}
              </group>
            ))}

            {/* Thick Attached V-Furrowed Eyebrows */}
            <mesh position={[-0.11, 0.092, 0.278]} rotation={[0, 0, Math.PI / 2 - 0.34]}>
              <capsuleGeometry args={[0.024, 0.10, 6, 10]} />
              <meshStandardMaterial color="#111111" roughness={0.65} />
            </mesh>
            <mesh position={[0.11, 0.092, 0.278]} rotation={[0, 0, Math.PI / 2 + 0.34]}>
              <capsuleGeometry args={[0.024, 0.10, 6, 10]} />
              <meshStandardMaterial color="#111111" roughness={0.65} />
            </mesh>

            {/* Big Expressive Lip-Sync Mouth */}
            <Mouth3D position={[0, -0.14, 0.29]} viseme={viseme} frown scale={1.18} />
          </group>
        </group>
      </group>
    </group>
  );
};
