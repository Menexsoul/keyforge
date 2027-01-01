import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Box3, Vector3 } from 'three'
import { useConfig } from '../../store/useConfig'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { fitDistance } from './framing'

const START = new Vector3(0, 15, 11).normalize() // vue plus plongeante que sur ordinateur : le clavier paraît plus grand
const MARGIN = 1.05
const MAX_ZOOM_OUT = 1.3
const CONTROLS = 80 // pixels : hauteur du conseil et des boutons, posés sur le bas de la 3D

/**
 * Cadrage sur mobile et tablette : le clavier remplit l'aperçu, sans jamais être coupé.
 * En tournant, la caméra recule ou avance juste ce qu'il faut pour le garder en entier.
 * Le zoom choisi est gardé : en gros plan, on reste en gros plan.
 * Le clavier est cadré au-dessus des boutons ; la 3D continue dessous, sinon son ombre serait coupée net.
 */
export default function CompactFit({ resetRef }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const layoutId = useConfig((s) => s.layoutId)
  const beside = useMediaQuery('(height < 30rem)') // téléphone à l'horizontale : les boutons sont à côté

  useEffect(() => {
    if (!controls) return
    const box = new Box3().setFromObject(scene.getObjectByName('clavier'))
    const height = size.height - (beside ? 0 : CONTROLS)
    const view = { fov: camera.fov, aspect: size.width / height, margin: MARGIN }
    camera.setViewOffset(size.width, height, 0, 0, size.width, size.height)
    const direction = new Vector3()
    let zoom = 1 // 1 : clavier entier ; moins de 1 : plus près

    const place = () => {
      camera.position.copy(controls.target).addScaledVector(direction, zoom * fitDistance(box, direction, view))
    }
    const show = (from) => {
      direction.copy(from)
      zoom = 1
      box.getCenter(controls.target)
      place()
      controls.update()
      invalidate()
    }
    const onChange = () => {
      const offset = camera.position.clone().sub(controls.target)
      const distance = offset.length()
      const turned = offset.normalize().distanceTo(direction) > 1e-4
      direction.copy(offset)
      if (!turned) zoom = Math.min(MAX_ZOOM_OUT, distance / fitDistance(box, direction, view))
      place()
    }

    show(START)
    resetRef.current = () => show(START)
    controls.addEventListener('change', onChange)
    return () => {
      controls.removeEventListener('change', onChange)
      resetRef.current = null
      camera.aspect = size.width / size.height
      camera.clearViewOffset()
    }
  }, [camera, controls, scene, size, beside, invalidate, layoutId, resetRef])
  return null
}
