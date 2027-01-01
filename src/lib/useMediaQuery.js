import { useCallback, useSyncExternalStore } from 'react'

/** Dit si une requête média CSS est vraie, et suit ses changements (fenêtre redimensionnée, téléphone tourné). */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
