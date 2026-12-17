import { create } from 'zustand';
import { APP_CONFIG, QualityLevel } from '../config/appConfig';
import { Language } from '../config/i18n';
import { loadStoredJSON, saveStoredJSON } from '../utils/webgl';

export type AppPhase = 'landing' | 'exploring';
export type CkasMode = 'idle' | 'demo' | 'heave' | 'roll';

export interface UserSettings {
  speedMultiplier: number; // 0.5 - 2.0
  mouseSensitivity: number; // 0.5 - 2.5 multiplier
  eyeHeight: number; // 1.4 - 1.85 m
  quality: QualityLevel;
  language: Language;
}

export interface ModelStats {
  meshCount: number;
  triangleCount: number;
  materialCount: number;
  drawCalls: number;
  boundsMin: [number, number, number];
  boundsMax: [number, number, number];
  boundsSize: [number, number, number];
  fileSizeMB: number;
}

export interface PickedMeshInfo {
  name: string;
  point: [number, number, number];
  distance: number;
}

const DEFAULT_SETTINGS: UserSettings = {
  speedMultiplier: 1.0,
  mouseSensitivity: 1.0,
  eyeHeight: APP_CONFIG.player.defaultEyeHeight,
  quality: 'medium',
  language: 'vi',
};

function getInitialDebugMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('debug') === '1';
  } catch {
    return false;
  }
}

interface AppState {
  phase: AppPhase;
  modelLoaded: boolean;
  loadProgress: number; // 0 - 100
  loadedBytes: number;
  totalBytes: number;
  loadError: string | null;
  retryNonce: number;
  webglLost: boolean;

  modelStats: ModelStats | null;
  isPointerLocked: boolean;
  menuOpen: boolean;
  settingsOpen: boolean;
  helpOpen: boolean;
  showInitialHint: boolean;
  fading: boolean;

  debugMode: boolean;
  fps: number;
  playerPos: [number, number, number];
  playerYaw: number;
  playerPitch: number;
  pickedMesh: PickedMeshInfo | null;
  toastMessage: string | null;

  respawnNonce: number;
  doorOpen: boolean;
  nearDoor: boolean;
  machineActive: Record<string, boolean>;
  ckasMode: CkasMode;
  nearestMachineId: string | null;
  selectedMachineId: string | null;
  settings: UserSettings;

  // Actions
  enterLab: () => void;
  exitToLanding: () => void;
  setLoadProgress: (progress: number, loadedBytes: number, totalBytes: number) => void;
  setModelLoaded: (stats: ModelStats) => void;
  setLoadError: (error: string | null) => void;
  retryLoad: () => void;
  setWebglLost: (lost: boolean) => void;

