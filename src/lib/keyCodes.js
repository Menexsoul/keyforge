/**
 * Touche physique (KeyboardEvent.code) -> touche du clavier 3D (sa légende AZERTY).
 * `code` désigne l'emplacement de la touche, pas la lettre tapée : la touche marquée « A »
 * d'un clavier AZERTY envoie « KeyQ ». On retrouve donc la bonne touche quelle que soit la langue.
 * Quand une légende existe deux fois (Maj, Ctrl, chiffres du pavé…), `side` choisit
 * celle de gauche ('min', par défaut) ou celle de droite ('max').
 */
const CODES = {
  Escape: 'Esc',
  Backquote: '²',
  Minus: ')',
  Equal: '=',
  Backspace: '⌫',
  Tab: 'Tab',
  BracketLeft: '^',
  BracketRight: '$',
  Backslash: '*',
  CapsLock: 'Verr. Maj',
  Semicolon: 'M',
  Quote: 'ù',
  Enter: 'Entrée',
  ShiftLeft: '⇧',
  ShiftRight: ['⇧', 'max'],
  KeyM: ',',
  Comma: ';',
  Period: ':',
  Slash: '!',
  ControlLeft: 'Ctrl',
  ControlRight: ['Ctrl', 'max'],
  MetaLeft: '⊞',
  MetaRight: ['⊞', 'max'],
  AltLeft: 'Alt',
  AltRight: 'AltGr',
  Space: '',
  ContextMenu: 'Menu',
  PrintScreen: 'Impr',
  ScrollLock: 'Arrêt défil',
  Pause: 'Pause',
  Insert: 'Inser',
  Delete: 'Suppr',
  Home: 'Début',
  End: 'Fin',
  PageUp: 'PgPréc',
  PageDown: 'PgSuiv',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  NumLock: 'Verr. Num',
  NumpadDivide: '/',
  NumpadMultiply: ['*', 'max'],
  NumpadSubtract: '-',
  NumpadAdd: '+',
  NumpadEnter: ['Entrée', 'max'],
  NumpadDecimal: '.',
  // Rangée AZERTY / QSDF / WXCV : seules A, Z, Q, W changent de place par rapport au QWERTY
  KeyQ: 'A',
  KeyW: 'Z',
  KeyA: 'Q',
  KeyZ: 'W',
}
for (let n = 0; n <= 9; n++) {
  CODES[`Digit${n}`] = String(n)
  CODES[`Numpad${n}`] = [String(n), 'max']
}
for (let n = 1; n <= 12; n++) CODES[`F${n}`] = `F${n}`
for (const letter of 'ERTYUIOPSDFGHJKLXCVBN') CODES[`Key${letter}`] ??= letter

/** Index de la touche 3D correspondant à `code`, ou -1 si le format n'a pas cette touche. */
export function findKeyIndex(keys, code) {
  const entry = CODES[code]
  if (entry === undefined) return -1
  const [label, side] = Array.isArray(entry) ? entry : [entry, 'min']
  let best = -1
  keys.forEach((k, i) => {
    if (k.label !== label) return
    if (best === -1 || (side === 'max' ? k.x > keys[best].x : k.x < keys[best].x)) best = i
  })
  return best
}
