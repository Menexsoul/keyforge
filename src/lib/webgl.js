/** three.js a besoin de WebGL 2. On le vérifie avant de monter la scène, pour afficher l'aperçu à plat sinon. */
export function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext() // libère tout de suite ce contexte d'essai
    return Boolean(gl)
  } catch {
    return false
  }
}
