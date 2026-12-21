import * as THREE from 'three';
import {
  getColorHex,
  type HeartColorId,
  type HeartMaterialId,
} from '../types/valentime';
import type { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  heartPrimary: THREE.MeshPhysicalMaterial;
  antiqueGold: THREE.MeshPhysicalMaterial;
  roseGold: THREE.MeshPhysicalMaterial;
  pearl: THREE.MeshPhysicalMaterial;
  marbleFloor: THREE.MeshStandardMaterial;
  marbleArch: THREE.MeshStandardMaterial;
  waxSeal: THREE.MeshPhysicalMaterial;
  waxEdge: THREE.MeshStandardMaterial;
  ribbon: THREE.MeshPhysicalMaterial;
  parchment: THREE.MeshStandardMaterial;
  rosePetal: THREE.MeshStandardMaterial;
  flame: THREE.MeshBasicMaterial;
  candleWax: THREE.MeshStandardMaterial;
  updateHeartMaterial: (
    materialId: HeartMaterialId,
    colorId: HeartColorId,
  ) => void;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): MaterialLibrary {
  const heartPrimary = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#9f1734'),
    roughness: 0.72,
    metalness: 0.06,
    sheen: 1.0,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#ff88a6'),
    bumpMap: textures.velvetBump,
    bumpScale: 0.018,
    roughnessMap: textures.velvetRoughness,
    clearcoat: 0,
    envMapIntensity: 1.15,
  });

  const antiqueGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#deb159'),
    metalness: 0.96,
    roughness: 0.2,
    anisotropy: 0.7,
    bumpMap: textures.brushedBump,
    bumpScale: 0.008,
    clearcoat: 0.25,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.55,
  });

  const roseGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d99a84'),
    metalness: 0.94,
    roughness: 0.24,
    bumpMap: textures.brushedBump,
    bumpScale: 0.006,
    envMapIntensity: 1.4,
  });

  const pearl = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f7efe5'),
    metalness: 0.12,
    roughness: 0.14,
    iridescence: 0.9,
    iridescenceIOR: 1.38,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.4,
  });

  const marbleFloor = new THREE.MeshStandardMaterial({
    map: textures.marbleColor,
    bumpMap: textures.marbleBump,
    bumpScale: 0.01,
    roughness: 0.28,
    metalness: 0.18,
    envMapIntensity: 0.9,
  });

  const marbleArch = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#300c18'),
    bumpMap: textures.marbleBump,
    bumpScale: 0.025,
    roughness: 0.56,
    metalness: 0.1,
    envMapIntensity: 0.85,
  });

  const waxSeal = new THREE.MeshPhysicalMaterial({
    map: textures.waxSealColor,
    bumpMap: textures.waxSealBump,
    bumpScale: 0.045,
    roughness: 0.34,
    metalness: 0.12,
    clearcoat: 0.4,
    clearcoatRoughness: 0.28,
  });

  const waxEdge = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9e1431'),
    roughness: 0.48,
    metalness: 0.05,
  });

  const ribbon = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b61c3d'),
    roughness: 0.34,
    metalness: 0.14,
    sheen: 1.0,
    sheenColor: new THREE.Color('#ffbfd0'),
    sheenRoughness: 0.3,
    side: THREE.DoubleSide,
  });

  const parchment = new THREE.MeshStandardMaterial({
    map: textures.parchmentColor,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const rosePetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c8284a'),
    roughness: 0.62,
    metalness: 0.04,
    emissive: new THREE.Color('#3a0612'),
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });

  const flame = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffcf78'),
    transparent: true,
    opacity: 0.92,
  });

  const candleWax = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f0e2cc'),
    roughness: 0.65,
    metalness: 0.0,
    emissive: new THREE.Color('#6b3214'),
    emissiveIntensity: 0.22,
  });

  const updateHeartMaterial = (
    materialId: HeartMaterialId,
    colorId: HeartColorId,
  ) => {
    const baseHex = getColorHex(colorId);
    const baseColor = new THREE.Color(baseHex);
    const sheenTint = baseColor.clone().lerp(new THREE.Color('#fff0ea'), 0.45);

    heartPrimary.color.copy(baseColor);
    heartPrimary.transparent = false;
    heartPrimary.opacity = 1;
    heartPrimary.transmission = 0;
    heartPrimary.thickness = 0;
    heartPrimary.ior = 1.5;
    heartPrimary.anisotropy = 0;
    heartPrimary.iridescence = 0;
    heartPrimary.emissive.set('#000000');
    heartPrimary.emissiveIntensity = 0;
    heartPrimary.bumpMap = null;
    heartPrimary.roughnessMap = null;
    heartPrimary.bumpScale = 0;
    heartPrimary.clearcoat = 0;
    heartPrimary.clearcoatRoughness = 0.1;
    heartPrimary.sheen = 0;
    heartPrimary.envMapIntensity = 1.25;

    switch (materialId) {
      case 'velvet':
        heartPrimary.roughness = 0.72;
        heartPrimary.metalness = 0.05;
        heartPrimary.sheen = 1.0;
        heartPrimary.sheenRoughness = 0.42;
        heartPrimary.sheenColor.copy(sheenTint);
        heartPrimary.bumpMap = textures.velvetBump;
        heartPrimary.bumpScale = 0.018;
        heartPrimary.roughnessMap = textures.velvetRoughness;
        heartPrimary.emissive.copy(baseColor);
        heartPrimary.emissiveIntensity = 0.06;
        break;
      case 'gold':
        heartPrimary.metalness = 0.96;
        heartPrimary.roughness = 0.17;
        heartPrimary.anisotropy = 0.75;
        heartPrimary.bumpMap = textures.brushedBump;
        heartPrimary.bumpScale = 0.008;
        heartPrimary.clearcoat = 0.35;
        heartPrimary.clearcoatRoughness = 0.16;
        heartPrimary.envMapIntensity = 1.7;
        // Blend slightly warmer for pure metallic readability when ivory/obsidian
        if (colorId === 'gold') {
          heartPrimary.color.set('#e0b356');
        }
        break;
      case 'glass':
        heartPrimary.metalness = 0.05;
        heartPrimary.roughness = 0.06;
        heartPrimary.ior = 1.56;
        heartPrimary.clearcoat = 1.0;
        heartPrimary.clearcoatRoughness = 0.04;
        heartPrimary.iridescence = 0.45;
        heartPrimary.iridescenceIOR = 1.3;
        heartPrimary.attenuationColor.copy(baseColor);
        heartPrimary.attenuationDistance = 1.4;
        heartPrimary.envMapIntensity = 1.65;
        if (isSoftwareGl) {
          heartPrimary.transparent = true;
          heartPrimary.opacity = 0.68;
          heartPrimary.transmission = 0;
          heartPrimary.emissive.copy(baseColor);
          heartPrimary.emissiveIntensity = 0.22;
        } else {
          heartPrimary.transmission = 0.86;
          heartPrimary.thickness = 1.4;
        }
        break;
      case 'porcelain':
        heartPrimary.metalness = 0.04;
        heartPrimary.roughness = 0.2;
        heartPrimary.clearcoat = 1.0;
        heartPrimary.clearcoatRoughness = 0.05;
        heartPrimary.bumpMap = textures.marbleBump;
        heartPrimary.bumpScale = 0.006;
        heartPrimary.envMapIntensity = 1.4;
        break;
      case 'satin':
        heartPrimary.metalness = 0.18;
        heartPrimary.roughness = 0.38;
        heartPrimary.sheen = 0.95;
        heartPrimary.sheenRoughness = 0.32;
        heartPrimary.sheenColor.copy(sheenTint);
        heartPrimary.bumpMap = textures.satinBump;
        heartPrimary.bumpScale = 0.036;
        heartPrimary.clearcoat = 0.22;
        heartPrimary.clearcoatRoughness = 0.28;
        break;
    }

    // Subtle accent ribbon color harmony
    ribbon.color.copy(
      colorId === 'ruby' ? new THREE.Color('#c82848') : baseColor,
    );
    ribbon.sheenColor.copy(sheenTint);
    heartPrimary.needsUpdate = true;
  };

  updateHeartMaterial('velvet', 'ruby');

  const allMaterials: THREE.Material[] = [
    heartPrimary,
    antiqueGold,
    roseGold,
    pearl,
    marbleFloor,
    marbleArch,
    waxSeal,
    waxEdge,
    ribbon,
    parchment,
    rosePetal,
    flame,
    candleWax,
  ];

  return {
    heartPrimary,
    antiqueGold,
    roseGold,
    pearl,
    marbleFloor,
    marbleArch,
    waxSeal,
    waxEdge,
    ribbon,
    parchment,
    rosePetal,
    flame,
    candleWax,
    updateHeartMaterial,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
