import * as THREE from 'three';
import type {
  HeartCharmId,
  HeartFrameId,
} from '../types/valentime';
import type { MaterialLibrary } from './materials';
import type { ProceduralTextureSet } from './textures';

export interface HeartRig {
  root: THREE.Group;
  heartMesh: THREE.Mesh;
  frames: Record<Exclude<HeartFrameId, 'none'>, THREE.Group>;
  charms: Record<HeartCharmId, THREE.Group>;
  pearlOrbitGroup: THREE.Group;
  wingsLeft: THREE.Group;
  wingsRight: THREE.Group;
  setFrame: (frame: HeartFrameId) => void;
  setCharms: (activeCharms: HeartCharmId[]) => void;
  dispose: () => void;
}

export interface PetalParticle {
  basePos: THREE.Vector3;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  rotSpeed: THREE.Vector3;
  phase: number;
  scale: number;
}

export interface StoryWorld {
  group: THREE.Group;
  portals: THREE.Group[];
  letterGroup: THREE.Group;
  candleFlames: THREE.Mesh[];
  petalMesh: THREE.InstancedMesh;
  petals: PetalParticle[];
  dustPoints: THREE.Points;
  contactShadowMesh: THREE.Mesh;
  dispose: () => void;
}

function heartOutline(t: number, scale = 0.068): { x: number; y: number } {
  const s = Math.sin(t);
  const x = 16 * s * s * s * scale;
  const y =
    (13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)) *
      scale +
    0.14;
  return { x, y };
}

