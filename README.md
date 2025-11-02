# Muscu Tracker

Application de suivi d'entraînement de musculation développée avec Next.js 14, TypeScript et Supabase.

## Stack technique

- **Framework** : Next.js 14 (App Router)
- **Langage** : TypeScript
- **UI** : Tailwind CSS + shadcn/ui (mobile-first)
- **Base de données** : Supabase (PostgreSQL)
- **Authentification** : Supabase Auth
- **Architecture** : Clean Architecture

## Fonctionnalités

- Authentification utilisateur (inscription/connexion)
- Bibliothèque d'exercices (25+ exercices pré-remplis)
- Création de programmes d'entraînement
- Création de séances (workout templates) dans les programmes
- Ajout d'exercices aux séances avec séries/reps/temps de repos
- Planification des séances sur un calendrier
- Saisie des résultats pendant l'entraînement
- Historique et suivi des performances

## Installation

### 1. Cloner le projet

```bash
git clone <votre-repo>
cd muscu
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer Supabase

#### 3.1 Créer un projet Supabase

1. Aller sur [supabase.com](https://supabase.com)
2. Créer un nouveau projet
3. Attendre que le projet soit prêt (quelques minutes)

#### 3.2 Exécuter le schéma SQL

1. Dans le dashboard Supabase, aller dans **SQL Editor**
2. Créer une nouvelle query
3. Copier le contenu du fichier `supabase-schema.sql`
4. Exécuter la query

Cela va créer :
- Toutes les tables nécessaires
- Les indexes pour optimiser les performances
- Les triggers pour gérer les timestamps
- Les policies RLS (Row Level Security)
- 25 exercices de base pré-remplis

#### 3.3 Configurer les variables d'environnement

1. Copier le fichier `.env.example` en `.env.local` :

```bash
cp .env.example .env.local
```

2. Dans le dashboard Supabase, aller dans **Settings** > **API**

3. Remplir le fichier `.env.local` avec vos credentials :

```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
SUPABASE_SERVICE_ROLE_KEY=votre_service_role_key
```

### 4. Lancer le serveur de développement

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## Architecture du projet

Le projet suit une **Clean Architecture** stricte pour garantir la maintenabilité et la testabilité du code.

### Structure des dossiers

```
src/
├── core/                           # Noyau framework-agnostic
│   ├── contracts/                  # Interfaces de base (JsonSerializable)
│   └── di/                         # Dependency Injection
│
├── features/                       # Domaines métier
│   ├── shared/                     # Code partagé
│   │   ├── domain/
│   │   │   └── repositories/       # BaseRepository
│   │   └── infra/
│   │       └── repositories/       # BaseSupabaseRepository
│   │
│   ├── user/                       # Authentification
│   │   ├── domain/
│   │   │   ├── entities/           # User
│   │   │   ├── repositories/       # UserRepository + DTOs
│   │   │   └── usecases/           # CreateUser, GetCurrentUser, etc.
│   │   └── infra/
│   │       └── repositories/       # SupabaseUserRepository
│   │
│   ├── exercise/                   # Bibliothèque d'exercices
│   │   ├── domain/
│   │   │   ├── entities/           # Exercise
│   │   │   ├── enum/               # MuscleGroup, Equipment
│   │   │   └── repositories/       # ExerciseRepository + DTOs
│   │   └── infra/
│   │       └── repositories/       # SupabaseExerciseRepository
│   │
│   ├── program/                    # Programmes d'entraînement
│   │   ├── domain/
│   │   │   ├── entities/           # Program
│   │   │   └── repositories/       # ProgramRepository + DTOs
│   │   └── infra/
│   │       └── repositories/       # SupabaseProgramRepository
│   │
│   ├── workout/                    # Templates de séances
│   │   ├── domain/
│   │   │   ├── entities/           # WorkoutTemplate, WorkoutExercise
│   │   │   └── repositories/       # WorkoutTemplateRepository + DTOs
│   │   └── infra/
│   │       └── repositories/       # SupabaseWorkoutTemplateRepository
│   │
│   └── session/                    # Historique des séances
│       ├── domain/
│       │   ├── entities/           # WorkoutSession, ExerciseResult
│       │   └── repositories/       # WorkoutSessionRepository + DTOs
│       └── infra/
│           └── repositories/       # SupabaseWorkoutSessionRepository
│
├── vendor/                         # Wrappers services externes
│   └── supabase/
│       ├── client.ts               # Client Supabase
│       ├── server.ts               # Server-side client
│       └── middleware.ts           # Middleware auth
│
├── app/                            # Next.js App Router (UI)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
└── lib/                            # Utilitaires
    └── utils.ts                    # cn() helper
```

### Principes Clean Architecture

**Règles de dépendances (NON NÉGOCIABLES) :**

```
✅ AUTORISÉ
- core     → rien (totalement isolé)
- domain   → core uniquement
- infra    → domain, core, vendor
- vendor   → librairies externes uniquement

❌ INTERDIT (JAMAIS !)
- domain → infra
- domain → vendor
```

**Le domaine métier ne dépend de rien. Tout dépend du domaine.**

### Exemple d'utilisation

```typescript
// Dans un Server Component ou API Route
import { Di } from '@/core/di/di';

// Récupérer tous les exercices
const exercises = await Di.exerciseRepository().all();

// Créer un nouveau programme
const program = await Di.programRepository().createOrFail(
  new CreateProgramDto(userId, 'Mon programme', 'Description')
);
```

## Prochaines étapes (UI à implémenter)

L'architecture back-end est complète. Il reste à implémenter l'interface utilisateur mobile-first :

1. Pages d'authentification (login/register)
2. Page d'accueil / dashboard
3. Page bibliothèque d'exercices
4. Pages de gestion des programmes
5. Page calendrier
6. Page de saisie des résultats en séance
7. Pages de suivi et statistiques

## Scripts disponibles

```bash
npm run dev      # Lancer le serveur de développement
npm run build    # Compiler le projet
npm run start    # Lancer le serveur de production
npm run lint     # Vérifier le code avec ESLint
```

## Base de données

### Schéma des tables

- **users** : Utilisateurs (synchronisé avec Supabase Auth)
- **exercises** : Bibliothèque d'exercices
- **programs** : Programmes d'entraînement des utilisateurs
- **workout_templates** : Séances types dans un programme
- **workout_exercises** : Exercices d'une séance type
- **workout_sessions** : Historique des séances réalisées
- **exercise_results** : Résultats (séries/reps/poids) par exercice et séance

### Sécurité (RLS)

Toutes les tables ont des **Row Level Security policies** activées :
- Les utilisateurs ne peuvent accéder qu'à leurs propres données
- Les exercices sont accessibles en lecture à tous
- Cascade delete configuré pour nettoyer automatiquement

## Documentation complète

Consultez le fichier [CLAUDE.md](./CLAUDE.md) et les guides dans `.claude/guides/` pour plus de détails sur l'architecture.

## License

MIT
