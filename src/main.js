import * as THREE from 'three';
import './ui/styles.css';
import { appState } from './state/appState.js';
import { createScene } from './scene/createScene.js';
import { buildRoom } from './scene/buildRoom.js';
import { createHitboxes } from './scene/hitboxes.js';
import { createCameraRig } from './interactions/cameraRig.js';
import { setupRaycaster } from './interactions/raycaster.js';
import { createPropsAnimator } from './interactions/propsAnim.js';
import { createAudioManager } from './interactions/audioManager.js';
import { createHud } from './ui/hud.js';
import { createModalManager } from './ui/modalManager.js';

/**
 * Loads portfolio JSON data from relative ./data/ paths (GitHub Pages safe).
 */
async function loadPortfolioData() {
  const endpoints = {
    about: './data/about.json',
    projects: './data/projects.json',
    certificates: './data/certificates.json',
    characters: './data/characters.json',
    location: './data/location.json'
  };

  const entries = await Promise.all(
    Object.entries(endpoints).map(async ([key, url]) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status}`);
      }
      return [key, await response.json()];
    })
  );

  for (const [key, payload] of entries) {
    appState.data[key] = payload;
  }
}

function isWebGLAvailable() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (probe.getContext('webgl2') ||
          probe.getContext('webgl') ||
          probe.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function showWebGLFallback(onOpenQuickCv) {
  const appEl = document.getElementById('app');
  if (!appEl) return;
  const fallback = document.createElement('div');
  fallback.className = 'webgl-fallback';
  fallback.innerHTML = `
    <div class="webgl-fallback-card">
      <h2>Mode 3D Tidak Tersedia</h2>
      <p>Perangkat atau browser Anda belum mendukung WebGL. Seluruh profil, proyek, sertifikat, dan CV tetap dapat diakses melalui Mode CV Cepat.</p>
    </div>
  `;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'modal-btn modal-btn--primary';
  btn.textContent = 'Buka Mode CV Cepat';
  btn.addEventListener('click', onOpenQuickCv);
  fallback.querySelector('.webgl-fallback-card')?.appendChild(btn);
  appEl.appendChild(fallback);
}

async function bootstrap() {
  try {
    await loadPortfolioData();
  } catch (error) {
    console.warn('Data preload failed, continuing with defaults:', error);
  }

  let hud;
  let modalManager;
  let sceneCtx = null;
  let cameraRig = null;
  let rafId = null;

  const clock = new THREE.Clock();

  function pauseLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resumeLoop() {
    if (!sceneCtx || rafId !== null || appState.activeModal !== null || document.hidden) return;
    clock.getDelta();
    rafId = requestAnimationFrame(animate);
  }

  function animate() {
    if (appState.activeModal !== null || !sceneCtx || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);
    const delta = clock.getDelta();

    sceneCtx.propsAnim.update(delta);
    const isTweening = cameraRig.update(delta);
    if (!isTweening) {
      sceneCtx.controls.update();
    }
    sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseLoop();
    } else {
      resumeLoop();
    }
  });

  const audioManager = createAudioManager(appState, {
    onMuteChange: (muted) => {
      hud?.setAudioMuted(muted);
      hud?.showToast(muted ? 'Audio dimatikan (Mute).' : 'Audio aktif!');
    }
  });

  modalManager = createModalManager(appState, {
    onOpen: () => {
      hud?.hideHint();
      pauseLoop();
    },
    onClose: () => {
      if (appState.cameraMode === 'PC_ZOOM' && cameraRig) {
        cameraRig.zoomToOverview();
      }
      resumeLoop();
    },
    onNotify: (msg) => hud?.showToast(msg)
  });

  hud = createHud(appState, {
    onOpenQuickCv: () => modalManager.open('QUICK_CV'),
    onToggleAudio: () => audioManager.toggleMute(),
    onToggleQuality: () => {
      const nextQuality = appState.graphicsQuality === 'high' ? 'low' : 'high';
      appState.graphicsQuality = nextQuality;
      sceneCtx?.setGraphicsQuality(nextQuality);
      hud.showToast(
        nextQuality === 'high' ? 'Kualitas Grafis: Tinggi' : 'Kualitas Grafis: Hemat (Mobile)'
      );
      return nextQuality;
    },
    onReturnOverview: () => {
      modalManager.close();
      cameraRig?.zoomToOverview();
    }
  });

  const canvas = document.getElementById('room-canvas');
  if (!canvas) return;

  if (!isWebGLAvailable()) {
    hud.hideHint();
    showWebGLFallback(() => modalManager.open('QUICK_CV'));
    return;
  }

  try {
    const baseScene = createScene(canvas, appState.graphicsQuality, appState);
    const roomCtx = buildRoom(baseScene.scene, appState.data);
    const hitboxCtx = createHitboxes(
      baseScene.scene,
      roomCtx.interactiveTargets,
      roomCtx.borderHandles
    );
    const propsAnim = createPropsAnimator(roomCtx.interactiveTargets, appState);

    sceneCtx = {
      ...baseScene,
      roomCtx,
      hitboxCtx,
      propsAnim
    };

    cameraRig = createCameraRig(baseScene.camera, baseScene.controls, appState, {
      onModeChange: (mode) => {
        hud.setReturnVisible(mode === 'PC_ZOOM');
      },
      onZoomComplete: (mode) => {
        if (mode === 'PC_ZOOM') {
          modalManager.open('ABOUT');
        }
      }
    });

    const raycasterCtx = setupRaycaster(canvas, baseScene.camera, hitboxCtx.hitboxList, {
      appState,
      cameraRig,
      onSelect: (target) => {
        hud.hideHint();

        if (target.id === 'pc_tower') {
          cameraRig.zoomToPC();
          return;
        }

        if (target.id === 'shelf_projects') {
          modalManager.open('PROJECTS');
          return;
        }

        if (target.id === 'shelf_certificates') {
          modalManager.open('SERTIFIKAT');
          return;
        }

        if (target.id === 'wall_map') {
          modalManager.open('LOCATION');
          return;
        }

        if (target.id === 'coffee') {
          if (appState.coffeeState === 'clean') {
            if (propsAnim.triggerCoffeeSpill()) {
              hud.showToast('Yah, kopinya tumpah… coba klik sapu!');
            }
          } else {
            hud.showToast('Kopinya masih tumpah — klik sapu di kiri meja!');
          }
          return;
        }

        if (target.id === 'broom') {
          const action = propsAnim.triggerBroomAction();
          if (action === 'sweep') {
            hud.showToast('Sapu beraksi! Membersihkan tumpahan kopi…');
          } else if (action === 'nudge') {
            hud.showToast('Meja sudah bersih! Sapu siap siaga.');
          }
          return;
        }

        if (target.type === 'character') {
          propsAnim.triggerCharacterSway(target.id);
          const charData = appState.data.characters?.find((c) => c.id === target.id) || {
            name: target.label,
            soundUrl: '#',
            quote: ''
          };
          audioManager.playCharacterQuote(charData);
          if (charData.quote) {
            hud.showToast(`${charData.name}: "${charData.quote}"`);
          }
        }
      }
    });

    canvas.addEventListener(
      'pointerdown',
      () => {
        appState.hasInteracted = true;
        hud.hideHint();
      },
      { once: true }
    );

    window.__PORTFOLIO_DEBUG__ = {
      appState,
      sceneCtx,
      cameraRig,
      raycasterCtx,
      audioManager,
      hud,
      modalManager,
      isLoopRunning: () => rafId !== null
    };

    resumeLoop();
  } catch (error) {
    console.error('WebGL scene initialization failed:', error);
    hud.hideHint();
    showWebGLFallback(() => modalManager.open('QUICK_CV'));
  }
}

bootstrap();