  setPointerLocked: (locked: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  dismissInitialHint: () => void;
  triggerFade: () => void;

  toggleDebugMode: () => void;
  setFps: (fps: number) => void;
  setPlayerTelemetry: (pos: [number, number, number], yaw: number, pitch: number) => void;
  setPickedMesh: (info: PickedMeshInfo | null) => void;
  showToast: (msg: string) => void;

  triggerRespawn: () => void;
  setDoorOpen: (open: boolean) => void;
  toggleDoor: () => void;
  setNearDoor: (near: boolean) => void;
  toggleMachineMotion: (id: string) => void;
  setCkasMode: (mode: CkasMode) => void;
  setNearestMachineId: (id: string | null) => void;
  setSelectedMachineId: (id: string | null) => void;
  toggleLanguage: () => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetSettings: () => void;
}

let toastTimer: number | undefined;
let fadeTimer: number | undefined;

export const useAppStore = create<AppState>((set, get) => ({
  phase: 'landing',
  modelLoaded: false,
  loadProgress: 0,
  loadedBytes: 0,
  totalBytes: 0,
  loadError: null,
  retryNonce: 0,
  webglLost: false,

  modelStats: null,
  isPointerLocked: false,
  menuOpen: false,
  settingsOpen: false,
  helpOpen: false,
  showInitialHint: true,
  fading: false,

  debugMode: getInitialDebugMode(),
  fps: 60,
  playerPos: [...APP_CONFIG.spawn.position],
  playerYaw: APP_CONFIG.spawn.yaw,
  playerPitch: APP_CONFIG.spawn.pitch,
  pickedMesh: null,
  toastMessage: null,

  respawnNonce: 0,
  doorOpen: false,
  nearDoor: false,
  machineActive: {
    ckas: false,
    nao_v6: false,
    hexapod: false,
    inmoov_arm: false,
  },
  ckasMode: 'idle',
  nearestMachineId: null,
  selectedMachineId: null,
  settings: loadStoredJSON<UserSettings>(APP_CONFIG.storageKey, DEFAULT_SETTINGS),

  enterLab: () => {
    get().triggerFade();
    set({
      phase: 'exploring',
      menuOpen: false,
      settingsOpen: false,
      helpOpen: false,
      showInitialHint: true,
    });
  },

  exitToLanding: () => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    get().triggerFade();
    set({
      phase: 'landing',
      menuOpen: false,
      settingsOpen: false,
      helpOpen: false,
    });
  },

  setLoadProgress: (progress, loadedBytes, totalBytes) =>
    set({ loadProgress: Math.min(100, Math.max(0, progress)), loadedBytes, totalBytes }),

  setModelLoaded: (stats) =>
    set({ modelLoaded: true, loadProgress: 100, loadError: null, modelStats: stats }),

  setLoadError: (error) => set({ loadError: error }),

  retryLoad: () =>
    set((s) => ({
      loadError: null,
      modelLoaded: false,
      loadProgress: 0,
      loadedBytes: 0,
      totalBytes: 0,
      retryNonce: s.retryNonce + 1,
    })),

  setWebglLost: (lost) => set({ webglLost: lost }),

  setPointerLocked: (locked) => set({ isPointerLocked: locked }),

  setMenuOpen: (open) => {
    if (open && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ menuOpen: open, settingsOpen: open ? get().settingsOpen : false });
  },

  setSettingsOpen: (open) => set({ settingsOpen: open }),

  setHelpOpen: (open) => set({ helpOpen: open }),

  dismissInitialHint: () => set({ showInitialHint: false }),

  triggerFade: () => {
    if (fadeTimer) window.clearTimeout(fadeTimer);
    set({ fading: true });
    fadeTimer = window.setTimeout(() => set({ fading: false }), 320);
  },

  toggleDebugMode: () => set((s) => ({ debugMode: !s.debugMode })),

  setFps: (fps) => set({ fps }),

  setPlayerTelemetry: (pos, yaw, pitch) =>
    set({ playerPos: pos, playerYaw: yaw, playerPitch: pitch }),

  setPickedMesh: (info) => set({ pickedMesh: info }),

  showToast: (msg) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toastMessage: msg });
    toastTimer = window.setTimeout(() => set({ toastMessage: null }), 2600);
  },

  triggerRespawn: () => {
    get().triggerFade();
    set((s) => ({ respawnNonce: s.respawnNonce + 1 }));
  },

  setDoorOpen: (open) => set({ doorOpen: open }),

  toggleDoor: () => set((s) => ({ doorOpen: !s.doorOpen })),

  setNearDoor: (near) => {
    if (get().nearDoor !== near) set({ nearDoor: near });
  },

  toggleMachineMotion: (id) => {
    const cur = !!get().machineActive[id];
    const next = !cur;
    set((s) => ({
      machineActive: { ...s.machineActive, [id]: next },
      ckasMode: id === 'ckas' ? (next ? 'demo' : 'idle') : s.ckasMode,
    }));
  },

  setCkasMode: (mode) => {
    set((s) => ({
      ckasMode: mode,
      machineActive: { ...s.machineActive, ckas: mode !== 'idle' },
    }));
  },

  setNearestMachineId: (id) => {
    if (get().nearestMachineId !== id) set({ nearestMachineId: id });
  },

  setSelectedMachineId: (id) => {
    if (id && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({ selectedMachineId: id });
  },

  toggleLanguage: () => {
    const nextLang: Language = get().settings.language === 'vi' ? 'en' : 'vi';
    get().updateSettings({ language: nextLang });
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    saveStoredJSON(APP_CONFIG.storageKey, next);
    set({ settings: next });
  },

  resetSettings: () => {
    saveStoredJSON(APP_CONFIG.storageKey, DEFAULT_SETTINGS);
    set({ settings: DEFAULT_SETTINGS });
  },
}));
