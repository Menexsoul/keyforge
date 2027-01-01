import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Box2, Box3, PerspectiveCamera, Vector2, Vector3 } from 'three'
import { fitDistance } from './framing'

const WIDTH = 1200 // pixels : net sur un écran de téléphone comme sur un grand écran
const FOV = 24
const DIRECTION = new Vector3(-0.3, 1, 0.95) // de trois quarts, d'assez haut pour lire les touches
const MARGIN = 0.03 // autour du clavier (1 = hauteur de l'image avant découpe)
const SHADOW = 0.1 // en plus, dessous, pour que l'ombre ne soit pas coupée

/** Ne garde de l'image que le rectangle occupé par le clavier. Renvoie ses proportions (largeur / hauteur). */
function cropTo(box, camera) {
  camera.updateMatrixWorld()
  const seen = new Box2()
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const p = new Vector3(x, y, z).project(camera) // de -1 à 1, y vers le haut
        seen.expandByPoint(new Vector2(((p.x + 1) / 2) * camera.aspect, (1 - p.y) / 2))
      }
  seen.expandByScalar(MARGIN)
  seen.max.y += SHADOW
  const { x: width, y: height } = seen.getSize(new Vector2())
  camera.setViewOffset(camera.aspect, 1, seen.min.x, seen.min.y, width, height)
  return width / height
}

/**
 * Photo du clavier configuré, pour le récapitulatif : toujours le même cadrage, quelle que soit la vue en cours.
 * On dessine une image avec une autre caméra, on la copie, puis on remet la vue : rien ne bouge à l'écran.
 * captureRef.current() renvoie { src, width, height }, ou null si l'image n'a pas pu être faite.
 */
export default function Snapshot({ captureRef }) {
  const get = useThree((s) => s.get)
  useEffect(() => {
    captureRef.current = () => {
      const { gl, scene, camera, size } = get()
      const ratio = gl.getPixelRatio()
      try {
        if (gl.getContext().isContextLost()) return null
        const box = new Box3().setFromObject(scene.getObjectByName('clavier'))
        const distance = fitDistance(box, DIRECTION, { fov: FOV, aspect: 2 })
        const center = box.getCenter(new Vector3())
        const photographer = new PerspectiveCamera(FOV, 2, distance / 10, distance * 4)
        photographer.position.copy(center).addScaledVector(DIRECTION.clone().normalize(), distance)
        photographer.lookAt(center)
        const height = Math.round(WIDTH / cropTo(box, photographer))
        gl.setPixelRatio(1)
        gl.setSize(WIDTH, height, false)
        gl.render(scene, photographer)
        const src = gl.domElement.toDataURL()
        return src.startsWith('data:image/') ? { src, width: WIDTH, height } : null
      } catch {
        return null
      } finally {
        gl.setPixelRatio(ratio)
        gl.setSize(size.width, size.height, false)
        gl.render(scene, camera)
      }
    }
    return () => {
      captureRef.current = null
    }
  }, [captureRef, get])
  return null
}
