import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { HeartConfig } from '../types/valentime';
import {
  createHeartRig,
  createStoryWorld,
  type HeartRig,
  type StoryWorld,
} from './geometry';
import { createMaterialLibrary, type MaterialLibrary } from './materials';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
  heartPos: [number, number, number];
  heartScale: number;
  bgHex: string;
  fogDensity: number;
  letterProgress: number;
}

const CHAPTER_PRESETS: CameraPreset[] = [
  // 0: Prologue Hero — heart & Roman arch centered in upper canvas clear of Hero copy
  {
    pos: [0.15, 0.22, 8.4],
    target: [0, -0.65, 0],
    heartPos: [0, 0.28, 0],
    heartScale: 0.88,
    bgHex: '#14040a',
    fogDensity: 0.044,
    letterProgress: 0,
  },
  // 1: Chapter I (The Decree) — sweeping dramatic angle glancing past the Roman arch
  {
    pos: [3.2, 0.85, 6.2],
    target: [-0.1, 0.08, -0.3],
    heartPos: [-1.15, 0.16, 0],
    heartScale: 0.88,
    bgHex: '#1d050c',
    fogDensity: 0.044,
    letterProgress: 0,
  },
  // 2: Chapter II (The Oath) — intimate candlelit view from left-low looking up
  {
    pos: [-2.8, -0.1, 5.9],
    target: [0.35, 0.22, -0.2],
    heartPos: [1.05, 0.2, 0],
    heartScale: 0.9,
    bgHex: '#210710',
    fogDensity: 0.042,
    letterProgress: 0,
  },
  // 3: Chapter III (The Letter) — floating parchment unfurls forward on the left
  {
    pos: [-0.35, 0.2, 5.85],
    target: [0.1, 0.05, 0.15],
    heartPos: [1.15, 0.35, -1.65],
    heartScale: 0.72,
    bgHex: '#240812',
    fogDensity: 0.046,
    letterProgress: 1,
  },
  // 4: Chapter IV (Atelier Customizer) — centered clear above collapsible bottom dock
  {
    pos: [0, 0.12, 6.6],
    target: [0, -0.42, 0],
    heartPos: [0, 0.2, 0],
    heartScale: 0.86,
    bgHex: '#17040b',
    fogDensity: 0.05,
    letterProgress: 0,
  },
];

// Pre-allocated math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetBg = new THREE.Color();
const _currentBg = new THREE.Color('#14040a');
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface ValenTimeSceneController {
  setChapter: (chapterIndex: number) => void;
  setConfig: (config: HeartConfig) => void;
  setSharedMode: (isShared: boolean) => void;
  resetCamera: () => void;
  captureSnapshot: () => string | null;
  dispose: () => void;
}

