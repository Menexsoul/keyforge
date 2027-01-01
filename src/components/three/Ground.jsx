import { useMemo } from 'react'
import { Vector2, Vector4 } from 'three'
import layouts from '../../data/layouts.json'
import { buildKeys } from '../../lib/layoutKeys'
import { useConfig } from '../../store/useConfig'
import { TILT, getStance } from './stance'

const REACH = 4 // le plan dépasse du clavier, l'ombre s'éteint bien avant son bord

const vertexShader = /* glsl */ `
  varying vec2 vGround;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vGround = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec2 uCenter; // milieu du boîtier au sol
  uniform vec2 uHalf; // demi-largeur, demi-profondeur
  uniform float uSlope;
  uniform vec4 uFoot; // pied droit : x, z, demi-largeur, demi-profondeur (le gauche est symétrique)
  varying vec2 vGround;

  // Distance au bord d'un rectangle arrondi : négative dedans, positive dehors.
  float edge(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 p = vGround - uCenter;
    float gap = clamp(uHalf.y - p.y, 0.0, 2.0 * uHalf.y) * uSlope; // vide entre le sol et le boîtier

    // Contact : nette et foncée là où le boîtier touche, plus large et plus claire là où il se soulève
    float blur = 0.05 + 0.9 * gap;
    float contact = 1.0 - smoothstep(-0.5 * blur, 1.5 * blur, edge(p, uHalf, 0.24));
    contact *= mix(0.6, 0.34, clamp(gap * 2.0, 0.0, 1.0));

    // Ombre douce, décalée à l'opposé de la lumière principale
    float soft = 0.26 * (1.0 - smoothstep(-0.8, 1.9, edge(p - vec2(0.28, 0.16), uHalf, 0.5)));

    vec2 f = vec2(abs(vGround.x) - uFoot.x, vGround.y - uFoot.y);
    float foot = 0.5 * (1.0 - smoothstep(-0.03, 0.14, edge(f, uFoot.zw, 0.05)));

    float alpha = 1.0 - (1.0 - contact) * (1.0 - soft) * (1.0 - foot);
    // Bruit invisible, pour un dégradé sans paliers
    alpha += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(0.03, 0.03, 0.035, alpha);
  }
`

/**
 * Le sol : l'ombre du clavier et ses deux pieds arrière.
 * L'ombre est calculée d'après la forme du boîtier : nette à toutes les distances, sans image à préparer.
 * Ce composant reste hors du groupe « clavier », pour ne pas changer le cadrage.
 */
export default function Ground() {
  const layoutId = useConfig((s) => s.layoutId)
  const { ground, feet, center, size, uniforms } = useMemo(() => {
    const { width, depth } = buildKeys(layouts[layoutId])
    const stance = getStance(width, depth)
    const halfDepth = (stance.front - stance.back) / 2
    const center = (stance.front + stance.back) / 2
    const [foot] = stance.feet.slice(-1)
    return {
      ...stance,
      center,
      size: [2 * (stance.halfWidth + REACH), 2 * (halfDepth + REACH)],
      uniforms: {
        uCenter: { value: new Vector2(0, center) },
        uHalf: { value: new Vector2(stance.halfWidth, halfDepth) },
        uSlope: { value: Math.tan(TILT) },
        uFoot: { value: new Vector4(foot.position[0], foot.position[2], foot.size[0] / 2, foot.size[2] / 2) },
      },
    }
  }, [layoutId])

  return (
    <>
      <mesh position={[0, ground, center]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={size} />
        <shaderMaterial
          key={layoutId}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
        />
      </mesh>
      {feet.map(({ position, size }) => (
        <mesh key={position[0]} position={position}>
          <boxGeometry args={size} />
          <meshPhysicalMaterial color="#1d1f22" metalness={0} roughness={0.8} />
        </mesh>
      ))}
    </>
  )
}
