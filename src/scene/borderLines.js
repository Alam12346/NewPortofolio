import * as THREE from 'three';

/**
 * Creates a clean 50%-opacity border light box around a given width/height/depth.
 * Uses double-layered thin EdgesGeometry without heavy post-processing bloom.
 */
export function createBorderBox({
  width,
  height,
  depth,
  color = '#38BDF8',
  opacity = 0.5,
  padding = 0.03
}) {
  const group = new THREE.Group();
  group.name = 'border-light';

  const w = width + padding * 2;
  const h = height + padding * 2;
  const d = depth + padding * 2;

  const primaryGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
  const primaryMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity,
    depthWrite: false
  });
  const primaryLines = new THREE.LineSegments(primaryGeo, primaryMat);

  // Subtle outer halo line so 1px WebGL lines remain readable on high-DPI displays
  const haloGeo = new THREE.EdgesGeometry(
    new THREE.BoxGeometry(w + 0.018, h + 0.018, d + 0.018)
  );
  const haloMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: opacity * 0.35,
    depthWrite: false
  });
  const haloLines = new THREE.LineSegments(haloGeo, haloMat);

  group.add(primaryLines, haloLines);

  group.userData.baseOpacity = opacity;
  group.userData.setOpacity = (nextOpacity) => {
    primaryMat.opacity = nextOpacity;
    haloMat.opacity = nextOpacity * 0.35;
  };

  return group;
}

/**
 * Computes world/local bounding box for an Object3D and attaches a centered border light.
 */
export function attachBorderToObject(object, options = {}) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Convert world center back to object's parent local space if parented
  if (object.parent) {
    object.parent.worldToLocal(center);
  }

  const border = createBorderBox({
    width: Math.max(size.x, 0.08),
    height: Math.max(size.y, 0.08),
    depth: Math.max(size.z, 0.06),
    ...options
  });
  border.position.copy(center);

  if (object.parent) {
    object.parent.add(border);
  } else {
    object.add(border);
  }

  return border;
}