export function createSculptedHeartGeometry(
  phiSegments = 48,
  thetaSegments = 80,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cx = 0;
  const cy = 0.06;
  const halfDepth = 0.54;

  for (let p = 0; p <= phiSegments; p += 1) {
    const phi = (p / phiSegments) * Math.PI;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);

    for (let tIdx = 0; tIdx <= thetaSegments; tIdx += 1) {
      const t = (tIdx / thetaSegments) * Math.PI * 2;
      const edge = heartOutline(t, 0.072);

      // Gentle plump fullness toward upper lobes, sleek taper at bottom point
      const heightNorm = Math.max(0, Math.min(1, (edge.y + 1.1) / 2.1));
      const fullness = 0.72 + 0.34 * Math.pow(heightNorm, 0.65);

      const x = cx + sinP * (edge.x - cx);
      const y = cy + sinP * (edge.y - cy);
      // Slight rounded pillow curve so the silhouette is voluptuous and sculpted
      const profileZ = Math.sign(cosP) * Math.pow(Math.abs(cosP), 0.78);
      const z = profileZ * halfDepth * fullness;

      positions.push(x, y, z);

      // Clean planar front/back UV mapping so velvet/satin/marble maps read crisply
      const u = (x / 2.35) + 0.5;
      const v = (y / 2.35) + 0.5;
      uvs.push(u, v);
    }
  }

  const stride = thetaSegments + 1;
  for (let p = 0; p < phiSegments; p += 1) {
    for (let tIdx = 0; tIdx < thetaSegments; tIdx += 1) {
      const a = p * stride + tIdx;
      const b = (p + 1) * stride + tIdx;
      const c = (p + 1) * stride + (tIdx + 1);
      const d = p * stride + (tIdx + 1);

      // Verified outward-facing winding order for both front and back hemispheres
      indices.push(a, c, b);
      indices.push(a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createHeartCurvePoints(
  scale: number,
  segments = 80,
  z = 0,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i += 1) {
    const t = (i / segments) * Math.PI * 2;
    const p = heartOutline(t, scale);
    pts.push(new THREE.Vector3(p.x, p.y, z));
  }
  return pts;
}

function createRomanArchFrame(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Outer arch curve spanning smoothly over the sculpted heart
  const archPts: THREE.Vector3[] = [
    new THREE.Vector3(-1.58, -1.28, 0),
    new THREE.Vector3(-1.58, 0.22, 0),
  ];
  const archSegs = 36;
  for (let i = 0; i <= archSegs; i += 1) {
    const a = Math.PI - (i / archSegs) * Math.PI;
    archPts.push(new THREE.Vector3(Math.cos(a) * 1.58, 0.22 + Math.sin(a) * 1.52, 0));
  }
  archPts.push(new THREE.Vector3(1.58, -1.28, 0));

  const outerCurve = new THREE.CatmullRomCurve3(archPts);
  const outerTube = new THREE.Mesh(
    new THREE.TubeGeometry(outerCurve, 96, 0.088, 16, false),
    materials.antiqueGold,
  );
  outerTube.castShadow = true;
  group.add(outerTube);

  // Delicate inner double-rim ring
  const innerPts: THREE.Vector3[] = [
    new THREE.Vector3(-1.42, -1.24, 0),
    new THREE.Vector3(-1.42, 0.22, 0),
  ];
  for (let i = 0; i <= archSegs; i += 1) {
    const a = Math.PI - (i / archSegs) * Math.PI;
    innerPts.push(new THREE.Vector3(Math.cos(a) * 1.42, 0.22 + Math.sin(a) * 1.36, 0));
  }
  innerPts.push(new THREE.Vector3(1.42, -1.24, 0));

  const innerCurve = new THREE.CatmullRomCurve3(innerPts);
  const innerTube = new THREE.Mesh(
    new THREE.TubeGeometry(innerCurve, 84, 0.028, 12, false),
    materials.roseGold,
  );
  group.add(innerTube);

  // Twin base plinths & capitals
  const baseGeo = new THREE.BoxGeometry(0.42, 0.14, 0.28);
  const capGeo = new THREE.BoxGeometry(0.32, 0.09, 0.22);
  [-1.58, 1.58].forEach((x) => {
    const base = new THREE.Mesh(baseGeo, materials.antiqueGold);
    base.position.set(x, -1.34, 0);
    group.add(base);

    const lowerBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16),
      materials.roseGold,
    );
    lowerBar.position.set(x, -1.22, 0);
    group.add(lowerBar);

    const cap = new THREE.Mesh(capGeo, materials.antiqueGold);
    cap.position.set(x, 0.22, 0);
    group.add(cap);
  });

  // Base horizontal threshold step linking pillars
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(3.62, 0.075, 0.22),
    materials.antiqueGold,
  );
  threshold.position.set(0, -1.42, 0);
  group.add(threshold);

  // Crown finial keystone with pearl cabochon
  const crown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 1),
    materials.antiqueGold,
  );
  crown.scale.set(1.15, 1.3, 0.6);
  crown.position.set(0, 1.84, 0);
  group.add(crown);

  const crownPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 20, 20),
    materials.pearl,
  );
  crownPearl.position.set(0, 1.72, 0.09);
  group.add(crownPearl);

  // Small gilded pearl accents along arch
  const archBeadGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const archBeads = new THREE.InstancedMesh(archBeadGeo, materials.pearl, 19);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 19; i += 1) {
    const a = Math.PI - (i / 18) * Math.PI;
    dummy.position.set(Math.cos(a) * 1.5, 0.22 + Math.sin(a) * 1.44, 0.075);
    dummy.scale.setScalar(i === 9 ? 1.35 : 0.9);
    dummy.updateMatrix();
    archBeads.setMatrixAt(i, dummy.matrix);
  }
  archBeads.instanceMatrix.needsUpdate = true;
  archBeads.computeBoundingSphere();
  group.add(archBeads);

  return group;
}

function createHaloFrame(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Concentric double golden heart halo
  const outerPts = createHeartCurvePoints(0.096, 84, 0);
  const outerCurve = new THREE.CatmullRomCurve3(outerPts, true);
  const outerHalo = new THREE.Mesh(
    new THREE.TubeGeometry(outerCurve, 120, 0.055, 14, true),
    materials.antiqueGold,
  );
  outerHalo.position.y = -0.06;
  group.add(outerHalo);

  const innerPts = createHeartCurvePoints(0.087, 80, 0);
  const innerCurve = new THREE.CatmullRomCurve3(innerPts, true);
  const innerHalo = new THREE.Mesh(
    new THREE.TubeGeometry(innerCurve, 112, 0.02, 10, true),
    materials.roseGold,
  );
  innerHalo.position.y = -0.06;
  group.add(innerHalo);

  // Instanced pearl beads around the halo curve
  const pearlCount = 36;
  const beadGeo = new THREE.SphereGeometry(0.048, 12, 12);
  const beads = new THREE.InstancedMesh(beadGeo, materials.pearl, pearlCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pearlCount; i += 1) {
    const t = (i / pearlCount) * Math.PI * 2;
    const p = heartOutline(t, 0.0915);
    dummy.position.set(p.x, p.y - 0.06, 0.04);
    dummy.scale.setScalar(i % 2 === 0 ? 1.05 : 0.78);
    dummy.updateMatrix();
    beads.setMatrixAt(i, dummy.matrix);
  }
  beads.instanceMatrix.needsUpdate = true;
  beads.computeBoundingSphere();
  group.add(beads);

  // Subtle solar starburst rays above the cleft
  const rayGeo = new THREE.ConeGeometry(0.026, 0.34, 6);
  for (let i = -2; i <= 2; i += 1) {
    const ray = new THREE.Mesh(rayGeo, materials.antiqueGold);
    const angle = i * 0.24;
    ray.position.set(Math.sin(angle) * 0.28, 0.92 + Math.cos(angle) * 0.14, 0);
    ray.rotation.z = -angle;
    ray.scale.y = i === 0 ? 1.4 : 1.0 - Math.abs(i) * 0.14;
    group.add(ray);
  }

  return group;
}

