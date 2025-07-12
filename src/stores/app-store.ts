import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

// Ocean Performance Settings Interface
interface PerformanceSettings {
  fishCount: number;
  particleCount: number;
  enableAdvancedShaders: boolean;
  enableEnvironmentalEffects: boolean;
  shadowQuality: 'low' | 'medium' | 'high';
  enableLOD: boolean;
  renderDistance: number;
  bubbleCount: number;
  enableCaustics: boolean;
  waterQuality: 'low' | 'medium' | 'high';
}

// Enhanced App State Interface
interface AppState {
  // Existing state
  activeNodeId: string | null
  focusPosition: [number, number, number] | null
  cameraPosition: [number, number, number]
  
  isOceanLoading: boolean
  sidebarOpen: boolean
  
  performanceMode: 'high' | 'medium' | 'low'
  particleCount: number
  
  // New Ocean-specific state
  performanceSettings: PerformanceSettings
  isOceanLoaded: boolean
  fishModelsLoaded: number
  totalFishModels: number
  autoPerformanceAdjustment: boolean
  lastFPSCheck: number
  fpsHistory: number[]
  
  // Existing actions
  setActiveNode: (id: string | null) => void
  setFocusPosition: (pos: [number, number, number] | null) => void
  setCameraPosition: (pos: [number, number, number]) => void
  setPerformanceMode: (mode: 'high' | 'medium' | 'low') => void
  
  // New Ocean actions
  setOceanLoaded: (loaded: boolean) => void
  incrementFishModelsLoaded: () => void
  setTotalFishModels: (total: number) => void
  updateFPS: (fps: number) => void
  toggleAutoPerformanceAdjustment: () => void
  resetPerformanceSettings: () => void
  updatePerformanceSetting: <K extends keyof PerformanceSettings>(
    key: K, 
    value: PerformanceSettings[K]
  ) => void
}

