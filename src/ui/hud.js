/**
 * HUD controls: Mode CV Cepat, Audio Mute/Unmute, Graphics Quality (Tinggi/Hemat),
 * PC Zoom return button, toast feedback, and auto-fading initial hint.
 */
export function createHud(
  appState,
  { onOpenQuickCv, onToggleAudio, onToggleQuality, onReturnOverview } = {}
) {
  const hudRoot = document.getElementById('hud-root');
  if (!hudRoot) {
    return {
      showToast: () => {},
      setAudioMuted: () => {},
      setGraphicsQuality: () => {},
      setReturnVisible: () => {},
      hideHint: () => {}
    };
  }

  const topBar = document.createElement('div');
  topBar.className = 'hud-top-bar';

  const leftGroup = document.createElement('div');
  leftGroup.className = 'hud-group';

  const quickCvBtn = document.createElement('button');
  quickCvBtn.type = 'button';
  quickCvBtn.className = 'hud-pill-btn hud-cv-btn';
  quickCvBtn.textContent = '📄 Mode CV Cepat';
  quickCvBtn.addEventListener('click', () => onOpenQuickCv?.());

  const audioBtn = document.createElement('button');
  audioBtn.type = 'button';
  audioBtn.className = 'hud-pill-btn';
  audioBtn.setAttribute('aria-label', 'Toggle audio');

  const qualityBtn = document.createElement('button');
  qualityBtn.type = 'button';
  qualityBtn.className = 'hud-pill-btn';
  qualityBtn.setAttribute('aria-label', 'Toggle kualitas grafis');

  const returnBtn = document.createElement('button');
  returnBtn.type = 'button';
  returnBtn.className = 'hud-pill-btn hud-return-btn hidden';
  returnBtn.textContent = 'Kembali ke Kamar (Esc)';
  returnBtn.addEventListener('click', () => onReturnOverview?.());

  const hintEl = document.createElement('div');
  hintEl.className = 'hud-hint';
  hintEl.textContent = 'Geser layar untuk melihat sekitar • Ketuk benda bercahaya';

  const toastEl = document.createElement('div');
  toastEl.className = 'hud-toast hidden';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');

  function updateAudioLabel(muted) {
    audioBtn.textContent = muted ? '🔇 Audio: Mute' : '🔊 Audio: On';
    audioBtn.classList.toggle('is-active', !muted);
  }

  function updateQualityLabel(quality) {
    const isHigh = quality !== 'low';
    qualityBtn.textContent = isHigh ? '✨ Grafis: Tinggi' : '⚡ Grafis: Hemat';
    qualityBtn.classList.toggle('is-active', isHigh);
  }

  audioBtn.addEventListener('click', () => {
    const nextMuted = onToggleAudio ? onToggleAudio() : !appState.isMuted;
    updateAudioLabel(nextMuted);
  });

  qualityBtn.addEventListener('click', () => {
    const nextQuality = onToggleQuality
      ? onToggleQuality()
      : appState.graphicsQuality === 'high'
        ? 'low'
        : 'high';
    updateQualityLabel(nextQuality);
  });

  updateAudioLabel(appState.isMuted);
  updateQualityLabel(appState.graphicsQuality);

  leftGroup.append(quickCvBtn, audioBtn, qualityBtn);
  topBar.append(leftGroup, returnBtn);
  hudRoot.append(topBar, hintEl, toastEl);

  let toastTimer = null;
  function showToast(message, durationMs = 2800) {
    if (!message) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
      toastTimer = null;
    }, durationMs);
  }

  function hideHint() {
    if (!hintEl.classList.contains('is-hidden')) {
      hintEl.classList.add('is-hidden');
    }
  }

  return {
    showToast,
    setAudioMuted: updateAudioLabel,
    setGraphicsQuality: updateQualityLabel,
    setReturnVisible: (visible) => {
      returnBtn.classList.toggle('hidden', !visible);
    },
    hideHint
  };
}
