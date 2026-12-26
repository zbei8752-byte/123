import type { PersistedWardrobeState } from '../types/wardrobe';

const STORAGE_KEY = 'muse_gravity_wardrobe_v2';

export const DEFAULT_WARDROBE_STATE: PersistedWardrobeState = {
  version: 2,
  favorites: [],
  diary: [],
  customOutfits: [],
  customLooks: [],
  settings: {
    orbitMotion: true,
    soundEnabled: true,
    velvetLamp: false,
    stageMode: 'both',
  },
  lastOutfitId: '',
  lastCriteria: {
    weather: 'sunny',
    mood: 'sweet',
    energy: 68,
  },
  activeAccessories: [],
  equippedByOutfit: {},
  uploadedWornImages: {},
};

export function loadWardrobeState(): PersistedWardrobeState {
  if (typeof window === 'undefined') return DEFAULT_WARDROBE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WARDROBE_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedWardrobeState>;
    return {
      ...DEFAULT_WARDROBE_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_WARDROBE_STATE.settings,
        ...(parsed.settings ?? {}),
      },
      lastCriteria: {
        ...DEFAULT_WARDROBE_STATE.lastCriteria,
        ...(parsed.lastCriteria ?? {}),
      },
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      customOutfits: Array.isArray(parsed.customOutfits) ? parsed.customOutfits : [],
      customLooks: Array.isArray(parsed.customLooks) ? parsed.customLooks : [],
      activeAccessories: Array.isArray(parsed.activeAccessories)
        ? parsed.activeAccessories
        : [],
      equippedByOutfit:
        parsed.equippedByOutfit && typeof parsed.equippedByOutfit === 'object'
          ? parsed.equippedByOutfit
          : {},
      uploadedWornImages:
        parsed.uploadedWornImages && typeof parsed.uploadedWornImages === 'object'
          ? parsed.uploadedWornImages
          : {},
    };
  } catch {
    return DEFAULT_WARDROBE_STATE;
  }
}

export function saveWardrobeState(state: PersistedWardrobeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
