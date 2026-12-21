# barcode – étiquettes ISBT 128

Application React + TypeScript qui génère les étiquettes ISBT 128 (International Society of Blood Transfusion) :

- **étiquette de base 10 × 10** (4 quadrants, QR code, code SEC) ;
- **étiquettes partielles 3 × 4** (variante code-barres DIN et variante QR code) ;
- **étiquettes cryo** (deux parties).

Chaque étiquette existe en deux rendus :

- **mode web** : aperçu HTML imprimable (bouton `PRINT`) ;
- **mode zebra** : code **ZPL II** prêt à envoyer à une imprimante Zebra (203 dpi), avec aperçu de rendu, copie et téléchargement `.zpl`. Le bouton **Mode zebra** bascule d'un rendu à l'autre.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

Node.js 20.19 ou plus récent est requis.

| Script | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement Vite |
| `npm run build` | vérification TypeScript puis build de production dans `dist/` |
| `npm test` | tests unitaires (Vitest + Testing Library) |
| `npm run coverage` | tests avec couverture |
| `npm run lint` | ESLint |
| `npm run typecheck` | vérification TypeScript seule |

## Structure

```
src/
  types/label.ts          modèle de données d'une étiquette
  data/                   données de démonstration
  utils/                  formatage (DIN, dates ISBT cyyjjjhhmm, textes partagés web/ZPL)
  components/             étiquettes web (styled-components) et vue Zebra
  zpl/                    générateur ZPL, formats d'étiquettes, logo biohazard en ^GFA, aperçu Labelary
```

Les textes affichés sont calculés une seule fois dans `src/utils/labelText.ts` et réutilisés par l'aperçu web et par le ZPL : les deux rendus restent identiques.

## Mode zebra

- Résolution : 203 dpi (8 points/mm). Les tailles d'étiquettes sont définies dans `src/zpl/labelFormats.ts` (base 95 × 95 mm, partielle 36 × 17 mm, cryo 90 × 35 mm, reprises de l'aperçu web) : adaptez-les à vos rouleaux si besoin.
- Les données saisies sont échappées (`^FH`) pour que les caractères `^`, `~` et `\` ne cassent pas le ZPL.
- L'aperçu image utilise l'API publique [Labelary](https://labelary.com). **Le code ZPL, données patient comprises, est alors envoyé à ce service.** Pour des données réelles, utilisez une instance interne en définissant `VITE_LABELARY_URL`, ou n'utilisez que le code ZPL (copie / téléchargement), qui ne quitte jamais le navigateur.
