// GitHub Pages ne connaît pas les routes de l'application (/configurateur, /claviers…).
// On écrit donc un vrai fichier par page (dist/claviers/index.html…) : chaque adresse répond 200.
// 404.html ne sert plus qu'aux adresses inconnues, qui gardent leur vrai code 404.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const pages = JSON.parse(readFileSync('src/data/pages.json', 'utf8'))
const template = readFileSync('dist/index.html', 'utf8')

for (const { path } of pages) {
  if (path) mkdirSync(`dist/${path}`, { recursive: true })
  writeFileSync(`dist/${path ? `${path}/` : ''}index.html`, template)
}

writeFileSync('dist/404.html', template)
