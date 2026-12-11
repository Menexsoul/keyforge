import { create } from 'zustand'

/**
 * Configuration du clavier : une seule source de vérité,
 * lue par la scène 3D, le panneau d'options et (plus tard) le prix.
 */
export const useConfig = create((set) => ({
  layoutId: '75',
  caseMaterial: 'alu',
  caseColor: '#3a3f47',
  keycapMaterial: 'pbt',
  colors: {
    alpha: '#e8e4dc',
    mod: '#3a3f47',
    accent: '#ff5a1f',
  },
  switchId: 'anvil',
  soundOn: true, // son des switchs (bouton dans l'aperçu 3D)

  setLayout: (layoutId) => set({ layoutId }),
  setCaseMaterial: (caseMaterial) => set({ caseMaterial }),
  setCaseColor: (caseColor) => set({ caseColor }),
  setKeycapMaterial: (keycapMaterial) => set({ keycapMaterial }),
  setSwitch: (switchId) => set({ switchId }),
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),
  /** Charge un modèle prédéfini (page Claviers) avant d'ouvrir le configurateur. */
  applyPreset: ({ layoutId, caseMaterial, caseColor, keycapMaterial, colors, switchId }) =>
    set({ layoutId, caseMaterial, caseColor, keycapMaterial, colors: { ...colors }, switchId }),
  setZoneColor: (zone, color) => set((state) => ({ colors: { ...state.colors, [zone]: color } })),
}))
