import { create } from 'zustand'
import { loadConfig, saveConfig } from '../lib/savedConfig.js'

/** Configuration de départ : celle d'une première visite, et de « Configurer de zéro ». */
const DEFAULTS = {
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
}

/**
 * Configuration du clavier : une seule source de vérité,
 * lue par la scène 3D, le panneau d'options et le prix.
 * Au démarrage, on reprend celle enregistrée dans le navigateur.
 */
export const useConfig = create((set) => ({
  ...loadConfig(DEFAULTS),
  soundOn: true, // son des switchs (bouton dans l'aperçu 3D)

  setLayout: (layoutId) => set({ layoutId }),
  setCaseMaterial: (caseMaterial) => set({ caseMaterial }),
  setCaseColor: (caseColor) => set({ caseColor }),
  setKeycapMaterial: (keycapMaterial) => set({ keycapMaterial }),
  setSwitch: (switchId) => set({ switchId }),
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),
  /** Repart de la configuration de départ (le choix du son est gardé). */
  reset: () => set(DEFAULTS),
  /** Charge un modèle prédéfini (page Claviers) avant d'ouvrir le configurateur. */
  applyPreset: ({ layoutId, caseMaterial, caseColor, keycapMaterial, colors, switchId }) =>
    set({ layoutId, caseMaterial, caseColor, keycapMaterial, colors: { ...colors }, switchId }),
  setZoneColor: (zone, color) => set((state) => ({ colors: { ...state.colors, [zone]: color } })),
}))

// Chaque changement est enregistré aussitôt : un choix, un modèle ou « Configurer de zéro » remplace le précédent.
useConfig.subscribe(saveConfig)
