# Teams Tab App - Company Explorer

Application Angular pour Microsoft Teams permettant de visualiser des données d'entreprises à partir de fichiers CSV Sirene.

## Architecture

- **Frontend**: Angular 21 (standalone components)
- **Backend**: Node.js + Express
- **Carte**: Leaflet
- **Parsing CSV**: PapaParse

## Installation

```bash
npm install
```

## Démarrage

### Mode Développement (Frontend + Backend)

```bash
npm run dev
```

Cela démarre simultanément:
- Backend API sur `http://localhost:3000`
- Frontend Angular sur `http://localhost:4200`

### Démarrage séparé

**Backend uniquement:**
```bash
npm run start:server
```

**Frontend uniquement:**
```bash
npm start
```

## API Endpoints

- `POST /api/upload-csv` - Upload et parse un fichier CSV
- `GET /api/companies` - Récupère toutes les entreprises
- `GET /api/companies/:siret` - Récupère une entreprise par SIRET
- `GET /api/search?q=term` - Recherche d'entreprises
- `DELETE /api/companies` - Supprime toutes les données

## Fonctionnalités

- ✅ Upload de fichiers CSV (format Sirene)
- ✅ Parsing rapide côté serveur
- ✅ Affichage liste détaillée
- ✅ Affichage sur carte interactive (Leaflet)
- ✅ Détails d'entreprise
- ✅ Coordonnées GPS

## Structure du projet

```
├── src/                    # Frontend Angular
│   ├── app/
│   │   ├── components/    # Company List, Map
│   │   ├── services/      # CompanyService, CsvService
│   │   └── models/        # Company interface
│   └── styles.css
├── server/                # Backend Node.js
│   └── server.js         # API Express
└── uploads/              # Dossier temporaire (ignoré par git)
```

## Configuration Teams

Pour intégrer cette application dans Microsoft Teams:

1. Compiler l'application: `npm run build`
2. Héberger les fichiers de `dist/teams-tab-app`
3. Créer un manifest Teams pointant vers votre hébergement
4. Utiliser `@microsoft/teams-js` pour l'intégration Teams

## Notes

- Les fichiers CSV uploadés sont temporaires et supprimés après parsing
- Les données sont stockées en mémoire (pas de base de données)
- Pour une utilisation en production, ajoutez une vraie base de données
