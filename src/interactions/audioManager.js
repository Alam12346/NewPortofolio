/**
 * Manages audio playback with mute-by-default and safe "#" URL guarding (Rules 3.1 & 3.2).
 */
export function createAudioManager(appState, { onMuteChange } = {}) {
  const audioCache = new Map();

  function isPlayableUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    return trimmed.length > 0 && !trimmed.startsWith('#');
  }

  function playUrl(url, volume = 0.7) {
    if (appState.isMuted || !isPlayableUrl(url)) {
      return false;
    }

    try {
      let audio = audioCache.get(url);
      if (!audio) {
        audio = new Audio(url);
        audio.preload = 'none';
        audioCache.set(url, audio);
      }
      audio.volume = volume;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Silently guard autoplay/missing-audio errors without polluting console
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  function playCharacterQuote(characterData) {
    if (!characterData) return { playedAudio: false, reason: 'missing' };

    if (appState.isMuted) {
      return { playedAudio: false, reason: 'muted' };
    }

    if (!isPlayableUrl(characterData.soundUrl)) {
      return { playedAudio: false, reason: 'placeholder' };
    }

    const played = playUrl(characterData.soundUrl, 0.75);
    return { playedAudio: played, reason: played ? 'ok' : 'blocked' };
  }

  function setMuted(nextMuted) {
    appState.isMuted = Boolean(nextMuted);
    if (appState.isMuted) {
      for (const audio of audioCache.values()) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignore pause errors
        }
      }
    }
    onMuteChange?.(appState.isMuted);
    return appState.isMuted;
  }

  function toggleMute() {
    return setMuted(!appState.isMuted);
  }

  return {
    isPlayableUrl,
    playUrl,
    playCharacterQuote,
    setMuted,
    toggleMute,
    isMuted: () => appState.isMuted
  };
}