function createLaurelFrame(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.11, 0.16, 0, 0.36);
  leafShape.quadraticCurveTo(-0.11, 0.16, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  leafGeo.center();

  [-1, 1].forEach((side) => {
    const branchPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i += 1) {
      const f = i / 14;
      const angle = -Math.PI * 0.48 + f * Math.PI * 1.12;
      const rx = 1.56 + Math.sin(f * Math.PI) * 0.14;
      const ry = 1.48;
      branchPts.push(
        new THREE.Vector3(
          side * Math.cos(angle) * rx * 0.95,
          Math.sin(angle) * ry + 0.05,
          Math.sin(f * Math.PI) * 0.08,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(branchPts);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.026, 8, false),
      materials.roseGold,
    );
    group.add(stem);

    for (let i = 1; i <= 11; i += 1) {
      const u = i / 12;
      const pt = curve.getPoint(u);
      const tangent = curve.getTangent(u);
      const baseAngle = Math.atan2(tangent.y, tangent.x);

      [-1, 1].forEach((innerOuter) => {
        const leaf = new THREE.Mesh(
          leafGeo,
          i % 2 === 0 ? materials.antiqueGold : materials.roseGold,
        );
        leaf.position.copy(pt);
        leaf.position.z += innerOuter * 0.035;
        const leafScale = 0.72 + Math.sin(u * Math.PI) * 0.45;
        leaf.scale.set(leafScale, leafScale, leafScale);
        leaf.rotation.z =
          baseAngle - Math.PI * 0.5 + innerOuter * side * 0.58;
        leaf.rotation.x = innerOuter * 0.25;
        group.add(leaf);
      });
    }
  });

  // Small ribbon tie clasp uniting the bottom of the laurel branches
  const clasp = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.032, 10, 24),
    materials.antiqueGold,
  );
  clasp.position.set(0, -1.42, 0.04);
  clasp.rotation.x = 0.3;
  group.add(clasp);

  return group;
}

function createWaxSealCharm(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.31, 0.065, 32),
    [materials.waxEdge, materials.waxSeal, materials.waxEdge],
  );
  disc.rotation.x = Math.PI * 0.5;
  group.add(disc);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.285, 0.035, 10, 32),
    materials.waxEdge,
  );
  rim.position.z = 0.02;
  group.add(rim);

  group.position.set(0.56, -0.34, 0.36);
  group.rotation.set(0.14, 0.28, -0.2);
  return group;
}

function createCupidArrowCharm(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 3.35, 12),
    materials.antiqueGold,
  );
  shaft.rotation.z = Math.PI * 0.5;
  group.add(shaft);

  // Faceted heart-style arrowhead
  const tipGeo = new THREE.ConeGeometry(0.13, 0.32, 4);
  const tip = new THREE.Mesh(tipGeo, materials.antiqueGold);
  tip.rotation.z = -Math.PI * 0.5;
  tip.scale.set(1, 1, 0.45);
  tip.position.set(1.76, 0, 0);
  group.add(tip);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.016, 8, 16),
    materials.roseGold,
  );
  collar.rotation.y = Math.PI * 0.5;
  collar.position.set(1.56, 0, 0);
  group.add(collar);

  // Sculpted feather fletching
  const vaneShape = new THREE.Shape();
  vaneShape.moveTo(0, 0);
  vaneShape.lineTo(-0.34, 0.14);
  vaneShape.lineTo(-0.56, 0.09);
  vaneShape.lineTo(-0.42, 0);
  vaneShape.closePath();
  const vaneGeo = new THREE.ExtrudeGeometry(vaneShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  for (let i = 0; i < 3; i += 1) {
    const vane = new THREE.Mesh(vaneGeo, materials.roseGold);
    vane.position.set(-1.26, 0, 0);
    vane.rotation.x = (i / 3) * Math.PI * 2;
    group.add(vane);
  }

  group.rotation.set(0.08, -0.18, 0.58);
  group.position.set(0, 0.06, -0.02);
  return group;
}

