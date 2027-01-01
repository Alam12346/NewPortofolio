import * as THREE from 'three';

const TAP_DRAG_THRESHOLD_PX = 8;
const HOVER_OPACITY = 0.85;
const IDLE_OPACITY = 0.5;
const TAP_FLASH_MS = 200;

/**
 * Sets up pointer raycasting against transparent hitboxes with < 8px tap-vs-drag filtering
 * and desktop hover / mobile tap border opacity feedback (0.5 -> 0.85).
 */
export function setupRaycaster(canvas, camera, hitboxList, { appState, cameraRig, onSelect } = {}) {
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  let pointerDownInfo = null;
  let hoveredHitbox = null;
  const flashTimers = new WeakMap();

  function updatePointerNdc(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    return true;
  }

  function pickHitbox(clientX, clientY) {
    if (!updatePointerNdc(clientX, clientY)) return null;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(hitboxList, false);
    return hits.length > 0 ? hits[0].object : null;
  }

  function setBorderOpacity(hitbox, opacity) {
    const handle = hitbox?.userData?.borderHandle;
    handle?.userData?.setOpacity?.(opacity);
  }

  function clearHover() {
    if (hoveredHitbox) {
      setBorderOpacity(hoveredHitbox, IDLE_OPACITY);
      hoveredHitbox = null;
    }
    canvas.style.cursor = 'grab';
  }

  function pulseTapBorder(hitbox) {
    const handle = hitbox?.userData?.borderHandle;
    if (!handle) return;

    const existing = flashTimers.get(hitbox);
    if (existing) clearTimeout(existing);

    setBorderOpacity(hitbox, HOVER_OPACITY);
    const timerId = setTimeout(() => {
      if (hoveredHitbox !== hitbox) {
        setBorderOpacity(hitbox, IDLE_OPACITY);
      }
      flashTimers.delete(hitbox);
    }, TAP_FLASH_MS);
    flashTimers.set(hitbox, timerId);
  }

  function isInteractionLocked() {
    return (
      appState?.activeModal !== null ||
      appState?.cameraMode === 'PC_ZOOM' ||
      cameraRig?.isAnimating?.()
    );
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    pointerDownInfo = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType
    };
  }

  function onPointerMove(event) {
    if (event.pointerType !== 'mouse') return;
    if (isInteractionLocked()) {
      clearHover();
      return;
    }

    const hit = pickHitbox(event.clientX, event.clientY);
    if (hit === hoveredHitbox) return;

    if (hoveredHitbox) {
      setBorderOpacity(hoveredHitbox, IDLE_OPACITY);
    }
    hoveredHitbox = hit;
    if (hoveredHitbox) {
      setBorderOpacity(hoveredHitbox, HOVER_OPACITY);
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'grab';
    }
  }

  function onPointerUp(event) {
    if (!pointerDownInfo || pointerDownInfo.pointerId !== event.pointerId) return;

    const dx = event.clientX - pointerDownInfo.x;
    const dy = event.clientY - pointerDownInfo.y;
    const distance = Math.hypot(dx, dy);
    const pointerType = pointerDownInfo.pointerType;
    pointerDownInfo = null;

    if (distance >= TAP_DRAG_THRESHOLD_PX || isInteractionLocked()) {
      return;
    }

    const hit = pickHitbox(event.clientX, event.clientY);
    if (!hit) return;

    if (pointerType !== 'mouse') {
      pulseTapBorder(hit);
    }

    appState.hasInteracted = true;
    onSelect?.(hit.userData);
  }

  function onPointerCancel() {
    pointerDownInfo = null;
    clearHover();
  }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('pointerleave', clearHover);

  return {
    clearHover,
    dispose: () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', clearHover);
    }
  };
}
