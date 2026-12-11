/**
 * Sons des switchs, synthétisés en direct avec la Web Audio API :
 * aucun fichier audio à télécharger, aucune question de licence.
 *
 * Un son de frappe = quelques événements très courts superposés :
 * - le « fond de course » (la tige touche le fond) : bruit filtré grave + un peu de résonance ;
 * - la bosse d'un tactile, ou le clic d'un clicky, juste avant ;
 * - le retour de la touche quand on la relâche.
 * Chaque frappe varie légèrement (hauteur, volume) pour ne pas sonner « machine ».
 */

let context = null
let master = null
let noise = null

/** Le navigateur n'autorise le son qu'après un geste de l'utilisateur : on crée tout au premier appel. */
function getAudio() {
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = 0.7
    master.connect(context.destination)
    // Une seconde de bruit blanc, réutilisée par tous les sons
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (context.state === 'suspended') context.resume()
  return context
}

const vary = (value, amount) => value * (1 + (Math.random() * 2 - 1) * amount)

/** Bruit filtré très court : la matière du son (plastique, métal). */
function burst(at, { freq, q = 1, type = 'bandpass', duration, gain }) {
  const source = context.createBufferSource()
  source.buffer = noise
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = vary(freq, 0.08)
  filter.Q.value = q
  const env = context.createGain()
  env.gain.setValueAtTime(vary(gain, 0.12), at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  source.connect(filter).connect(env).connect(master)
  source.start(at, Math.random() * 0.8, duration + 0.02)
}

/** Note brève qui descend : la résonance du boîtier et de la keycap. */
function tone(at, { freq, endFreq = freq * 0.6, duration, gain, type = 'sine' }) {
  const osc = context.createOscillator()
  osc.type = type
  const f = vary(freq, 0.05)
  osc.frequency.setValueAtTime(f, at)
  osc.frequency.exponentialRampToValueAtTime((f * endFreq) / freq, at + duration)
  const env = context.createGain()
  env.gain.setValueAtTime(vary(gain, 0.12), at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  osc.connect(env).connect(master)
  osc.start(at)
  osc.stop(at + duration + 0.02)
}

/** Fond de course. `big` : grandes touches (espace, Entrée…), plus graves avec un léger cliquetis de stabilisateur. */
function bottomOut(at, { muffle = 1, big = false, loud = 1 }) {
  const pitch = big ? 0.75 : 1
  burst(at, { freq: 1900 * pitch * muffle, q: 0.7, type: 'lowpass', duration: 0.04, gain: 0.9 * loud })
  tone(at, { freq: 210 * pitch, duration: 0.06, gain: 0.45 * loud })
  if (big) burst(at + 0.012, { freq: 3200, q: 4, duration: 0.025, gain: 0.12 * loud })
}

const PROFILES = {
  // Linéaire : un seul choc franc, assez grave (« thock »)
  ember: {
    down: (at, big) => bottomOut(at, { big }),
    up: (at) => burst(at, { freq: 2600, q: 1.2, duration: 0.02, gain: 0.22 }),
  },
  // Tactile : petite bosse sourde, puis le fond de course
  anvil: {
    down: (at, big) => {
      burst(at, { freq: 1400, q: 2, duration: 0.012, gain: 0.3 })
      bottomOut(at + 0.018, { big, muffle: 0.85 })
    },
    up: (at) => burst(at, { freq: 2300, q: 1.2, duration: 0.02, gain: 0.2 }),
  },
  // Clicky : clic aigu et sec à mi-course, puis le fond ; il clique aussi en remontant
  spark: {
    down: (at, big) => {
      burst(at, { freq: 4800, q: 6, duration: 0.012, gain: 0.7 })
      tone(at, { freq: 3600, endFreq: 3000, duration: 0.008, gain: 0.25, type: 'triangle' })
      bottomOut(at + 0.02, { big, loud: 0.8 })
    },
    up: (at) => {
      burst(at, { freq: 4200, q: 6, duration: 0.01, gain: 0.35 })
      burst(at + 0.01, { freq: 2600, q: 1.2, duration: 0.02, gain: 0.18 })
    },
  },
  // Silencieux : amorti, très étouffé, presque rien au retour
  ghost: {
    down: (at, big) => bottomOut(at, { big, muffle: 0.3, loud: 0.45 }),
    up: (at) => burst(at, { freq: 700, type: 'lowpass', duration: 0.015, gain: 0.06 }),
  },
}

/** Joue le son d'un switch. `phase` : 'down' (appui) ou 'up' (relâchement). */
export function playSwitch(switchId, phase, { big = false } = {}) {
  const profile = PROFILES[switchId] ?? PROFILES.ember
  const audio = getAudio()
  profile[phase](audio.currentTime + 0.005, big)
}

/** Aperçu : un appui puis un relâchement, comme une frappe. */
export function previewSwitch(switchId) {
  playSwitch(switchId, 'down')
  setTimeout(() => playSwitch(switchId, 'up'), 110)
}