function createPearlOrbitCharm(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.56, 0.012, 8, 84),
    materials.antiqueGold,
  );
  ring.rotation.x = Math.PI * 0.5;
  group.add(ring);

  const count = 18;
  const pearlGeo = new THREE.SphereGeometry(0.062, 16, 16);
  const pearls = new THREE.InstancedMesh(pearlGeo, materials.pearl, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    dummy.position.set(
      Math.cos(a) * 1.56,
      Math.sin(a * 2) * 0.06,
      Math.sin(a) * 1.56,
    );
    dummy.scale.setScalar(i % 3 === 0 ? 1.25 : 0.85);
    dummy.updateMatrix();
    pearls.setMatrixAt(i, dummy.matrix);
  }
  pearls.instanceMatrix.needsUpdate = true;
  pearls.computeBoundingSphere();
  group.add(pearls);

  group.rotation.set(0.32, 0.1, -0.24);
  return group;
}

function createRibbonCharm(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Flowing diagonal ribbon sash across lower heart + trailing tails
  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.82, 0.34),
    new THREE.Vector3(-0.58, -1.04, 0.44),
    new THREE.Vector3(-1.05, -1.42, 0.25),
    new THREE.Vector3(-1.26, -1.86, 0.05),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, -0.82, 0.34),
    new THREE.Vector3(0.56, -1.06, 0.44),
    new THREE.Vector3(1.02, -1.44, 0.24),
    new THREE.Vector3(1.22, -1.82, 0.04),
  ]);
  [curveL, curveR].forEach((c) => {
    const tail = new THREE.Mesh(
      new THREE.TubeGeometry(c, 32, 0.065, 8, false),
      materials.ribbon,
    );
    tail.scale.set(1, 1, 0.35);
    group.add(tail);
  });

  // Sculpted bow loops hugging the lower apex
  const loopGeo = new THREE.TorusGeometry(0.24, 0.06, 12, 28);
  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(loopGeo, materials.ribbon);
    loop.position.set(side * 0.26, -0.8, 0.36);
    loop.scale.set(1.25, 0.72, 0.55);
    loop.rotation.set(0.22, side * 0.4, side * -0.22);
    group.add(loop);
  });

  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    materials.antiqueGold,
  );
  knot.scale.set(1.15, 0.9, 0.85);
  knot.position.set(0, -0.82, 0.41);
  group.add(knot);

  // Delicate wrapping back band
  const sashPts = createHeartCurvePoints(0.074, 40, -0.02).filter(
    (p) => p.y < -0.1,
  );
  if (sashPts.length > 3) {
    const arc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, 0.14, 0.04),
      new THREE.Vector3(-0.55, -0.52, 0.38),
      new THREE.Vector3(0, -0.82, 0.36),
      new THREE.Vector3(0.55, -0.52, 0.38),
      new THREE.Vector3(1.05, 0.14, 0.04),
    ]);
    const band = new THREE.Mesh(
      new THREE.TubeGeometry(arc, 44, 0.042, 8, false),
      materials.ribbon,
    );
    band.scale.set(1, 1, 0.55);
    group.add(band);
  }

  return group;
}

