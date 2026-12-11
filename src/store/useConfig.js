import { create } from 'zustand'

/**
 * Configuration du clavier : une seule source de vérité,
 * lue par la scène 3D, le panneau d'options et (plus tard) le prix.
 */
export const useConfig = create((set) => ({
  layoutId: '75',
  caseColor: '#3a3f47',
  colors: {
    alpha: '#e8e4dc',
    mod: '#3a3f47',
    accent: '#ff5a1f',
  },

  setLayout: (layoutId) => set({ layoutId }),
  setCaseColor: (caseColor) => set({ caseColor }),
  setZoneColor: (zone, color) =>
    set((state) => ({ colors: { ...state.colors, [zone]: color } })),
}))
