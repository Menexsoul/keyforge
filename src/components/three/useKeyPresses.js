import { useCallback, useEffect, useRef } from 'react'
import catalog from '../../data/catalog.json'
import { useConfig } from '../../store/useConfig'
import { findKeyIndex } from '../../lib/keyCodes'
import { playSwitch } from '../../lib/switchSound'
import { keyOfVertex, offsetKey } from './keyboardMeshes'

const MM_PER_UNIT = 19.05 // 1u = 19,05 mm : la course du switch (en mm) devient une distance 3D

// Touches qui font défiler la page : bloquées seulement quand le focus n'est sur aucun élément
const SCROLL_KEYS = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
])

// Touches qui servent à naviguer ou à lancer un raccourci : elles s'enfoncent en 3D, mais sans bruit
const SILENT_KEYS = new Set([
  'Tab',
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
])

/** Pendant la saisie d'un texte, on laisse le clavier tranquille. */
const isTextField = (el) => el?.closest?.('input:not([type="radio"]), textarea, select, [contenteditable="true"]')

/**
 * Taper sur son vrai clavier (ou cliquer une keycap) enfonce la touche en 3D
 * de la course réelle du switch choisi, et joue son son.
 * Renvoie le gestionnaire de clic à poser sur le mesh des keycaps.
 */
export function useKeyPresses({ keys, caps, legends, invalidate }) {
  const pressed = useRef(new Map()) // index de touche -> { dy : déplacement appliqué, silent }

  const press = useCallback(
    (index, silent = false) => {
      if (index < 0 || pressed.current.has(index)) return
      const { switchId, soundOn } = useConfig.getState()
      const travel = catalog.switches.find((s) => s.id === switchId).travel
      const dy = -travel / MM_PER_UNIT
      offsetKey(caps, index, dy)
      offsetKey(legends, index, dy)
      pressed.current.set(index, { dy, silent })
      invalidate()
      const key = keys[index]
      if (soundOn && !silent) playSwitch(switchId, 'down', { big: key.w >= 2 || key.h >= 2 })
    },
    [keys, caps, legends, invalidate],
  )

  const release = useCallback(
    (index) => {
      const key = pressed.current.get(index)
      if (!key) return
      offsetKey(caps, index, -key.dy)
      offsetKey(legends, index, -key.dy)
      pressed.current.delete(index)
      invalidate()
      const { switchId, soundOn } = useConfig.getState()
      if (soundOn && !key.silent) playSwitch(switchId, 'up')
    },
    [caps, legends, invalidate],
  )

  useEffect(() => {
    const held = new Map() // code physique -> index de touche
    const releaseAll = () => {
      for (const index of [...pressed.current.keys()]) release(index)
      held.clear()
    }
    const onKeyDown = (e) => {
      if (isTextField(e.target) || document.querySelector('dialog[open]')) return // récapitulatif ouvert : clavier 3D au repos
      const silent = SILENT_KEYS.has(e.code)
      if ((e.ctrlKey || e.altKey || e.metaKey) && !silent) return // raccourci (Ctrl + C…) : ce n'est pas de la frappe
      if (SCROLL_KEYS.has(e.code) && e.target === document.body) e.preventDefault()
      if (e.repeat) return // touche maintenue : une seule frappe
      const index = findKeyIndex(keys, e.code)
      if (index < 0) return
      held.set(e.code, index)
      press(index, silent)
    }
    const onKeyUp = (e) => {
      if (!held.has(e.code)) return
      release(held.get(e.code))
      held.delete(e.code)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', releaseAll) // fenêtre quittée touche enfoncée : on relève tout
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', releaseAll)
      releaseAll()
    }
  }, [keys, press, release])

  // Clic ou toucher sur une keycap : enfoncée tant que le doigt ou le bouton reste appuyé
  return useCallback(
    (e) => {
      const index = keyOfVertex(caps, e.face?.a ?? -1)
      if (index < 0) return
      press(index)
      const stop = new AbortController()
      const up = () => {
        release(index)
        stop.abort()
      }
      window.addEventListener('pointerup', up, { signal: stop.signal })
      window.addEventListener('pointercancel', up, { signal: stop.signal })
    },
    [caps, press, release],
  )
}
