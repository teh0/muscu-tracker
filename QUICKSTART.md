# 🚀 Guide de démarrage rapide - Muscu Tracker

## Vous avez déjà exécuté le schéma SQL dans Supabase ✅

Parfait ! Suivez ces étapes pour lancer l'application :

## 1. Configurer les variables d'environnement

Créez un fichier `.env.local` à la racine du projet :

```bash
cp .env.example .env.local
```

Puis remplissez-le avec vos credentials Supabase (disponibles dans **Settings > API** de votre projet Supabase) :

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
SUPABASE_SERVICE_ROLE_KEY=votre_service_role_key
```

## 2. Lancer le serveur de développement

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## 3. Créer votre premier compte

1. Vous serez redirigé vers `/login`
2. Cliquez sur "Créer un compte"
3. Remplissez le formulaire d'inscription
4. Vous serez automatiquement connecté et redirigé vers le dashboard

## 🎯 Fonctionnalités disponibles

### ✅ Déjà implémentées

- **Authentification** : Inscription et connexion avec Supabase Auth
- **Dashboard** : Vue d'ensemble de vos entraînements
- **Bibliothèque d'exercices** : Consultation des 25+ exercices pré-remplis
- **Programmes** : Liste de vos programmes (vide au départ)
- **Navigation mobile-first** : Bottom navigation bar optimisée pour mobile

### 📋 Pages placeholder (à développer)

- **Calendrier** : Planification des séances
- **Séance en cours** : Saisie des résultats en temps réel

## 🗂️ Structure de l'application

```
/                  → Redirige vers /dashboard ou /login
/login             → Connexion
/register          → Inscription
/dashboard         → Page d'accueil (authentifiée)
/exercises         → Bibliothèque d'exercices
/programs          → Mes programmes
/calendar          → Calendrier (placeholder)
/session           → Saisie de séance (placeholder)
```

## 📱 Navigation mobile

En bas de l'écran sur mobile, vous trouverez 5 onglets :
- 🏠 **Accueil** : Dashboard
- 💪 **Exercices** : Bibliothèque
- 📁 **Programmes** : Gestion des programmes
- 📅 **Calendrier** : Planification
- 📊 **Séance** : Entraînement en cours

## 🎨 Customisation

### Couleurs

Les couleurs sont définies dans [src/app/globals.css](src/app/globals.css:1) avec les variables CSS :
- `--primary` : Couleur principale
- `--secondary` : Couleur secondaire
- etc.

### Composants UI

Les composants shadcn/ui sont dans [src/components/ui/](src/components/ui/) :
- `button.tsx` : Boutons
- `input.tsx` : Champs de texte
- `card.tsx` : Cartes
- `label.tsx` : Labels
- `badge.tsx` : Badges

## 🔧 Scripts disponibles

```bash
npm run dev      # Lancer le serveur de développement
npm run build    # Compiler le projet
npm run start    # Lancer le serveur de production
npm run lint     # Vérifier le code avec ESLint
```

## 🐛 Dépannage

### Erreur de connexion Supabase

Vérifiez que :
1. Votre fichier `.env.local` existe et contient les bonnes clés
2. Votre projet Supabase est actif
3. Le schéma SQL a bien été exécuté

### Aucun exercice affiché

Si la page `/exercises` est vide, vérifiez que :
1. Le schéma SQL ([supabase-schema.sql](supabase-schema.sql:1)) a été exécuté dans Supabase
2. La section "DONNÉES DE SEED" a bien inséré les exercices

### Erreur au build

Essayez de supprimer `.next` et `node_modules` puis réinstaller :

```bash
rm -rf .next node_modules
npm install
npm run build
```

## 🎯 Prochaines étapes

1. Créer votre premier compte
2. Explorer la bibliothèque d'exercices
3. (À venir) Créer un programme
4. (À venir) Planifier des séances
5. (À venir) Enregistrer vos performances

## 📖 Documentation complète

Pour plus de détails sur l'architecture et le développement, consultez :
- [README.md](README.md:1) - Documentation complète
- [CLAUDE.md](CLAUDE.md:1) - Règles d'architecture Clean Architecture
- [supabase-schema.sql](supabase-schema.sql:1) - Schéma de la base de données

---

**Bon entraînement ! 💪**
