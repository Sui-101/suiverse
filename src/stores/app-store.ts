import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

interface AppState {
  activeNodeId: string | null
  focusPosition: [number, number, number] | null
  cameraPosition: [number, number, number]
  
  isOceanLoading: boolean
  sidebarOpen: boolean
  
  performanceMode: 'high' | 'medium' | 'low'
  particleCount: number
  
  setActiveNode: (id: string | null) => void
  setFocusPosition: (pos: [number, number, number] | null) => void
  setCameraPosition: (pos: [number, number, number]) => void
  setPerformanceMode: (mode: 'high' | 'medium' | 'low') => void
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    activeNodeId: null,
    focusPosition: null,
    cameraPosition: [0, 0, 10],
    isOceanLoading: true,
    sidebarOpen: false,
    performanceMode: 'high',
    particleCount: 1000,
    
    // Actions
    setActiveNode: (id) => {
      set({ activeNodeId: id })
      if (typeof window !== 'undefined') {
        window.analytics?.track('node_selected', { nodeId: id })
      }
    },
    
    setFocusPosition: (pos) => set({ focusPosition: pos }),
    setCameraPosition: (pos) => set({ cameraPosition: pos }),
    
    setPerformanceMode: (mode) => {
      const particleCounts = { high: 1000, medium: 500, low: 100 }
      set({ 
        performanceMode: mode, 
        particleCount: particleCounts[mode] 
      })
    }
  }))
)
