'use client';

import { create } from 'zustand';
import type {
  Language,
  AppModule,
  ViewingMode,
  EngineeringLayer,
  GeoLayerId,
  SimulationParams,
  InspectableObject,
} from '@/types/clinic';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS } from '@/engines/simulationEngine';
import { TOUR_CHAPTERS, TOTAL_TOUR_DURATION_SEC, getChapterAtTime } from '@/data/tourChapters';

export interface SimulatorStoreState {
  // Opening & core navigation
  hasStarted: boolean;
  language: Language;
  activeModule: AppModule;
  viewingMode: ViewingMode;
  graphicsQuality: 'standard' | 'high';

  // Geographic state
  activeGeoStopId: string;
  activeGeoLayers: Record<GeoLayerId, boolean>;
  transitioningToClinic: boolean;

  // Engineering & inspection
  activeEngineeringLayer: EngineeringLayer | null;
  selectedObject: InspectableObject | null;
  panelOpen: boolean;

  // Simulation state
  simParams: SimulationParams;
  activePreset: 'normal' | 'karhutla' | 'filter_loss' | 'power_outage' | 'custom';
  simTimeMin: number;
  simPlaying: boolean;

  // Guided tour authoritative timeline
  tourActive: boolean;
  tourPlaying: boolean;
  tourElapsedSec: number;
  tourSpeed: number;
  narrationEnabled: boolean;
  subtitlesEnabled: boolean;
  cameraResetNonce: number;

  // Actions
  setLanguage: (lang: Language) => void;
  setActiveModule: (mod: AppModule) => void;
  setViewingMode: (mode: ViewingMode) => void;
  setGraphicsQuality: (q: 'standard' | 'high') => void;
  setActiveGeoStopId: (id: string) => void;
  toggleGeoLayer: (layer: GeoLayerId) => void;
  setActiveEngineeringLayer: (layer: EngineeringLayer | null) => void;
  setSelectedObject: (obj: InspectableObject | null) => void;
  setPanelOpen: (open: boolean) => void;

  updateSimParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  applyScenarioPreset: (preset: 'normal' | 'karhutla' | 'filter_loss' | 'power_outage') => void;
  resetSimDefaults: () => void;
  setSimTimeMin: (t: number) => void;
  advanceSimTime: (deltaMin: number) => void;
  setSimPlaying: (playing: boolean) => void;

  // Guided Tour actions
  startGuidedTour: () => void;
  exploreFreely: () => void;
  toggleTourPlay: () => void;
  restartTour: () => void;
  exitTour: () => void;
  seekTour: (sec: number) => void;
  goToChapter: (index: number) => void;
  nextChapter: () => void;
  prevChapter: () => void;
  tickTour: (deltaSec: number) => void;
  setTourSpeed: (speed: number) => void;
  toggleNarration: () => void;
  toggleSubtitles: () => void;
  triggerCameraReset: () => void;
  enterClinicFromMap: () => void;
}

function applyChapterState(
  sec: number,
  currentParams: SimulationParams
): Partial<SimulatorStoreState> {
  const ch = getChapterAtTime(sec);
  const localProgress = (sec - ch.startSec) / Math.max(1, ch.durationSec);

  const updates: Partial<SimulatorStoreState> = {
    activeModule: ch.module,
  };

  if (ch.viewingMode) {
    updates.viewingMode = ch.viewingMode;
  }

  if (ch.id === 'ch1-location') {
    const stops = ['indonesia', 'sumatra', 'riau', 'pelalawan', 'kerumutan', 'pangkalan-panduk'];
    const stopIdx = Math.min(stops.length - 1, Math.floor(localProgress * stops.length));
    updates.activeGeoStopId = stops[stopIdx];
  } else if (ch.geoStopId) {
    updates.activeGeoStopId = ch.geoStopId;
  }

  if (ch.scenarioPreset) {
    updates.simParams = {
      ...currentParams,
      ...SCENARIO_PRESETS[ch.scenarioPreset],
    };
    updates.activePreset = ch.scenarioPreset;
  }

  if (ch.engineeringLayer !== undefined) {
    updates.activeEngineeringLayer = ch.engineeringLayer;
  } else if (ch.module !== 'teknologi') {
    updates.activeEngineeringLayer = null;
  }

  // Deterministic simulation clock mapping for operational chapters
  if (ch.id === 'ch5-journey') {
    updates.simTimeMin = Math.round(12 + localProgress * 75);
  } else if (ch.id === 'ch6-normal') {
    updates.simTimeMin = Math.round(90 + localProgress * 150);
  } else if (ch.id === 'ch7-karhutla') {
    updates.simTimeMin = Math.round(120 + localProgress * 180);
  } else if (ch.id === 'ch8-resilience') {
    updates.simTimeMin = 210;
  }

  return updates;
}