function createWingSide(
  side: 1 | -1,
  materials: MaterialLibrary,
): THREE.Group {
  const wing = new THREE.Group();
  const featherShape = new THREE.Shape();
  featherShape.moveTo(0, 0);
  featherShape.quadraticCurveTo(0.45, 0.18, 0.95, 0.04);
  featherShape.quadraticCurveTo(0.45, -0.14, 0, -0.06);
  featherShape.closePath();

  const featherGeo = new THREE.ExtrudeGeometry(featherShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });

  const featherCount = 6;
  for (let i = 0; i < featherCount; i += 1) {
    const f = new THREE.Mesh(
      featherGeo,
      i % 2 === 0 ? materials.antiqueGold : materials.roseGold,
    );
    const scaleX = 1.32 - i * 0.13;
    const scaleY = 1.15 - i * 0.08;
    f.scale.set(side * scaleX, scaleY, 1);
    f.position.set(side * 0.08, 0.18 - i * 0.14, -i * 0.025);
    f.rotation.z = side * (0.48 - i * 0.18);
    f.rotation.y = side * -0.18;
    wing.add(f);
  }

  wing.position.set(side * 0.88, 0.22, -0.22);
  return wing;
}

function createKeyholeCharm(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.042, 12, 32),
    materials.antiqueGold,
  );
  bezel.scale.set(0.92, 1.16, 1);
  group.add(bezel);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.24, 0.04, 28),
    materials.antiqueGold,
  );
  plate.rotation.x = Math.PI * 0.5;
  plate.scale.set(0.92, 1.16, 1);
  plate.position.z = -0.02;
  group.add(plate);

  // Deep obsidian keyhole inset
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#12040a',
    roughness: 0.9,
  });
  const topHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.03, 20),
    darkMat,
  );
  topHole.rotation.x = Math.PI * 0.5;
  topHole.position.set(0, 0.06, 0.015);
  group.add(topHole);

  const slot = new THREE.Mesh(
    new THREE.ConeGeometry(0.062, 0.19, 4),
    darkMat,
  );
  slot.rotation.y = Math.PI * 0.25;
  slot.scale.set(1, 1, 0.25);
  slot.position.set(0, -0.06, 0.015);
  group.add(slot);

  group.position.set(0, 0.04, 0.54);
  return group;
}

export function createHeartRig(materials: MaterialLibrary): HeartRig {
  const root = new THREE.Group();

  const heartGeo = createSculptedHeartGeometry(48, 84);
  const heartMesh = new THREE.Mesh(heartGeo, materials.heartPrimary);
  heartMesh.castShadow = true;
  heartMesh.receiveShadow = true;
  root.add(heartMesh);

  const frames: Record<Exclude<HeartFrameId, 'none'>, THREE.Group> = {
    arch: createRomanArchFrame(materials),
    halo: createHaloFrame(materials),
    laurel: createLaurelFrame(materials),
  };
  Object.values(frames).forEach((f) => root.add(f));

  const wingsLeft = createWingSide(-1, materials);
  const wingsRight = createWingSide(1, materials);
  const wingsGroup = new THREE.Group();
  wingsGroup.add(wingsLeft, wingsRight);

  const pearlOrbitGroup = createPearlOrbitCharm(materials);

  const charms: Record<HeartCharmId, THREE.Group> = {
    seal: createWaxSealCharm(materials),
    arrow: createCupidArrowCharm(materials),
    pearls: pearlOrbitGroup,
    ribbon: createRibbonCharm(materials),
    wings: wingsGroup,
    keyhole: createKeyholeCharm(materials),
  };
  Object.values(charms).forEach((c) => root.add(c));

  const setFrame = (frame: HeartFrameId) => {
    frames.arch.visible = frame === 'arch';
    frames.halo.visible = frame === 'halo';
    frames.laurel.visible = frame === 'laurel';
  };

  const setCharms = (activeCharms: HeartCharmId[]) => {
    const activeSet = new Set(activeCharms);
    (Object.keys(charms) as HeartCharmId[]).forEach((key) => {
      charms[key].visible = activeSet.has(key);
    });
  };

  setFrame('arch');
  setCharms(['seal', 'pearls']);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (
          obj.material instanceof THREE.Material &&
          !Object.values(materials).includes(obj.material)
        ) {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    root,
    heartMesh,
    frames,
    charms,
    pearlOrbitGroup,
    wingsLeft,
    wingsRight,
    setFrame,
    setCharms,
    dispose,
  };
}