// Performance presets
const PERFORMANCE_PRESETS: Record<'low' | 'medium' | 'high', PerformanceSettings> = {
  low: {
    fishCount: 40,
    particleCount: 300,
    enableAdvancedShaders: false,
    enableEnvironmentalEffects: false,
    shadowQuality: 'low',
    enableLOD: true,
    renderDistance: 80,
    bubbleCount: 100,
    enableCaustics: false,
    waterQuality: 'low'
  },
  medium: {
    fishCount: 80,
    particleCount: 800,
    enableAdvancedShaders: true,
    enableEnvironmentalEffects: true,
    shadowQuality: 'medium',
    enableLOD: true,
    renderDistance: 120,
    bubbleCount: 200,
    enableCaustics: true,
    waterQuality: 'medium'
  },
  high: {
    fishCount: 120,
    particleCount: 1500,
    enableAdvancedShaders: true,
    enableEnvironmentalEffects: true,
    shadowQuality: 'high',
    enableLOD: false,
    renderDistance: 200,
    bubbleCount: 300,
    enableCaustics: true,
    waterQuality: 'high'
  }
};

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // Existing initial state
    activeNodeId: null,
    focusPosition: null,
    cameraPosition: [0, 0, 10],
    isOceanLoading: true,
    sidebarOpen: false,
    performanceMode: 'high',
    particleCount: 1000,
    
    // New Ocean initial state
    performanceSettings: PERFORMANCE_PRESETS.high,
    isOceanLoaded: false,
    fishModelsLoaded: 0,
    totalFishModels: 3, // Based on your fish models
    autoPerformanceAdjustment: true,
    lastFPSCheck: 0,
    fpsHistory: [],
    
    // Existing actions
    setActiveNode: (id) => {
      set({ activeNodeId: id })
      if (typeof window !== 'undefined') {
        window.analytics?.track('node_selected', { nodeId: id })
      }
    },
    
    setFocusPosition: (pos) => set({ focusPosition: pos }),
    setCameraPosition: (pos) => set({ cameraPosition: pos }),
    
    // Enhanced setPerformanceMode with ocean settings
    setPerformanceMode: (mode) => {
      const settings = PERFORMANCE_PRESETS[mode];
      
      set({ 
        performanceMode: mode, 
        particleCount: settings.particleCount,
        performanceSettings: settings
      });
      
      // Log performance change for analytics
      if (typeof window !== 'undefined') {
        window.analytics?.track('performance_mode_changed', { 
          mode, 
          fishCount: settings.fishCount,
          particleCount: settings.particleCount 
        });
      }
      
      console.log(`Performance mode changed to ${mode}:`, settings);
    },
    
    // New Ocean actions
    setOceanLoaded: (loaded) => {
      set({ isOceanLoaded: loaded, isOceanLoading: !loaded });
      
      if (loaded && typeof window !== 'undefined') {
        window.analytics?.track('ocean_loaded', { 
          performanceMode: get().performanceMode,
          fishModelsLoaded: get().fishModelsLoaded,
          totalFishModels: get().totalFishModels
        });
      }
    },
    
    incrementFishModelsLoaded: () => {
      const current = get().fishModelsLoaded;
      const total = get().totalFishModels;
      const newCount = current + 1;
      
      set({ fishModelsLoaded: newCount });
      
      // Check if all models are loaded
      if (newCount >= total) {
        console.log('All fish models loaded successfully');
        if (typeof window !== 'undefined') {
          window.analytics?.track('all_fish_models_loaded', { 
            totalModels: total,
            performanceMode: get().performanceMode 
          });
        }
      }
    },
    
    setTotalFishModels: (total) => set({ totalFishModels: total }),
    
    updateFPS: (fps) => {
      const { fpsHistory, autoPerformanceAdjustment, performanceMode } = get();
      
      // Update FPS history (keep last 10 readings)
      const newHistory = [...fpsHistory, fps].slice(-10);
      set({ fpsHistory: newHistory, lastFPSCheck: Date.now() });
      
      // Auto-adjust performance if enabled
      if (autoPerformanceAdjustment && newHistory.length >= 5) {
        const avgFPS = newHistory.reduce((sum, f) => sum + f, 0) / newHistory.length;
        
        // Performance degradation detection
        if (avgFPS < 25 && performanceMode !== 'low') {
          console.warn(`Performance degradation detected (${avgFPS.toFixed(1)} FPS), switching to lower quality`);
          
          if (performanceMode === 'high') {
            get().setPerformanceMode('medium');
          } else if (performanceMode === 'medium') {
            get().setPerformanceMode('low');
          }
        }
        // Performance improvement detection (more conservative)
        else if (avgFPS > 55 && newHistory.every(f => f > 50)) {
          if (performanceMode === 'low') {
            console.log(`Performance improved (${avgFPS.toFixed(1)} FPS), switching to medium quality`);
            get().setPerformanceMode('medium');
          } else if (performanceMode === 'medium') {
            console.log(`Performance excellent (${avgFPS.toFixed(1)} FPS), switching to high quality`);
            get().setPerformanceMode('high');
          }
        }
      }
    },
    
    toggleAutoPerformanceAdjustment: () => {
      const current = get().autoPerformanceAdjustment;
      set({ autoPerformanceAdjustment: !current });
      
      console.log(`Auto performance adjustment ${!current ? 'enabled' : 'disabled'}`);
      
      if (typeof window !== 'undefined') {
        window.analytics?.track('auto_performance_toggled', { 
          enabled: !current 
        });
      }
    },
    
    resetPerformanceSettings: () => {
      const mode = get().performanceMode;
      const defaultSettings = PERFORMANCE_PRESETS[mode];
      
      set({ 
        performanceSettings: defaultSettings,
        fpsHistory: [],
        lastFPSCheck: 0
      });
      
      console.log(`Performance settings reset to ${mode} defaults`);
    },
    
    updatePerformanceSetting: <K extends keyof PerformanceSettings>(
      key: K, 
      value: PerformanceSettings[K]
    ) => {
      const currentSettings = get().performanceSettings;
      const newSettings = { ...currentSettings, [key]: value };
      
      set({ performanceSettings: newSettings });
      
      console.log(`Performance setting updated: ${key} = ${value}`);
      
      if (typeof window !== 'undefined') {
        window.analytics?.track('performance_setting_changed', { 
          setting: key,
          value,
          performanceMode: get().performanceMode
        });
      }
    }
  }))
);

// Selector hooks for better performance
export const usePerformanceSettings = () => useAppStore(state => state.performanceSettings);
export const usePerformanceMode = () => useAppStore(state => state.performanceMode);
export const useOceanLoadingState = () => useAppStore(state => ({
  isOceanLoading: state.isOceanLoading,
  isOceanLoaded: state.isOceanLoaded,
  fishModelsLoaded: state.fishModelsLoaded,
  totalFishModels: state.totalFishModels
}));

// Utility function to get current performance preset
export const getCurrentPerformancePreset = (mode: 'low' | 'medium' | 'high') => {
  return PERFORMANCE_PRESETS[mode];
};

// Performance monitoring hook
export const usePerformanceMonitor = () => {
  const updateFPS = useAppStore(state => state.updateFPS);
  const fpsHistory = useAppStore(state => state.fpsHistory);
  const autoAdjustment = useAppStore(state => state.autoPerformanceAdjustment);
  
  return {
    updateFPS,
    fpsHistory,
    autoAdjustment,
    averageFPS: fpsHistory.length > 0 
      ? fpsHistory.reduce((sum, fps) => sum + fps, 0) / fpsHistory.length 
      : 0,
    minFPS: fpsHistory.length > 0 ? Math.min(...fpsHistory) : 0,
    maxFPS: fpsHistory.length > 0 ? Math.max(...fpsHistory) : 0
  };
};