import React from 'react';
import {Mouth3D} from './Mouth3D';
import {OA_COLORS} from './materials';
import type {Viseme} from '../oddball_v2/MouthViseme';

export interface Bobby3DProps {
  position: [number, number, number];
  rotationY: number;
  viseme: Viseme;
  blink: boolean;
  bounceY: number;
  squashY: number;
  torsoLeanX: number;
  headForwardZ: number;
  pointArmRaise: number;
  fistPump: number;
  stringSway: number;
  angerShakeX: number;
}

/**
 * Full 3D Stylized Toon/Pixar-like Bobby Brown (CHAR-02):
 * - Stockier rounded-square jaw head, backwards orange cap + dark brown hair tuft
 * - Matte red pullover hoodie with sculpted collar hood, kangaroo pocket & swaying drawstrings
 * - Dark rolled-cuff jeans + red-and-white 3D sneakers
 */
export const Bobby3D: React.FC<Bobby3DProps> = ({
  position,
  rotationY,
  viseme,
  blink,
  bounceY,
  squashY,
  torsoLeanX,
  headForwardZ,
  pointArmRaise,
  fistPump,
  stringSway,
  angerShakeX,
}) => {
  const squashXZ = 1 / Math.sqrt(Math.max(0.84, squashY));

  return (
    <group position={[position[0] + angerShakeX, position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Grounded contact shadow helper + real shadow-casting mesh hierarchy */}
      <group position={[0, bounceY, 0]} scale={[squashXZ, squashY, squashXZ]}>
        {/* === LEGS & SNEAKERS (Total height ~0.78m) === */}
        {[-0.13, 0.13].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            {/* Sneaker sole */}
            <mesh position={[0, 0.035, 0.055]} castShadow receiveShadow>
              <boxGeometry args={[0.16, 0.07, 0.30]} />
              <meshStandardMaterial color="#F8F8FA" roughness={0.55} />
            </mesh>
            {/* Red sneaker upper */}
            <mesh position={[0, 0.095, 0.035]} castShadow receiveShadow>
              <boxGeometry args={[0.15, 0.10, 0.25]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.65} />
            </mesh>
            {/* White toe cap */}
            <mesh position={[0, 0.082, 0.155]} castShadow>
              <sphereGeometry args={[0.074, 14, 12]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
            </mesh>
            {/* Jeans leg */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.082, 0.074, 0.60, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbyJeans} roughness={0.85} />
            </mesh>
            {/* Rolled ankle cuff */}
            <mesh position={[0, 0.17, 0]} castShadow>
              <cylinderGeometry args={[0.084, 0.084, 0.08, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbyCuff} roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* === TORSO & HOODIE (Hip pivot at y=0.73) === */}
        <group position={[0, 0.73, 0]} rotation={[torsoLeanX, 0, 0]}>
          {/* Matte Red Hoodie Torso */}
          <mesh position={[0, 0.31, 0]} scale={[1.15, 1.0, 0.88]} castShadow receiveShadow>
            <capsuleGeometry args={[0.23, 0.34, 10, 20]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
          </mesh>
          {/* Ribbed waistband hem */}
          <mesh position={[0, 0.07, 0]} scale={[1.14, 1.0, 0.88]} castShadow>
            <cylinderGeometry args={[0.23, 0.22, 0.09, 20]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.9} />
          </mesh>
          {/* Kangaroo front pocket */}
          <mesh position={[0, 0.20, 0.18]} scale={[1.15, 0.85, 0.45]} castShadow>
            <boxGeometry args={[0.28, 0.19, 0.10]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRedDark} roughness={0.88} />
          </mesh>
          {/* Resting hood collar behind neck */}
          <mesh position={[0, 0.56, -0.05]} rotation={[0.25, 0, 0]} scale={[1.15, 0.72, 1.05]} castShadow>
            <torusGeometry args={[0.19, 0.075, 12, 24]} />
            <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
          </mesh>

          {/* Swaying 3D White Drawstrings */}
          {[-0.065, 0.065].map((sx, idx) => (
            <group key={idx} position={[sx, 0.52, 0.19]} rotation={[0.18, 0, stringSway * (idx === 0 ? 1 : 1.15)]}>
              <mesh position={[0, -0.13, 0]} castShadow>
                <capsuleGeometry args={[0.015, 0.22, 6, 10]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
              </mesh>
            </group>
          ))}

          {/* RIGHT ARM — BIG ANGRY POINT TOWARD CROOKED CAR */}
          <group position={[-0.28, 0.51, 0.02]} rotation={[-0.95 - pointArmRaise * 0.35, -0.25, 0.22]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[-0.35, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.065, 0.20, 8, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
              </mesh>
              {/* Pointing hand + index finger */}
              <group position={[0, -0.27, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.072, 14, 12]} />
                  <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
                </mesh>
                <mesh position={[0, -0.10, 0.02]} rotation={[0.2, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.024, 0.11, 6, 10]} />
                  <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
                </mesh>
              </group>
            </group>
          </group>

          {/* LEFT ARM — CLENCHED FIST PUMPING */}
          <group position={[0.28, 0.51, 0.02]} rotation={[-0.35 - fistPump * 0.45, 0, -0.28 - fistPump * 0.15]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 8, 14]} />
              <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[-0.55 - fistPump * 0.3, 0, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <capsuleGeometry args={[0.065, 0.20, 8, 14]} />
                <meshStandardMaterial color={OA_COLORS.bobbyRed} roughness={0.88} />
              </mesh>
              {/* Clenched 3D fist */}
              <mesh position={[0, -0.27, 0.02]} scale={[1.05, 1.0, 1.15]} castShadow>
                <sphereGeometry args={[0.078, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
              </mesh>
            </group>
          </group>

          {/* === HEAD GROUP (STOCKIER SQUARE-ROUND JAW, PUSHED FORWARD!) === */}
          <group position={[0, 0.87, headForwardZ]}>
            {/* Thick neck */}
            <mesh position={[0, -0.25, -headForwardZ * 0.4]} castShadow>
              <cylinderGeometry args={[0.085, 0.095, 0.16, 16]} />
              <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.65} />
            </mesh>

            {/* Broad squarish-round 3D head */}
            <mesh scale={[1.08, 0.94, 0.98]} castShadow receiveShadow>
              <sphereGeometry args={[0.31, 28, 24]} />
              <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.62} />
            </mesh>

            {/* Ears */}
            {[-0.33, 0.33].map((ex, idx) => (
              <mesh key={idx} position={[ex, -0.02, -0.02]} scale={[0.6, 0.95, 0.7]} castShadow>
                <sphereGeometry args={[0.068, 14, 12]} />
                <meshStandardMaterial color={OA_COLORS.bobbySkin} roughness={0.65} />
              </mesh>
            ))}

            {/* Dark brown sideburns */}
            {[-0.30, 0.30].map((sx, idx) => (
              <mesh key={idx} position={[sx, 0.03, 0.03]} scale={[0.4, 0.9, 0.7]} castShadow>
                <boxGeometry args={[0.07, 0.12, 0.10]} />
                <meshStandardMaterial color={OA_COLORS.bobbyHair} roughness={0.85} />
              </mesh>
            ))}

            {/* Backwards Bright Orange Baseball Cap */}
            <group position={[0, 0.08, -0.02]} rotation={[-0.12, 0, 0]}>
              <mesh scale={[1.08, 0.86, 1.04]} castShadow>
                <sphereGeometry args={[0.305, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={OA_COLORS.bobbyCap} roughness={0.72} />
              </mesh>
              {/* Top button */}
              <mesh position={[0, 0.27, 0]} castShadow>
                <sphereGeometry args={[0.032, 12, 10]} />
                <meshStandardMaterial color={OA_COLORS.bobbyCap} roughness={0.7} />
              </mesh>
              {/* Rear cap brim pointing backward! */}
              <mesh position={[0, 0.03, -0.34]} rotation={[0.18, 0, 0]} scale={[1.05, 0.14, 1.25]} castShadow>
                <cylinderGeometry args={[0.20, 0.22, 0.18, 20]} />
                <meshStandardMaterial color="#D9620F" roughness={0.72} />
              </mesh>
              {/* Snapback strap + fuller spiky hair tuft at front */}
              <mesh position={[0, 0.045, 0.295]} castShadow>
                <boxGeometry args={[0.20, 0.046, 0.032]} />
                <meshStandardMaterial color="#D9620F" roughness={0.72} />
              </mesh>
              {[-0.048, 0.0, 0.052].map((hx, i) => (
                <mesh key={i} position={[hx, 0.11 + (i === 1 ? 0.028 : 0), 0.275]} rotation={[-0.15, (i - 1) * 0.22, (i - 1) * -0.28]} castShadow>
                  <coneGeometry args={[0.044, 0.125, 10]} />
                  <meshStandardMaterial color={OA_COLORS.bobbyHair} roughness={0.85} />
                </mesh>
              ))}
            </group>

            {/* Curved Deadpan Half-Lids + Eye Catchlights OR Blink */}
            {[-0.105, 0.105].map((ex, idx) => (
              <group key={idx} position={[ex, 0.005, 0.285]}>
                {blink ? (
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.012, 0.07, 4, 8]} />
                    <meshStandardMaterial color="#111111" roughness={0.4} />
                  </mesh>
                ) : (
                  <>
                    <mesh scale={[0.88, 1.25, 0.55]}>
                      <sphereGeometry args={[0.042, 16, 14]} />
                      <meshStandardMaterial color="#111111" roughness={0.18} />
                    </mesh>
                    {/* Eye catchlight highlight */}
                    <mesh position={[-0.012, 0.018, 0.022]}>
                      <sphereGeometry args={[0.012, 10, 8]} />
                      <meshBasicMaterial color="#FFFFFF" />
                    </mesh>
                  </>
                )}
              </group>
            ))}

            {/* Heavy Thick V-Furrowed Eyebrows (Rotated horizontal by Math.PI / 2!) */}
            <mesh position={[-0.11, 0.088, 0.295]} rotation={[0, 0, Math.PI / 2 - 0.34]}>
              <capsuleGeometry args={[0.022, 0.095, 6, 10]} />
              <meshStandardMaterial color="#111111" roughness={0.65} />
            </mesh>
            <mesh position={[0.11, 0.088, 0.295]} rotation={[0, 0, Math.PI / 2 + 0.34]}>
              <capsuleGeometry args={[0.022, 0.095, 6, 10]} />
              <meshStandardMaterial color="#111111" roughness={0.65} />
            </mesh>

            {/* Sculpted 3D Lip-Sync Mouth */}
            <Mouth3D position={[0, -0.14, 0.29]} viseme={viseme} frown scale={1.12} />
          </group>
        </group>
      </group>
    </group>
  );
};