function createMonumentalPortal(
  materials: MaterialLibrary,
  radius: number,
  height: number,
  depth: number,
): THREE.Group {
  const portal = new THREE.Group();

  // Left & Right classical marble pillars
  const pillarGeo = new THREE.CylinderGeometry(0.28, 0.34, height, 20);
  [-radius, radius].forEach((x) => {
    const pillar = new THREE.Mesh(pillarGeo, materials.marbleArch);
    pillar.position.set(x, height * 0.5 - 2.3, 0);
    pillar.receiveShadow = true;
    portal.add(pillar);

    // Gilded base & capital rings
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.24, 0.95),
      materials.antiqueGold,
    );
    base.position.set(x, -2.28, 0);
    portal.add(base);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.18, 0.86),
      materials.antiqueGold,
    );
    cap.position.set(x, height - 2.28, 0);
    portal.add(cap);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 10, 24),
      materials.antiqueGold,
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(x, height - 2.48, 0);
    portal.add(ring);
  });

  // Grand arched span connecting columns
  const archPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i += 1) {
    const a = Math.PI - (i / 36) * Math.PI;
    archPts.push(
      new THREE.Vector3(
        Math.cos(a) * radius,
        height - 2.28 + Math.sin(a) * radius * 0.92,
        0,
      ),
    );
  }
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  const archMesh = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 64, depth, 14, false),
    materials.marbleArch,
  );
  portal.add(archMesh);

  // Inner luminous gold portal trim
  const trimPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i += 1) {
    const a = Math.PI - (i / 36) * Math.PI;
    trimPts.push(
      new THREE.Vector3(
        Math.cos(a) * (radius - depth * 0.85),
        height - 2.28 + Math.sin(a) * (radius - depth * 0.85) * 0.92,
        depth * 0.55,
      ),
    );
  }
  const trimCurve = new THREE.CatmullRomCurve3(trimPts);
  const trimMesh = new THREE.Mesh(
    new THREE.TubeGeometry(trimCurve, 64, 0.055, 10, false),
    materials.antiqueGold,
  );
  portal.add(trimMesh);

  return portal;
}

function createFloatingLetter(materials: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Gently curled parchment sheet
  const plane = new THREE.PlaneGeometry(1.75, 2.15, 24, 24);
  const pos = plane.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const zCurl =
      Math.sin(y * 1.1) * 0.08 + Math.pow(Math.abs(x), 2.1) * 0.07;
    pos.setZ(i, zCurl);
  }
  plane.computeVertexNormals();

  const sheet = new THREE.Mesh(plane, materials.parchment);
  sheet.castShadow = true;
  group.add(sheet);

  // Thin antique gold rod rollers at top and bottom of scroll vibe
  const rodGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.88, 12);
  [-1.08, 1.08].forEach((y) => {
    const rod = new THREE.Mesh(rodGeo, materials.antiqueGold);
    rod.rotation.z = Math.PI * 0.5;
    rod.position.set(0, y, 0.06);
    group.add(rod);
  });

  // Crimson wax seal stamped at lower corner
  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.175, 0.04, 24),
    [materials.waxEdge, materials.waxSeal, materials.waxEdge],
  );
  seal.rotation.x = Math.PI * 0.5;
  seal.position.set(0.54, -0.78, 0.14);
  group.add(seal);

  group.position.set(0, -1.8, -1.2);
  group.visible = true;
  return group;
}

