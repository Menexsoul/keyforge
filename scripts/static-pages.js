// GitHub Pages ne connaît pas les routes de l'application (/configurateur, /claviers…).
// On écrit donc un vrai fichier par page (dist/claviers/index.html…) : chaque adresse répond 200.
// Chaque fichier porte son titre, sa description et ses balises de partage (Open Graph), car les réseaux
// sociaux et messageries lisent le HTML sans exécuter le JavaScript.
// 404.html ne sert plus qu'aux adresses inconnues, qui gardent leur vrai code 404.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE_URL = 'https://menexsoul.github.io/keyforge/'
const MARKER = /<!-- meta:début -->[\s\S]*<!-- meta:fin -->/

const pages = JSON.parse(readFileSync('src/data/pages.json', 'utf8'))
const template = readFileSync('dist/index.html', 'utf8')
if (!MARKER.test(template)) throw new Error('Repères « meta » introuvables dans index.html')

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const withMeta = (tags) => template.replace(MARKER, () => tags.join('\n    '))

function pageTags({ path, title, description }) {
  const url = SITE_URL + (path ? `${path}/` : '')
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="KeyForge">',
    '<meta property="og:locale" content="fr_FR">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${SITE_URL}assets/imgs/partage.jpg">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Clavier KeyForge 75 % crème et anthracite, touche Entrée orange retirée : le switch est visible">',
    '<meta name="twitter:card" content="summary_large_image">',
  ]
}

for (const page of pages) {
  if (page.path) mkdirSync(`dist/${page.path}`, { recursive: true })
  writeFileSync(`dist/${page.path ? `${page.path}/` : ''}index.html`, withMeta(pageTags(page)))
}

writeFileSync(
  'dist/404.html',
  withMeta(['<title>Page introuvable — KeyForge</title>', '<meta name="robots" content="noindex">']),
)
