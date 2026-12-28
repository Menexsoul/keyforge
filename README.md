# KeyForge

Site vitrine d'une marque fictive de claviers mécaniques sur mesure, avec un **configurateur 3D** : on choisit le format, le boîtier, les keycaps et les switchs, le clavier change en direct et le prix se met à jour.

Projet fictif de site vitrine. Site 100 % front-end, sans back-end.

**Site en ligne : https://menexsoul.github.io/keyforge/**

## Fonctionnalités

- **Configurateur 3D**
  - Clavier généré par le code à partir d'un fichier JSON : formats 60 %, 75 %, TKL et 100 % (AZERTY).
  - Keycaps sculptées (profil par rangée, cuvette, légendes posées sur la surface).
  - Boîtier en aluminium ou en polycarbonate, keycaps en PBT ou en ABS, chacun avec un rendu différent.
  - Couleurs par zone : alphas, modificateurs, accents.
  - Switchs linéaire, tactile ou clicky, avec leur fiche technique.
  - **Son des switchs** : en tapant sur son vrai clavier (ou en cliquant une touche), la touche s'enfonce en 3D de la course réelle du switch et on entend son bruit. Bouton pour couper le son.
  - Prix calculé en direct, avec le détail.
  - Récapitulatif final : aperçu, pièces, couleurs et total.
  - Configuration enregistrée dans le navigateur : on la retrouve après un rechargement ou à la visite suivante.
  - Tourner et zoomer à la souris, au doigt ou avec des boutons.
- **Accueil** : le clavier se démonte couche par couche au défilement, avec le prix de chaque pièce, et un banc d'essai fait entendre les quatre switchs. Tout est affiché d'emblée si l'appareil demande moins d'animations.
- **Vitrine** : modèles prêts à configurer, à propos, contact (formulaire simulé), déclaration d'accessibilité.
- **Responsive** de 360 à 1920 px. Sur mobile, l'aperçu 3D reste visible au-dessus des options.

## Technologies

| Rôle                               | Outil                                         |
| ---------------------------------- | --------------------------------------------- |
| Interface                          | React 19                                      |
| Rendu 3D                           | Three.js, React Three Fiber, drei             |
| Style                              | Tailwind CSS 4                                |
| État partagé (configuration, prix) | Zustand                                       |
| Routage                            | React Router                                  |
| Build et serveur de développement  | Vite                                          |
| Qualité du code                    | oxlint, Prettier                              |
| Hébergement                        | GitHub Pages (déploiement par GitHub Actions) |

## Lancer le projet

Il faut Node.js 20.19 ou plus récent.

```bash
npm install
npm run dev        # serveur de développement : http://localhost:5173
```

| Commande               | Rôle                                        |
| ---------------------- | ------------------------------------------- |
| `npm run build`        | Version de production dans `dist/`          |
| `npm run preview`      | Sert le build en local, sous `/keyforge/`   |
| `npm test`             | Vérifie le prix et la sauvegarde            |
| `npm run lint`         | Vérifie le code (oxlint)                    |
| `npm run format`       | Met en forme le code (Prettier)             |
| `npm run format:check` | Vérifie la mise en forme sans rien modifier |

## Organisation des fichiers

```text
public/
  assets/fonts/       polices et leurs licences
  assets/imgs/        images
  assets/logos/       logo et icône
src/
  components/         en-tête, pied de page, panneau d'options, cartes
  components/three/   scène 3D, géométrie du clavier et des keycaps
  data/               formats (layouts.json), catalogue et prix, modèles prédéfinis
  lib/                calcul du prix, outils partagés
  pages/              une page par route
  store/              configuration en cours (Zustand)
  style/style.css     thème de la charte graphique (couleurs, polices)
tests/                tests automatiques du prix et de la sauvegarde
scripts/              création d’un fichier HTML par page, avec ses balises de partage
```

## Choix techniques

- **Aucun fichier 3D importé.** Les touches sont calculées à partir de `layouts.json` (position, largeur, zone de chaque touche). Ajouter un format revient à ajouter une liste de touches.
- **Une seule source de vérité.** La configuration vit dans le store Zustand. La 3D, le panneau d'options et le prix la lisent.
- **Performance.**
  - Toutes les keycaps sont fusionnées en un seul objet : 7 appels de dessin au lieu de plus de 300.
  - La scène n'est redessinée que lorsqu'elle change, donc 0 image par seconde au repos.
  - Le configurateur est chargé à la demande, ce qui garde les pages vitrine légères.
- **Sons synthétisés.** Le bruit de chaque switch est fabriqué en direct par la Web Audio API (bruit filtré + résonance), sans fichier audio : rien à télécharger, aucune licence. La touche physique est reconnue par son emplacement (`KeyboardEvent.code`), donc ça marche avec un clavier AZERTY comme QWERTY.
- **Accessibilité.**
  - Les options sont de vrais boutons radio, utilisables au clavier.
  - Des boutons remplacent le glisser pour tourner et zoomer la 3D.
  - Le focus reste visible et les animations sont réduites si le système le demande.
- **Lighthouse** : 100 en accessibilité, bonnes pratiques et SEO sur les pages du site.
  - Performance (mobile simulé, build servi en local) : 99 ou 100 sur les pages vitrine. Sur le configurateur, médiane de 72 sur 5 passages le 29/12/2026, à cause du poids et du calcul de la 3D. Le score varie d'un passage à l'autre, ici de 67 à 75.

## Limites connues

- **Téléphone à l'horizontale** : dans le configurateur, l'aperçu 3D et le prix prennent presque toute la hauteur. En 640 × 360, il reste environ 13 % de l'écran pour les options à l'arrivée. Mieux vaut tenir le téléphone à la verticale.

## Déploiement

Chaque envoi sur la branche `main` lance le workflow `.github/workflows/deploy.yml` :

1. installation des dépendances ;
2. vérification du code, tests du prix et de la sauvegarde ;
3. build ;
4. publication sur GitHub Pages.

Le site est servi sous `/keyforge/`. Après le build, `scripts/static-pages.js` écrit un fichier HTML par page (liste dans `src/data/pages.json`) : une adresse comme `/keyforge/configurateur/` répond directement. Une adresse inconnue affiche `404.html`, avec un vrai code 404. Ajouter une page revient à ajouter sa route dans `App.jsx` et sa ligne dans `pages.json`.

## Ressources

- Polices : Space Grotesk, Inter et JetBrains Mono (licence SIL Open Font License), hébergées dans `public/assets/fonts/` avec leurs licences : aucun appel à un serveur extérieur.
- Logo, textes et image d'accueil : créés pour le projet. Les images d'accueil sont des rendus 3D du modèle Forge Classic, à partir de la même géométrie que le configurateur.
- KeyForge est une marque fictive. Les prix sont indicatifs et aucune commande n'est réelle.
