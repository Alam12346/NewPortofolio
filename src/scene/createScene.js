import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const DESKTOP_FOV = 52;
const TARGET_HFOV_RAD = THREE.MathUtils.degToRad(74);

/**
 * Computes responsive camera framing so desktop and mobile portrait both show the whole room.
 */
export function getOverviewCameraConfig(aspect) {
  if (aspect < 0.85) {
    // Portrait phone: widen FOV and pull back so shelves, PC tower, broom, and right map fit cleanly
    const computedFov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(TARGET_HFOV_RAD / 2) / Math.max(aspect, 0.42))
    );
    const fov = THREE.MathUtils.clamp(computedFov, DESKTOP_FOV, 84);
    return {
      fov,
      position: new THREE.Vector3(0.08, 1.76, 6.45),
      target: new THREE.Vector3(0.0, 1.48, -1.35)
    };
  }

  if (aspect < 1.2) {
    return {
      fov: 58,
      position: new THREE.Vector3(0.12, 1.72, 5.35),
      target: new THREE.Vector3(-0.04, 1.45, -1.45)
    };
  }

  // Standard desktop landscape
  return {
    fov: DESKTOP_FOV,
    position: new THREE.Vector3(0.08, 1.70, 5.05),
    target: new THREE.Vector3(-0.04, 1.44, -1.45)
  };
}

function createWebGLRenderer(canvas) {
  const attempts = [
    { canvas, antialias: true, powerPreference: 'high-performance' },
    { canvas, antialias: false, powerPreference: 'default' }
  ];

  let lastError;
  for (const options of attempts) {
    try {
      return new THREE.WebGLRenderer(options);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/**
 * Initializes the Three.js renderer, perspective camera, constrained OrbitControls, and lighting.
 */
export function createScene(canvas, initialQuality = 'high', appState = null) {
  const renderer = createWebGLRenderer(canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0B1426');

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const aspect = width / Math.max(height, 1);

  const initialConfig = getOverviewCameraConfig(aspect);
  const camera = new THREE.PerspectiveCamera(initialConfig.fov, aspect, 0.1, 35);
  camera.position.copy(initialConfig.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(initialConfig.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.65;

  // Constrain camera inside room bounds without wall clipping
  controls.minAzimuthAngle = -0.38;
  controls.maxAzimuthAngle = 0.38;
  controls.minPolarAngle = 1.10;
  controls.maxPolarAngle = 1.57;
  controls.minDistance = 3.2;
  controls.maxDistance = 8.4;
  controls.update();

  // --- Lighting (Rule 1.4: at most 1 shadow-casting light, enabled only in high mode) ---
  const hemiLight = new THREE.HemisphereLight('#7db4f0', '#0b1830', 0.95);
  scene.add(hemiLight);

  const mainLight = new THREE.DirectionalLight('#f8e4c9', 1.15);
  mainLight.position.set(-1.6, 3.6, 2.2);
  mainLight.shadow.mapSize.set(1024, 1024);
  mainLight.shadow.camera.near = 0.5;
  mainLight.shadow.camera.far = 12;
  mainLight.shadow.camera.left = -4;
  mainLight.shadow.camera.right = 4;
  mainLight.shadow.camera.top = 4;
  mainLight.shadow.camera.bottom = -4;
  mainLight.shadow.bias = -0.0008;
  scene.add(mainLight);

  // Cool daylight fill from left window (no shadow)
  const windowFill = new THREE.PointLight('#9ed4ff', 2.2, 6.5, 1.5);
  windowFill.position.set(-2.65, 2.2, -0.1);
  scene.add(windowFill);

  // Warm cove ceiling glow (no shadow)
  const ceilingWarm = new THREE.PointLight('#f6c892', 2.6, 8.5, 1.4);
  ceilingWarm.position.set(0, 3.45, -0.4);
  scene.add(ceilingWarm);

  // Cyan desk backlight accent (no shadow)
  const deskBackGlow = new THREE.PointLight('#0fa4f5', 1.65, 4.2, 1.6);
  deskBackGlow.position.set(-1.15, 1.25, -2.72);
  scene.add(deskBackGlow);

  // Warm bed pendant light (no shadow)
  const pendantGlow = new THREE.PointLight('#f6c892', 1.8, 4.0, 1.6);
  pendantGlow.position.set(1.72, 2.0, -2.25);
  scene.add(pendantGlow);

  let lastIsPortrait = aspect < 0.85;

  function setGraphicsQuality(quality) {
    const isHigh = quality !== 'low';
    const maxRatio = isHigh ? 1.5 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
    renderer.shadowMap.enabled = isHigh;
    mainLight.castShadow = isHigh;
    renderer.shadowMap.needsUpdate = true;
  }

  function handleResize() {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const nextAspect = w / h;
    const cfg = getOverviewCameraConfig(nextAspect);

    camera.fov = cfg.fov;
    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();

    // Reposition overview framing cleanly when crossing desktop <-> mobile portrait breakpoint
    const isPortrait = nextAspect < 0.85;
    if (isPortrait !== lastIsPortrait && appState?.cameraMode !== 'PC_ZOOM') {
      lastIsPortrait = isPortrait;
      camera.position.copy(cfg.position);
      controls.target.copy(cfg.target);
      controls.update();
    }

    renderer.setSize(w, h, false);
  }

  setGraphicsQuality(initialQuality);
  handleResize();
  window.addEventListener('resize', handleResize);

  function dispose() {
    window.removeEventListener('resize', handleResize);
    controls.dispose();
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    setGraphicsQuality,
    handleResize,
    dispose
  };
}
