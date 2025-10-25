# Migration des Standards - Récapitulatif

## Date
20 octobre 2025

## Dernière mise à jour
20 octobre 2025 - Changement d'indentation de tabs vers 2 espaces

## Source
Standards migrés depuis: `/Users/benoit.clavel/Documents/PERSO/onpompe/onpompe2/.agent-os/standards/`

## Destination
Projet actuel: `/Users/benoit.clavel/Documents/WORK/Training/front-knowledge/agent-os/standards/`

## Fichiers Migrés et Mapping

### Fichiers Globaux
- ✅ **tech-stack.md** → `global/tech-stack.md` (Remplacé avec stack Next.js/MongoDB complète)
- ✅ **best-practices.md** → `global/conventions.md` (Intégré avec principes existants)
- ✅ **code-style.md** → `global/coding-style.md` (Enrichi avec règles de formatage détaillées)

### Fichiers Frontend
- ✅ **typescript-style.md** → `frontend/typescript.md` (Nouveau fichier créé)
- ✅ **react-nextjs-style.md** → `frontend/components.md` (Enrichi avec patterns détaillés)
- ✅ **css-style.md** → `frontend/css.md` (Enrichi avec règles Tailwind multi-lignes)
- ✅ **html-style.md** → `frontend/accessibility.md` (Intégré avec règles d'accessibilité)

### Fichiers Backend
- ✅ **database-mongoose-style.md** → `backend/mongoose.md` (Nouveau fichier créé avec intégration Zod)
- ✅ Standards généraux → `backend/models.md` (Enrichi)
- ✅ Patterns API → `backend/api.md` (Enrichi avec Next.js App Router et Zod)

### Fichiers Testing
- ✅ **testing-style.md** → `testing/test-writing.md` (Enrichi avec patterns Jest/RTL)

## Nouveaux Fichiers Créés

1. **frontend/typescript.md**
   - Guide complet TypeScript
   - Patterns Zod pour validation
   - Exemples de code avec types
   - Intégration avec Next.js

2. **backend/mongoose.md**
   - Patterns Mongoose détaillés
   - Intégration Zod + Mongoose
   - Exemples de schémas complets
   - Bonnes pratiques de performance

## Enrichissements Principaux

### Tech Stack
- Stack complète Next.js + TypeScript + MongoDB
- Configuration pnpm et Node 22 LTS
- Outils de validation (Zod) et testing (Jest + RTL)
- Infrastructure Heroku + MongoDB Atlas

### Code Style
- Conventions de nommage détaillées (camelCase, PascalCase, UPPER_SNAKE_CASE)
- Règles de formatage avec tabs
- Principes DRY et simplicité
- Références croisées vers fichiers spécialisés

### Frontend
- **TypeScript**: Validation Zod complète, patterns Next.js App Router
- **Components**: Hooks personnalisés, Server vs Client Components, patterns de formulaires
- **CSS**: Formatage multi-lignes Tailwind avec responsive breakpoints
- **Accessibility**: HTML sémantique, ARIA, gestion du focus

### Backend
- **Mongoose**: Schémas détaillés avec validation, intégration Zod, indexes
- **API**: Routes Next.js App Router, validation Zod, gestion d'erreurs
- **Models**: Conventions de nommage, validation multi-couches, sécurité

### Testing
- Patterns Jest + React Testing Library
- Mocking avec MSW
- Test utilities et factories
- Query priority (getByRole en premier)

## Points Clés de l'Architecture

### Validation avec Zod
Intégration complète dans:
- Validation de formulaires (React Hook Form + Zod)
- Validation d'API (Request/Response)
- Validation Mongoose (Pre-save hooks)
- Inférence de types TypeScript

### Next.js App Router
Patterns spécifiques:
- Server Components par défaut
- Client Components avec 'use client'
- API Routes dans app/api
- Layouts et error boundaries

### Tailwind CSS
Style unique de formatage:
- Multi-lignes par breakpoint
- Ordre: base → hover → xs → sm → md → lg → xl → 2xl
- Dark mode sur lignes séparées
- Custom classes en premier

## Fichiers Non Migrés (Déjà présents dans agent-os)
- `global/commenting.md` - Déjà présent
- `global/error-handling.md` - Déjà présent
- `global/validation.md` - Déjà présent
- `backend/migrations.md` - Déjà présent
- `backend/queries.md` - Déjà présent
- `frontend/responsive.md` - Déjà présent

## Prochaines Étapes Suggérées

1. **Réviser les fichiers non modifiés** pour les aligner avec les nouveaux standards:
   - `global/commenting.md`
   - `global/error-handling.md`
   - `global/validation.md`
   - `backend/queries.md`

2. **Tester l'intégration** des standards sur un nouveau composant

3. **Créer des exemples** de code dans le projet suivant ces standards

4. **Mettre à jour** la documentation du projet pour référencer ces standards

## Configuration des Outils

Des fichiers de configuration exemple ont été créés à la racine du dossier `agent-os/` :
- `.prettierrc.example` - Configuration Prettier avec 2 espaces d'indentation
- `.eslintrc.example.json` - Configuration ESLint recommandée

Pour les utiliser dans un projet :
```bash
cp .prettierrc.example .prettierrc
cp .eslintrc.example.json .eslintrc.json
```

## Changements d'Indentation (20 octobre 2025)

### Mise à jour effectuée
- **Avant** : Utilisation de tabs pour l'indentation
- **Après** : Utilisation de 2 espaces pour l'indentation

### Fichiers mis à jour
1. `global/coding-style.md`
   - Section "Indentation" : tabs → 2 espaces
   - Section "Best Practices" : référence aux tabs → 2 espaces
   - Configuration Prettier : `"useTabs": true` → `"useTabs": false`

2. `frontend/accessibility.md`
   - Section "HTML Structure Rules / Formatting" : tabs → 2 espaces

### Rationale
Cette décision aligne le projet avec les standards JavaScript/TypeScript modernes où 2 espaces est la convention la plus répandue, notamment dans l'écosystème Next.js/React.

## Notes
- Tous les standards sont adaptés pour Next.js 14+ avec App Router
- Zod est privilégié pour la validation (vs Yup ou autres)
- MongoDB/Mongoose est le stack de base de données
- Tailwind CSS avec formatage multi-lignes spécifique
- **Indentation : 2 espaces (pas de tabs)**
