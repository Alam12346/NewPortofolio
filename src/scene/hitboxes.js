import * as THREE from 'three';

const HITBOX_DEFINITIONS = [
  { id: 'pc_tower', type: 'pc', label: 'PC Tower', padding: 0.04 },
  {
    id: 'shelf_projects',
    type: 'shelf',
    label: 'PROJECTS',
    // Single large BoxGeometry covering the entire PROJECTS shelf & label (Rule 2.4)
    boxOverride: {
      center: [-1.01, 2.29, -2.85],
      size: [2.42, 0.42, 0.40]
    }
  },
  {
    id: 'shelf_certificates',
    type: 'shelf',
    label: 'SERTIFIKAT',
    // Single large BoxGeometry covering the entire SERTIFIKAT shelf & label (Rule 2.4)
    boxOverride: {
      center: [-1.01, 1.78, -2.85],
      size: [2.42, 0.42, 0.40]
    }
  },
  { id: 'char_luffy', type: 'character', label: 'Monkey D. Luffy', padding: 0.06 },
  { id: 'char_tejo', type: 'character', label: 'Tejo', padding: 0.06 },
  { id: 'char_ronaldo', type: 'character', label: 'Cristiano Ronaldo', padding: 0.06 },
  { id: 'coffee', type: 'prop', label: 'Coffee Mug', padding: 0.055, minSize: [0.22, 0.2, 0.22] },
  { id: 'broom', type: 'prop', label: 'Broom', padding: 0.06 },
  { id: 'wall_map', type: 'map', label: 'Lokasi', padding: 0.05 }
];

/**
 * Creates one invisible, raycastable BoxGeometry hitbox per interactive target.
 * Monitors are intentionally excluded so only the PC Tower triggers ABOUT ME zoom (Rule 2.3).
 */
export function createHitboxes(scene, interactiveTargets = {}, borderHandles = {}) {
  const hitboxesGroup = new THREE.Group();
  hitboxesGroup.name = 'interactive-hitboxes';

  const hitboxMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false
  });

  const hitboxList = [];

  for (const def of HITBOX_DEFINITIONS) {
    const targetObj = interactiveTargets[def.id];
    if (!targetObj) continue;

    let sizeVec;
    let centerVec;

    if (def.boxOverride) {
      sizeVec = new THREE.Vector3(...def.boxOverride.size);
      centerVec = new THREE.Vector3(...def.boxOverride.center);
    } else {
      targetObj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(targetObj);
      sizeVec = new THREE.Vector3();
      centerVec = new THREE.Vector3();
      box.getSize(sizeVec);
      box.getCenter(centerVec);

      const pad = (def.padding ?? 0.04) * 2;
      sizeVec.addScalar(pad);
      if (def.minSize) {
        sizeVec.x = Math.max(sizeVec.x, def.minSize[0]);
        sizeVec.y = Math.max(sizeVec.y, def.minSize[1]);
        sizeVec.z = Math.max(sizeVec.z, def.minSize[2]);
      }
    }

    const geometry = new THREE.BoxGeometry(sizeVec.x, sizeVec.y, sizeVec.z);
    const hitbox = new THREE.Mesh(geometry, hitboxMat);
    hitbox.name = `hitbox_${def.id}`;
    hitbox.position.copy(centerVec);
    hitbox.userData = {
      id: def.id,
      type: def.type,
      label: def.label,
      borderHandle: borderHandles[def.id] || null
    };

    hitboxesGroup.add(hitbox);
    hitboxList.push(hitbox);
  }

  scene.add(hitboxesGroup);

  return {
    hitboxesGroup,
    hitboxList
  };
}