export const useSimulatorStore = create<SimulatorStoreState>((set, get) => ({
  hasStarted: false,
  language: 'id',
  activeModule: 'lokasi',
  viewingMode: 'cutaway',
  graphicsQuality: 'high',

  activeGeoStopId: 'indonesia',
  activeGeoLayers: {
    boundaries: true,
    facilities: true,
    candidate: true,
    population: false,
    transport: false,
    accessibility: false,
    karhutla: false,
    monitoring: false,
  },
  transitioningToClinic: false,

  activeEngineeringLayer: null,
  selectedObject: null,
  panelOpen: true,

  simParams: { ...DEFAULT_SIMULATION_PARAMS },
  activePreset: 'normal',
  simTimeMin: 95,
  simPlaying: true,

  tourActive: false,
  tourPlaying: false,
  tourElapsedSec: 0,
  tourSpeed: 1,
  narrationEnabled: true,
  subtitlesEnabled: true,
  cameraResetNonce: 0,

  setLanguage: (language) => set({ language }),

  setActiveModule: (activeModule) =>
    set((s) => ({
      activeModule,
      hasStarted: true,
      panelOpen: true,
      viewingMode:
        activeModule === 'teknologi'
          ? 'engineering'
          : activeModule === 'alur' || activeModule === 'simulasi'
          ? 'cutaway'
          : activeModule === 'model3d' && s.activeModule === 'lokasi'
          ? 'exterior'
          : s.viewingMode,
      activeEngineeringLayer:
        activeModule === 'teknologi' ? s.activeEngineeringLayer ?? 'filtration' : null,
    })),

  setViewingMode: (viewingMode) =>
    set((s) => ({
      viewingMode,
      activeEngineeringLayer:
        viewingMode === 'engineering' ? s.activeEngineeringLayer ?? 'filtration' : s.activeEngineeringLayer,
    })),

  setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),

  setActiveGeoStopId: (activeGeoStopId) => set({ activeGeoStopId }),

  toggleGeoLayer: (layer) =>
    set((s) => ({
      activeGeoLayers: {
        ...s.activeGeoLayers,
        [layer]: !s.activeGeoLayers[layer],
      },
    })),

  setActiveEngineeringLayer: (activeEngineeringLayer) => set({ activeEngineeringLayer }),

  setSelectedObject: (selectedObject) => set({ selectedObject }),

  setPanelOpen: (panelOpen) => set({ panelOpen }),

  updateSimParam: (key, value) =>
    set((s) => ({
      simParams: { ...s.simParams, [key]: value },
      activePreset: 'custom',
    })),

  applyScenarioPreset: (preset) =>
    set((s) => ({
      simParams: { ...s.simParams, ...SCENARIO_PRESETS[preset] },
      activePreset: preset,
    })),

  resetSimDefaults: () =>
    set({
      simParams: { ...DEFAULT_SIMULATION_PARAMS },
      activePreset: 'normal',
      simTimeMin: 95,
    }),

  setSimTimeMin: (simTimeMin) => set({ simTimeMin }),

  advanceSimTime: (deltaMin) =>
    set((s) => {
      const horizon = Math.max(60, s.simParams.operatingHours * 60);
      let next = s.simTimeMin + deltaMin;
      if (next > horizon) next = 0;
      return { simTimeMin: next };
    }),

  setSimPlaying: (simPlaying) => set({ simPlaying }),

  startGuidedTour: () => {
    const base = { ...DEFAULT_SIMULATION_PARAMS };
    const chUpdates = applyChapterState(0, base);
    set({
      hasStarted: true,
      tourActive: true,
      tourPlaying: true,
      tourElapsedSec: 0,
      selectedObject: null,
      panelOpen: false,
      simParams: base,
      ...chUpdates,
    });
  },

  exploreFreely: () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    set({
      hasStarted: true,
      tourActive: false,
      tourPlaying: false,
      activeModule: 'lokasi',
      activeGeoStopId: 'pangkalan-panduk',
      panelOpen: !isMobile,
    });
  },

  toggleTourPlay: () =>
    set((s) => ({
      tourPlaying: !s.tourPlaying,
    })),

  restartTour: () => {
    const base = { ...DEFAULT_SIMULATION_PARAMS };
    const chUpdates = applyChapterState(0, base);
    set({
      tourActive: true,
      tourPlaying: true,
      tourElapsedSec: 0,
      selectedObject: null,
      simParams: base,
      ...chUpdates,
    });
  },

  exitTour: () =>
    set({
      tourActive: false,
      tourPlaying: false,
      panelOpen: true,
    }),

  seekTour: (sec) => {
    const clamped = Math.max(0, Math.min(TOTAL_TOUR_DURATION_SEC - 0.1, sec));
    const s = get();
    const chUpdates = applyChapterState(clamped, s.simParams);
    set({
      tourElapsedSec: clamped,
      selectedObject: null,
      ...chUpdates,
    });
  },

  goToChapter: (index) => {
    const clampedIdx = Math.max(0, Math.min(TOUR_CHAPTERS.length - 1, index));
    const ch = TOUR_CHAPTERS[clampedIdx];
    get().seekTour(ch.startSec + 0.05);
  },

  nextChapter: () => {
    const current = getChapterAtTime(get().tourElapsedSec);
    if (current.index < TOUR_CHAPTERS.length - 1) {
      get().goToChapter(current.index + 1);
    }
  },

  prevChapter: () => {
    const current = getChapterAtTime(get().tourElapsedSec);
    if (current.index > 0) {
      get().goToChapter(current.index - 1);
    } else {
      get().goToChapter(0);
    }
  },

  tickTour: (deltaSec) => {
    const s = get();
    if (!s.tourActive || !s.tourPlaying) return;
    const nextSec = s.tourElapsedSec + deltaSec * s.tourSpeed;
    if (nextSec >= TOTAL_TOUR_DURATION_SEC) {
      set({
        tourElapsedSec: TOTAL_TOUR_DURATION_SEC,
        tourPlaying: false,
      });
      return;
    }
    const chUpdates = applyChapterState(nextSec, s.simParams);
    set({
      tourElapsedSec: nextSec,
      ...chUpdates,
    });
  },

  setTourSpeed: (tourSpeed) => set({ tourSpeed }),

  toggleNarration: () => set((s) => ({ narrationEnabled: !s.narrationEnabled })),

  toggleSubtitles: () => set((s) => ({ subtitlesEnabled: !s.subtitlesEnabled })),

  triggerCameraReset: () => set((s) => ({ cameraResetNonce: s.cameraResetNonce + 1 })),

  enterClinicFromMap: () => {
    set({ transitioningToClinic: true, hasStarted: true });
    setTimeout(() => {
      set({
        activeModule: 'model3d',
        viewingMode: 'exterior',
        transitioningToClinic: false,
        panelOpen: true,
      });
    }, 850);
  },
}));
