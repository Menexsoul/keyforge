import { useEffect, useRef, useState } from 'react'
import { playSwitch } from '../../lib/switchSound'
import { useConfig } from '../../store/useConfig'

const HOLD_DELAY = 250 // ms : au doigt, en dessous c'est peut-être le début d'un défilement
const MOVE_LIMIT = 8 // px : au-delà, le doigt fait défiler
const TAP_LENGTH = 110 // ms entre l'appui et le retour d'une frappe simple
const CLICK_WINDOW = 400 // ms : le « click » envoyé par le navigateur après un geste déjà joué

/**
 * Appui sur un switch du banc d'essai : enfoncé tant qu'on appuie, un son à l'appui, un autre au retour.
 * - Souris et clavier : le son part tout de suite.
 * - Doigt : rien au contact. Une touche brève sonne au lever, un appui long sonne après HOLD_DELAY ;
 *   si le doigt bouge ou si la page défile, rien n'est joué.
 * - Lecteur d'écran, commande vocale : ils n'envoient que « click », qui joue une frappe complète.
 */
export function useSwitchPress(switchId) {
  const [isDown, setIsDown] = useState(false)
  const gesture = useRef({ down: false, timer: 0, playedAt: -Infinity, x: 0, y: 0 })

  useEffect(() => {
    const g = gesture.current
    return () => clearTimeout(g.timer)
  }, [])

  const play = (phase) => useConfig.getState().soundOn && playSwitch(switchId, phase)

  const press = () => {
    clearTimeout(gesture.current.timer)
    if (gesture.current.down) return
    gesture.current.down = true
    setIsDown(true)
    play('down')
  }

  const release = ({ silent = false } = {}) => {
    clearTimeout(gesture.current.timer)
    if (!gesture.current.down) return
    gesture.current.down = false
    setIsDown(false)
    if (!silent) play('up')
  }

  /** Fin d'un geste déjà joué : le « click » qui suit ne doit pas le rejouer. */
  const finish = () => {
    gesture.current.playedAt = performance.now()
    release()
  }

  const handlers = {
    onPointerDown: (e) => {
      if (e.button !== 0) return
      if (e.pointerType === 'mouse') return press()
      release()
      gesture.current.x = e.clientX
      gesture.current.y = e.clientY
      gesture.current.timer = setTimeout(press, HOLD_DELAY)
    },
    onPointerMove: (e) => {
      if (e.pointerType === 'mouse' || gesture.current.down) return
      if (Math.hypot(e.clientX - gesture.current.x, e.clientY - gesture.current.y) > MOVE_LIMIT)
        clearTimeout(gesture.current.timer)
    },
    onPointerUp: (e) => {
      if (e.pointerType === 'mouse' || gesture.current.down) finish()
      else clearTimeout(gesture.current.timer) // touche brève : c'est « click » qui la joue
    },
    onPointerCancel: () => release({ silent: true }), // le navigateur a pris la main pour défiler
    onPointerLeave: (e) => e.pointerType === 'mouse' && release(),
    onBlur: () => release(),
    onContextMenu: (e) => gesture.current.down && e.preventDefault(), // appui long au doigt : pas de menu
    onKeyDown: (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      e.preventDefault()
      if (!e.repeat) press()
    },
    onKeyUp: (e) => (e.key === ' ' || e.key === 'Enter') && finish(),
    onClick: () => {
      if (performance.now() - gesture.current.playedAt < CLICK_WINDOW) return
      release()
      press()
      gesture.current.timer = setTimeout(release, TAP_LENGTH)
    },
  }

  return { isDown, handlers }
}
