# Architecture Clean Architecture - Règles pour Claude Code

> Ce projet suit une architecture Clean Architecture stricte. Consulte les guides détaillés dans `.claude/guides/` avant toute modification.

## 📚 Documentation complète

**Consulte systématiquement les guides selon le besoin :**

- **Architecture** : `.claude/guides/01-ARCHITECTURE.md` (principes, structure, patterns)
- **Repositories** : `.claude/guides/02-REPOSITORIES.md` (BaseRepository, DTOs, implémentations)
- **Services IA** : `.claude/guides/03-IA-SERVICES.md` (IaService, OpenAI, Gemini)

---

## ⚠️ Règles de dépendances (NON NÉGOCIABLES)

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

**Conséquence** : Si tu vois un import `infra/` ou `vendor/` dans un fichier `domain/`, c'est une VIOLATION CRITIQUE.

---

## 🏗️ Structure du projet

```
src/
├── core/                   # Framework-agnostic (contrats, DI)
│   ├── contracts/
│   └── di/
├── features/              # Business logic par domaine
│   └── {domain}/
│       ├── domain/        # Logique métier PURE (aucune dépendance technique)
│       │   ├── entities/
│       │   ├── repositories/    # INTERFACES uniquement + DTOs
│       │   └── usecases/
│       └── infra/         # Implémentations techniques
│           └── repositories/    # Implémentations concrètes
└── vendor/                # Wrappers services externes
```

---

## 🎯 Principes clés

### 1. Inversion de dépendances

- **Domain** définit les **interfaces** (ex: `ProductRepository`)
- **Infra** fournit les **implémentations** (ex: `SupabaseProductRepository`)
- **Use cases** utilisent les **interfaces**, jamais les implémentations

### 2. Use Cases = Business Logic

**Toute logique métier DOIT être dans un use case**, jamais dans :
- ❌ Controllers (backend)
- ❌ Composants (frontend)
- ❌ Repositories

### 3. DTOs obligatoires

**Chaque repository DOIT avoir :**
- `CreateDto` : Champs obligatoires (pas d'ID, pas de timestamps auto)
- `UpdateDto` : Champs optionnels (tous `?`)

Voir `.claude/guides/02-REPOSITORIES.md` pour la structure exacte.

### 4. Dependency Injection systématique

```typescript
// ❌ INTERDIT
const repo = new SupabaseProductRepository();

// ✅ OBLIGATOIRE
const repo = Di.productRepository();
```

Toutes les dépendances passent par `core/di/di.ts`.

---

## 📋 Workflow pour créer une feature

**TOUJOURS suivre ces étapes dans l'ordre :**

1. **Consulter** `.claude/guides/01-ARCHITECTURE.md` section "Étapes pour créer une feature"
2. Créer la structure de dossiers (`domain/`, `infra/`)
3. Définir les **entities** (`domain/entities/`)
4. Définir les **repositories** (interface + DTOs dans `domain/repositories/`)
5. **Implémenter** les repositories (`infra/repositories/`)
6. **Enregistrer** dans DI (`core/di/di.ts`)
7. Créer les **use cases** (`domain/usecases/`)
8. **Valider** avec les checklists des guides

---

## 🔍 Avant de coder, pose-toi ces questions

1. **Cette logique appartient-elle au domain (use case) ou à l'infra ?**
2. **Est-ce que j'importe une interface ou une implémentation concrète ?**
3. **Ai-je défini les DTOs pour ce repository ?**
4. **Ai-je enregistré cette dépendance dans le DI ?**
5. **Ce code respecte-t-il les règles de dépendances ?**

---

## 📖 Quand consulter quel guide

| Situation | Guide à lire |
|-----------|-------------|
| Créer une feature | `01-ARCHITECTURE.md` |
| Créer/modifier un repository | `02-REPOSITORIES.md` |
| Intégrer OpenAI/Gemini | `03-IA-SERVICES.md` |

---

## ⚡ Quick Reference

### Créer un repository

```
Interface domain/repositories/ :
- Étend BaseRepository<Entity, CreateDto, UpdateDto>
- DTOs dans le même fichier

Implémentation infra/repositories/ :
- Étend BaseSupabaseRepository (ou autre)
- Implémente fromJson() et all()

Enregistrement core/di/di.ts :
- static xxxRepository(): XxxRepository
```

### Créer un use case

```
Location : domain/usecases/{action}/{action}-usecase.ts
- Dépendances via constructor (interfaces uniquement)
- Une méthode publique : handle(params)
- Logique métier pure
```

### Utiliser IaService

```typescript
const iaService = Di.iaService('gpt-4o-mini');
iaService
  .setSystem('You are...')
  .addUser('...');

const result = await iaService.getCompletionResult<string>({ ... });
```

---

## 🚨 Anti-patterns à détecter

### ❌ Domain importe Infra

```typescript
// ❌ VIOLATION CRITIQUE
import { SupabaseOrderRepository } from '../../../infra/...';
```

### ❌ Logique métier hors use case

```typescript
// ❌ Dans un controller
const total = items.reduce((sum, item) => sum + item.price, 0);
```

### ❌ Pas de DTOs

```typescript
// ❌ Repository sans DTOs
export interface ProductRepository extends BaseRepository<Product, any, any>
```

### ❌ Instanciation directe

```typescript
// ❌ Sans DI
const repo = new SupabaseProductRepository();
```

---

## 💡 En cas de doute

**TOUJOURS consulter les guides dans `.claude/guides/` avant de prendre une décision architecturale.**

Si une règle n'est pas claire, demande des clarifications en référençant la section précise du guide.

---

## 📌 Checklist validation

Avant de considérer une tâche terminée :

- [ ] Règles de dépendances respectées (domain ne dépend pas de infra/vendor)
- [ ] DTOs présents pour tous les repositories
- [ ] Logique métier dans les use cases
- [ ] DI utilisé partout (pas d'instanciation directe)
- [ ] Naming conventions respectées (kebab-case fichiers, PascalCase classes)
- [ ] Code validé avec la checklist du guide correspondant

---

**Principe fondamental** : *Le domaine métier ne dépend de rien. Tout dépend du domaine.*
