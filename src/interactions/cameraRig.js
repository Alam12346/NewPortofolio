import * as THREE from 'three';
import { getOverviewCameraConfig } from '../scene/createScene.js';

const CENTER_MONITOR_POS = new THREE.Vector3(-1.18, 1.21, -2.66);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Computes responsive PC_ZOOM camera position facing the center monitor.
 */
export function getPcZoomCameraConfig(aspect) {
  // On narrow portrait screens, pull back slightly so the full monitor width stays framed
  const zOffset = aspect < 0.85 ? 1.38 : aspect < 1.2 ? 1.05 : 0.92;
  return {
    position: new THREE.Vector3(CENTER_MONITOR_POS.x, CENTER_MONITOR_POS.y + 0.03, CENTER_MONITOR_POS.z + zOffset),
    target: CENTER_MONITOR_POS.clone()
  };
}

/**
 * Manages smooth OVERVIEW <-> PC_ZOOM camera transitions without heavy tween libraries.
 */
export function createCameraRig(camera, controls, appState, { onModeChange, onZoomComplete } = {}) {
  let activeTween = null;

  function startTween({ toPos, toTarget, duration = 0.72, nextMode }) {
    controls.enabled = false;
    activeTween = {
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: toPos.clone(),
      toTarget: toTarget.clone(),
      elapsed: 0,
      duration,
      nextMode
    };
  }

  function zoomToPC() {
    if (appState.cameraMode === 'PC_ZOOM' && !activeTween) return;
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const cfg = getPcZoomCameraConfig(aspect);

    appState.cameraMode = 'PC_ZOOM';
    onModeChange?.('PC_ZOOM');
    startTween({
      toPos: cfg.position,
      toTarget: cfg.target,
      duration: 0.75,
      nextMode: 'PC_ZOOM'
    });
  }

  function zoomToOverview() {
    if (appState.cameraMode === 'OVERVIEW' && !activeTween) return;
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const cfg = getOverviewCameraConfig(aspect);

    appState.cameraMode = 'OVERVIEW';
    onModeChange?.('OVERVIEW');
    startTween({
      toPos: cfg.position,
      toTarget: cfg.target,
      duration: 0.7,
      nextMode: 'OVERVIEW'
    });
  }

  function update(deltaSeconds) {
    if (!activeTween) return false;

    activeTween.elapsed += Math.min(deltaSeconds, 0.05);
    const rawT = Math.min(activeTween.elapsed / activeTween.duration, 1);
    const easedT = easeInOutCubic(rawT);

    camera.position.lerpVectors(activeTween.fromPos, activeTween.toPos, easedT);
    controls.target.lerpVectors(activeTween.fromTarget, activeTween.toTarget, easedT);
    controls.update();

    if (rawT >= 1) {
      const finishedMode = activeTween.nextMode;
      activeTween = null;
      controls.enabled = finishedMode === 'OVERVIEW';
      onZoomComplete?.(finishedMode);
    }

    return true;
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && appState.cameraMode === 'PC_ZOOM' && appState.activeModal === null) {
      zoomToOverview();
    }
  }

  window.addEventListener('keydown', handleKeyDown);

  return {
    zoomToPC,
    zoomToOverview,
    update,
    isAnimating: () => activeTween !== null,
    dispose: () => {
      window.removeEventListener('keydown', handleKeyDown);
    }
  };
}
