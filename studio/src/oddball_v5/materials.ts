import * as THREE from 'three';

/**
 * Shared 3D stylized cartoon material helpers + palette locks for Oddball Avenue V5 (Approach A: Full 3D).
 */
export const OA_COLORS = {
  bobbySkin: '#F6DFC9',
  jackSkin: '#F8E5D2',
  ink: '#111111',
  bobbyRed: '#E62E2D',
  bobbyRedDark: '#B81C1C',
  bobbyCap: '#F27D16',
  bobbyJeans: '#2F353B',
  bobbyCuff: '#6D7A8A',
  bobbyHair: '#4A3528',
  jackBlue: '#0077E6',
  jackOrange: '#FF6B00',
  jackSlate: '#3B4248',
  jackHair: '#4A3525',
  richiePurple: '#6A28C6',
  richieGold: '#F2B705',
};

export function useToonyCloth(hex: string, roughness = 0.84) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness,
    metalness: 0.03,
  });
}
