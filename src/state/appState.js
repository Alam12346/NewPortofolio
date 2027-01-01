/**
 * Single centralized application state store.
 */
export const appState = {
  cameraMode: 'OVERVIEW', // 'OVERVIEW' | 'PC_ZOOM'
  activeModal: null, // null | 'ABOUT' | 'PROJECTS' | 'SERTIFIKAT' | 'LOCATION' | 'QUICK_CV'
  coffeeState: 'clean', // 'clean' | 'spilled'
  isMuted: true,
  graphicsQuality: 'high', // 'high' | 'low'
  hasInteracted: false,
  data: {
    about: null,
    projects: [],
    certificates: [],
    characters: [],
    location: null
  }
};