export function createStoryWorld(
  materials: MaterialLibrary,
  textures: ProceduralTextureSet,
): StoryWorld {
  const group = new THREE.Group();

  // Expansive polished dark rose-marble floor blending into horizon fog
  const floorGeo = new THREE.CircleGeometry(38, 64);
  const floor = new THREE.Mesh(floorGeo, materials.marbleFloor);
  floor.rotation.x = -Math.PI * 0.5;
  floor.position.y = -2.36;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle inlaid concentric gold compass rings on the floor beneath the heart
  [2.1, 3.6, 5.4].forEach((r) => {
    const ringGeo = new THREE.RingGeometry(r - 0.025, r + 0.025, 96);
    const ringMat = materials.antiqueGold.clone();
    ringMat.polygonOffset = true;
    ringMat.polygonOffsetFactor = -1;
    ringMat.polygonOffsetUnits = -1;
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -2.34;
    group.add(ring);
  });

  // Soft radial contact shadow directly beneath the heart
  const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadowMesh.rotation.x = -Math.PI * 0.5;
  contactShadowMesh.position.y = -2.32;
  group.add(contactShadowMesh);

  // 3 monumental classical Roman golden portals framing the depth corridor
  const portals: THREE.Group[] = [];
  const portalSpecs = [
    { z: -3.2, r: 3.1, h: 3.2, d: 0.34 },
    { z: -9.5, r: 4.1, h: 3.8, d: 0.42 },
    { z: 6.2, r: 3.7, h: 3.6, d: 0.38 },
  ];
  portalSpecs.forEach((spec) => {
    const p = createMonumentalPortal(materials, spec.r, spec.h, spec.d);
    p.position.z = spec.z;
    group.add(p);
    portals.push(p);
  });

  // Candles lining the approach corridor for Chapter II atmosphere
  const candleFlames: THREE.Mesh[] = [];
  const candleCoords: [number, number, number][] = [
    [-2.4, -2.36, -1.6],
    [2.4, -2.36, -1.6],
    [-2.9, -2.36, 1.5],
    [2.9, -2.36, 1.5],
    [-3.1, -2.36, -5.6],
    [3.1, -2.36, -5.6],
    [-2.8, -2.36, 4.2],
    [2.8, -2.36, 4.2],
  ];
  candleCoords.forEach(([x, y, z], idx) => {
    const candleGroup = new THREE.Group();
    const h = 0.75 + (idx % 3) * 0.28;
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.14, 16),
      materials.antiqueGold,
    );
    holder.position.y = 0.07;
    candleGroup.add(holder);

    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, h, 16),
      materials.candleWax,
    );
    wax.position.y = 0.14 + h * 0.5;
    candleGroup.add(wax);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 12),
      materials.flame,
    );
    flame.scale.set(0.65, 1.75, 0.65);
    flame.position.y = 0.14 + h + 0.09;
    candleGroup.add(flame);
    candleFlames.push(flame);

    candleGroup.position.set(x, y, z);
    group.add(candleGroup);
  });

  // Floating parchment love letter (features prominently in Chapter III)
  const letterGroup = createFloatingLetter(materials);
  group.add(letterGroup);

  // Instanced drifting rose petals
  const petalCount = 140;
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.09);
  petalShape.bezierCurveTo(0.11, -0.04, 0.12, 0.1, 0, 0.13);
  petalShape.bezierCurveTo(-0.12, 0.1, -0.11, -0.04, 0, -0.09);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 12);
  // Subtle cup curvature on each petal
  const pPos = petalGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pPos.count; i += 1) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    pPos.setZ(i, (px * px + py * py) * 1.9);
  }
  petalGeo.computeVertexNormals();

  const petalMesh = new THREE.InstancedMesh(
    petalGeo,
    materials.rosePetal,
    petalCount,
  );
  const petals: PetalParticle[] = [];
  const tintColor = new THREE.Color();
  const petalPalette = ['#c8284a', '#a11532', '#d9546e', '#e5889c', '#850e28'];
  for (let i = 0; i < petalCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 2.0 + Math.random() * 8.5;
    petals.push({
      basePos: new THREE.Vector3(
        Math.cos(angle) * dist,
        -2.2 + Math.random() * 7.8,
        Math.sin(angle) * dist - 1.5,
      ),
      speedY: 0.16 + Math.random() * 0.24,
      swayAmp: 0.35 + Math.random() * 0.55,
      swayFreq: 0.4 + Math.random() * 0.65,
      rotSpeed: new THREE.Vector3(
        0.35 + Math.random() * 0.6,
        0.25 + Math.random() * 0.55,
        0.2 + Math.random() * 0.45,
      ),
      phase: Math.random() * Math.PI * 2,
      scale: 0.72 + Math.random() * 0.68,
    });
    tintColor.set(petalPalette[i % petalPalette.length]);
    petalMesh.setColorAt(i, tintColor);
  }
  if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
  petalMesh.frustumCulled = false;
  group.add(petalMesh);

  // Floating golden dust motes
  const dustCount = 360;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 18;
    dustPositions[i * 3 + 1] = -2.0 + Math.random() * 8.2;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1.0;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    map: textures.glowSprite,
    size: 0.16,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: new THREE.Color('#f7d58b'),
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  const dispose = () => {
    group.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.InstancedMesh ||
        obj instanceof THREE.Points
      ) {
        obj.geometry.dispose();
        if (
          obj.material instanceof THREE.Material &&
          !Object.values(materials).includes(obj.material)
        ) {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    group,
    portals,
    letterGroup,
    candleFlames,
    petalMesh,
    petals,
    dustPoints,
    contactShadowMesh,
    dispose,
  };
}
