// GitHub Pages ne connaît pas les routes de l'application (/configurateur, /claviers…).
// Une copie de index.html en 404.html permet d'ouvrir ou de recharger n'importe quelle page.
import { copyFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