export function mountValenTimeScene(
  container: HTMLElement,
  initialConfig: HeartConfig,
  initialChapter: number,
  onContextLost?: () => void,
  onContextRestored?: () => void,
): ValenTimeSceneController {
  const isSoftwareGl = detectSoftwareGl();

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
  );
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  _currentBg.set(CHAPTER_PRESETS[initialChapter]?.bgHex ?? '#14040a');
  scene.background = _currentBg;
  const fog = new THREE.FogExp2(_currentBg.getHex(), 0.052);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  const startPreset = CHAPTER_PRESETS[initialChapter] ?? CHAPTER_PRESETS[0];
  camera.position.set(...startPreset.pos);

  // Studio environment reflections (RoomEnvironment on every device)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  // Balanced 3-point warm/cool lighting rig
  const hemiLight = new THREE.HemisphereLight('#f2c8d8', '#2a0814', 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffe4bc', 2.8);
  keyLight.position.set(4.5, 5.5, 5.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#f4a6b8', 1.65);
  rimLight.position.set(-4.2, 2.8, -4.6);
  scene.add(rimLight);

  const warmAccent = new THREE.PointLight('#ffbe6b', 1.9, 14, 1.5);
  warmAccent.position.set(0, -1.1, 2.5);
  scene.add(warmAccent);

  const portalGlow = new THREE.PointLight('#e6a955', 2.6, 18, 1.3);
  portalGlow.position.set(0, 1.8, -3.5);
  scene.add(portalGlow);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const softboxLeft = new THREE.RectAreaLight('#fff0dc', 2.8, 3.2, 4.4);
    softboxLeft.position.set(-4.4, 1.6, 3.4);
    softboxLeft.lookAt(0, 0.2, 0);
    scene.add(softboxLeft);

    const softboxRight = new THREE.RectAreaLight('#f9c6d2', 2.2, 2.8, 3.6);
    softboxRight.position.set(4.4, 1.2, 2.6);
    softboxRight.lookAt(0, 0.2, 0);
    scene.add(softboxRight);
  }

  // Textures, materials, composite hero heart & portal storytelling world
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const textures: ProceduralTextureSet = createProceduralTextures(maxAnisotropy);
  const materials: MaterialLibrary = createMaterialLibrary(textures, isSoftwareGl);
  const heartRig: HeartRig = createHeartRig(materials);
  const storyWorld: StoryWorld = createStoryWorld(materials, textures);

  heartRig.root.position.set(...startPreset.heartPos);
  heartRig.root.scale.setScalar(startPreset.heartScale);
  scene.add(storyWorld.group);
  scene.add(heartRig.root);

  materials.updateHeartMaterial(initialConfig.material, initialConfig.color);
  heartRig.setFrame(initialConfig.frame);
  heartRig.setCharms(initialConfig.charms);

  // Orbit controls (primarily active in Chapter IV Customizer & Shared Reveal)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.2;
  controls.maxDistance = 9.5;
  controls.minPolarAngle = Math.PI * 0.25;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.target.set(...startPreset.target);
  controls.update();

  let activeChapter = initialChapter;
  let sharedMode = false;
  let cameraTransitionActive = false;
  let pointerX = 0;
  let pointerY = 0;
  let letterProgress = startPreset.letterProgress;
  let disposed = false;
  let contextLost = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const isOrbitEnabled = () => activeChapter === 4 || sharedMode;
  controls.enabled = isOrbitEnabled();
  controls.enableZoom = isOrbitEnabled();

  const onControlsStart = () => {
    cameraTransitionActive = false;
  };
  controls.addEventListener('start', onControlsStart);

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    onContextLost?.();
  };
  const handleContextRestored = () => {
    contextLost = false;
    onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener(
    'webglcontextrestored',
    handleContextRestored,
  );

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    elapsed += dt;

    const preset = CHAPTER_PRESETS[activeChapter] ?? CHAPTER_PRESETS[0];

    // Smooth atmospheric color & fog shift per chapter
    _targetBg.set(preset.bgHex);
    _currentBg.lerp(_targetBg, 1 - Math.exp(-2.8 * dt));
    scene.background = _currentBg;
    fog.color.copy(_currentBg);
    fog.density = THREE.MathUtils.damp(
      fog.density,
      preset.fogDensity,
      2.6,
      dt,
    );

    // Smooth camera choreography
    if (isOrbitEnabled()) {
      if (cameraTransitionActive) {
        _desiredCamPos.set(...preset.pos);
        _desiredTarget.set(...preset.target);
        camera.position.lerp(_desiredCamPos, 1 - Math.exp(-3.8 * dt));
        controls.target.lerp(_desiredTarget, 1 - Math.exp(-3.8 * dt));
        if (
          camera.position.distanceTo(_desiredCamPos) < 0.04 &&
          controls.target.distanceTo(_desiredTarget) < 0.04
        ) {
          cameraTransitionActive = false;
        }
      }
      controls.update();
    } else {
      const parallaxX = pointerX * 0.42;
      const parallaxY = -pointerY * 0.24;
      _desiredCamPos.set(
        preset.pos[0] + parallaxX,
        preset.pos[1] + parallaxY,
        preset.pos[2],
      );
      _desiredTarget.set(...preset.target);
      camera.position.lerp(_desiredCamPos, 1 - Math.exp(-3.2 * dt));
      controls.target.lerp(_desiredTarget, 1 - Math.exp(-3.5 * dt));
      camera.lookAt(controls.target);
    }

    // Hero heart gentle float, pulse & chapter choreography
    const floatY = Math.sin(elapsed * 1.1) * 0.085;
    heartRig.root.position.x = THREE.MathUtils.damp(
      heartRig.root.position.x,
      preset.heartPos[0],
      3.4,
      dt,
    );
    heartRig.root.position.y = THREE.MathUtils.damp(
      heartRig.root.position.y,
      preset.heartPos[1] + floatY,
      4.0,
      dt,
    );
    heartRig.root.position.z = THREE.MathUtils.damp(
      heartRig.root.position.z,
      preset.heartPos[2],
      3.4,
      dt,
    );

    // Subtle organic heartbeat pulse on the sculpted heart core
    const beatCycle = (elapsed * 0.85) % 1;
    const pulse =
      Math.exp(-Math.pow((beatCycle - 0.14) * 16, 2)) * 0.022 +
      Math.exp(-Math.pow((beatCycle - 0.28) * 18, 2)) * 0.013;
    const currentScale = THREE.MathUtils.damp(
      heartRig.root.scale.x,
      preset.heartScale,
      3.5,
      dt,
    );
    heartRig.root.scale.setScalar(currentScale);
    heartRig.heartMesh.scale.setScalar(1 + pulse);

    // Gentle living rotation in story chapters; calm centered drift in customizer
    if (sharedMode) {
      heartRig.root.rotation.y = Math.sin(elapsed * 0.55) * 0.38;
      heartRig.root.rotation.x = Math.sin(elapsed * 0.38) * 0.05;
    } else if (!isOrbitEnabled()) {
      heartRig.root.rotation.y = THREE.MathUtils.damp(
        heartRig.root.rotation.y,
        Math.sin(elapsed * 0.45) * 0.26 + pointerX * 0.14,
        3.0,
        dt,
      );
      heartRig.root.rotation.x = THREE.MathUtils.damp(
        heartRig.root.rotation.x,
        -pointerY * 0.07,
        3.0,
        dt,
      );
    } else {
      heartRig.root.rotation.y = THREE.MathUtils.damp(
        heartRig.root.rotation.y,
        Math.sin(elapsed * 0.42) * 0.14,
        2.0,
        dt,
      );
      heartRig.root.rotation.x = THREE.MathUtils.damp(
        heartRig.root.rotation.x,
        0,
        2.5,
        dt,
      );
    }

    // Contact shadow tracks beneath heart
    storyWorld.contactShadowMesh.position.x = heartRig.root.position.x;
    storyWorld.contactShadowMesh.position.z = heartRig.root.position.z;

    // Subtle secondary motion on charms
    if (heartRig.pearlOrbitGroup.visible) {
      heartRig.pearlOrbitGroup.rotation.y = elapsed * 0.32;
    }
    if (heartRig.charms.wings.visible) {
      const flap = Math.sin(elapsed * 1.6) * 0.09;
      heartRig.wingsLeft.rotation.y = -0.14 - flap;
      heartRig.wingsRight.rotation.y = 0.14 + flap;
    }

    // Chapter III Floating Parchment Letter Choreography
    letterProgress = THREE.MathUtils.damp(
      letterProgress,
      preset.letterProgress,
      3.0,
      dt,
    );
    storyWorld.letterGroup.visible = letterProgress > 0.02;
    if (storyWorld.letterGroup.visible) {
      storyWorld.letterGroup.position.set(
        THREE.MathUtils.lerp(-0.5, -1.2, letterProgress),
        THREE.MathUtils.lerp(-3.2, 0.08 + Math.sin(elapsed * 1.2) * 0.05, letterProgress),
        THREE.MathUtils.lerp(-2.5, 1.45, letterProgress),
      );
      storyWorld.letterGroup.rotation.set(
        THREE.MathUtils.lerp(0.65, -0.04, letterProgress),
        THREE.MathUtils.lerp(-0.5, 0.28 + pointerX * 0.08, letterProgress),
        THREE.MathUtils.lerp(-0.2, -0.03, letterProgress),
      );
      const lScale = 0.65 + 0.32 * letterProgress;
      storyWorld.letterGroup.scale.setScalar(lScale);
    }

    // Flickering altar candle flames
    for (let i = 0; i < storyWorld.candleFlames.length; i += 1) {
      const f = storyWorld.candleFlames[i];
      const flick =
        1 +
        Math.sin(elapsed * 9.5 + i * 2.1) * 0.08 +
        Math.cos(elapsed * 15.2 + i * 3.7) * 0.05;
      f.scale.set(0.65 * (2 - flick), 1.75 * flick, 0.65 * (2 - flick));
    }

    // Gently drifting instanced rose petals
    for (let i = 0; i < storyWorld.petals.length; i += 1) {
      const p = storyWorld.petals[i];
      const fallRange = 8.4;
      const yOffset = ((p.basePos.y - elapsed * p.speedY) % fallRange + fallRange) % fallRange - 2.3;
      const x =
        p.basePos.x +
        Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
      const z =
        p.basePos.z +
        Math.cos(elapsed * p.swayFreq * 0.8 + p.phase) * p.swayAmp * 0.6;
      _dummy.position.set(x, yOffset, z);
      _dummy.rotation.set(
        p.phase + elapsed * p.rotSpeed.x,
        p.phase * 0.7 + elapsed * p.rotSpeed.y,
        elapsed * p.rotSpeed.z,
      );
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      storyWorld.petalMesh.setMatrixAt(i, _dummy.matrix);
    }
    storyWorld.petalMesh.instanceMatrix.needsUpdate = true;

    // Slow celestial drift of golden dust particles
    storyWorld.dustPoints.rotation.y = elapsed * 0.025;
    storyWorld.dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.14;

    if (!contextLost) {
      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setChapter: (chapterIndex: number) => {
      activeChapter = Math.max(
        0,
        Math.min(CHAPTER_PRESETS.length - 1, chapterIndex),
      );
      const orbitActive = isOrbitEnabled();
      controls.enabled = orbitActive;
      controls.enableZoom = orbitActive;
      cameraTransitionActive = true;
    },
    setConfig: (config: HeartConfig) => {
      materials.updateHeartMaterial(config.material, config.color);
      heartRig.setFrame(config.frame);
      heartRig.setCharms(config.charms);
    },
    setSharedMode: (isShared: boolean) => {
      sharedMode = isShared;
      if (isShared) {
        activeChapter = 4;
      }
      const orbitActive = isOrbitEnabled();
      controls.enabled = orbitActive;
      controls.enableZoom = orbitActive;
      cameraTransitionActive = true;
    },
    resetCamera: () => {
      cameraTransitionActive = true;
    },
    captureSnapshot: () => {
      if (disposed || contextLost) return null;
      // Guarantee current frame is populated right before reading buffer
      renderer.render(scene, camera);
      try {
        return renderer.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    },
    dispose: () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored,
      );
      heartRig.dispose();
      storyWorld.dispose();
      materials.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
