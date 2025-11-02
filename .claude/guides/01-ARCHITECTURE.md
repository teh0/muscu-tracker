# Guide d'Architecture Clean Architecture

> Guide générique définissant l'architecture centrale commune à tous les projets TypeScript (API backend, Next.js, etc.)

## Principes fondamentaux

### Les 4 règles d'or

1. **Inversion des dépendances** : Le domaine ne dépend jamais de l'infrastructure
2. **Séparation des préoccupations** : Chaque couche a une responsabilité claire
3. **Testabilité** : Le code métier est isolé et testable sans dépendances externes
4. **Indépendance du framework** : Le business logic ne connaît ni Express, ni Next.js

### Règles de dépendances (CRITIQUES)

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

**Principe clé** : Le domaine métier (`features/{domain}/domain/`) ne dépend de RIEN sauf de `core/`.

---

## Structure des dossiers

### Les 3 dossiers principaux

```
src/
├── core/        # Contrats et DI framework-agnostic
├── features/    # Business logic par domaine métier
└── vendor/      # Wrappers de services externes
```

### Vue d'ensemble complète

```
src/
│
├── core/                           # Noyau framework-agnostic
│   ├── contracts/                  # Interfaces de base
│   │   └── json-serializable.ts
│   └── di/                         # Dependency Injection
│       └── di.ts
│
├── features/                       # Domaines métier
│   ├── {domain}/                   # Ex: product, user, order
│   │   ├── domain/                 # Business logic PUR
│   │   │   ├── entities/           # Objets avec identité
│   │   │   ├── value-objects/      # Objets immuables
│   │   │   ├── collections/        # Opérations sur collections
│   │   │   ├── enum/               # Énumérations métier
│   │   │   ├── repositories/       # Interfaces + DTOs
│   │   │   └── usecases/           # Cas d'usage
│   │   │       └── {action}/
│   │   │           └── {action}-usecase.ts
│   │   └── infra/                  # Implémentations techniques
│   │       ├── repositories/       # Implémentations concrètes
│   │       └── coordinators/       # Orchestration workflows
│   └── shared/                     # Code partagé
│       ├── domain/
│       │   ├── repositories/       # BaseRepository
│       │   ├── services/           # Abstractions (IaService, etc.)
│       │   └── utils/
│       └── infra/
│           ├── repositories/       # Implémentations de base
│           ├── services/
│           └── utils/
│
└── vendor/                         # Wrappers services externes
    ├── supabase/
    ├── openai/
    └── {service}/
```

---

## Explications des couches

### `core/` - Le noyau

**Rôle** : Contrats de base et container DI. Ne dépend de rien.

- `contracts/` : Interfaces fondamentales (`JsonSerializable`)
- `di/` : Container d'injection de dépendances

**Règle** : `core/` ne doit JAMAIS importer depuis `features/` ou `vendor/`.

---

### `features/{domain}/domain/` - Le cœur métier

**Le cœur de votre application**. Ce code :
- ✅ Contient toute la logique métier
- ✅ Est 100% testable sans dépendances externes
- ✅ Ne connaît pas la DB, les APIs, le framework
- ✅ Ne dépend QUE de `core/`

**Sous-dossiers** :
- `entities/` : Objets avec identité (ID) et comportements
- `value-objects/` : Objets immuables sans identité
- `repositories/` : **Interfaces uniquement** + DTOs (CreateDto, UpdateDto)
- `usecases/` : Cas d'usage métier (1 action = 1 use case = 1 dossier)
- `collections/` : Opérations sur collections d'entités
- `enum/` : Énumérations métier

---

### `features/{domain}/infra/` - Les implémentations

**Connecte le domaine au monde extérieur** :
- Base de données (Supabase, Prisma, MongoDB)
- APIs externes
- Services cloud

**Sous-dossiers** :
- `repositories/` : Implémentations concrètes des interfaces domain
- `coordinators/` : Orchestration de plusieurs use cases

---

### `vendor/` - Wrappers externes

**Rôle** : Isoler les SDKs et APIs tierces.

**Exemple** :
```typescript
// vendor/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

export const supabaseClient = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);
```

**Pourquoi ?** Si vous changez de techno (Supabase → Prisma), vous modifiez uniquement `infra/repositories/`.

---

## Flux de dépendances

```
┌──────────────────────────┐
│         core/            │  Aucune dépendance
└──────────────────────────┘
            ↑
            │ (dépend de)
┌──────────────────────────┐
│   features/domain/       │  Dépend de core/
│  (entities, usecases)    │
└──────────────────────────┘
            ↑
            │ (implémente)
┌──────────────────────────┐
│   features/infra/        │  Dépend de domain/ + vendor/
│  (repositories impl)     │
└──────────────────────────┘
            ↑
            │ (utilise)
┌──────────────────────────┐
│       vendor/            │  Dépend de libs externes
└──────────────────────────┘
```

---

## Patterns principaux

### 1. Entity

**Où** : `features/{domain}/domain/entities/{entity}.ts`

**Quand** : Objet métier avec identité (ID) et comportements

```typescript
import { JsonSerializable } from '@/core/contracts/json-serializable';

export class Product implements JsonSerializable {
  constructor(
    public id: number,
    public name: string,
    public price: number,
    public createdAt: Date
  ) {}

  static fromJson(json: ProductJSON): Product {
    return new Product(
      json.id,
      json.name,
      json.price,
      new Date(json.created_at)
    );
  }

  toJson(): ProductJSON {
    return {
      id: this.id,
      name: this.name,
      price: this.price,
      created_at: this.createdAt.toISOString(),
    };
  }

  // Méthodes métier
  applyDiscount(percentage: number): number {
    return this.price * (1 - percentage / 100);
  }
}

export type ProductJSON = {
  id: number;
  name: string;
  price: number;
  created_at: string;
};
```

---

### 2. Value Object

**Où** : `features/{domain}/domain/value-objects/{name}.ts`

**Quand** : Objet immuable sans identité, souvent imbriqué

```typescript
export class Address implements JsonSerializable {
  constructor(
    public street: string,
    public city: string,
    public zipCode: string
  ) {}

  static fromJson(json: AddressJSON): Address { ... }
  toJson(): AddressJSON { ... }

  getFullAddress(): string {
    return `${this.street}, ${this.zipCode} ${this.city}`;
  }
}
```

**Différence Entity vs Value Object** :
- **Entity** : A une identité (ID), cycle de vie propre
- **Value Object** : Défini par ses valeurs, immuable

---

### 3. Repository

Voir le guide détaillé : [02-REPOSITORIES.md](./02-REPOSITORIES.md)

**Résumé** :
1. **Interface** dans `domain/repositories/` + DTOs
2. **Implémentation** dans `infra/repositories/`
3. Étend `BaseRepository` (interface) et `Base{Tech}Repository` (implémentation)

---

### 4. Use Case

**Où** : `features/{domain}/domain/usecases/{action}/{action}-usecase.ts`

```typescript
export class ApplyDiscountToExpiredProductsUsecase {
  constructor(private productRepository: ProductRepository) {}

  async handle(params: { discountPercentage: number }): Promise<void> {
    const expiredProducts = await this.productRepository.findExpiredProducts();

    for (const product of expiredProducts) {
      const newPrice = product.applyDiscount(params.discountPercentage);
      await this.productRepository.updateOrFail(product.id, { price: newPrice });
    }
  }
}
```

**Checklist** :
- ✅ Un dossier par use case
- ✅ Dépendances injectées via constructeur (interfaces uniquement)
- ✅ Une méthode publique : `handle(params)`
- ✅ Pas de dépendances framework/infrastructure

---

### 5. Coordinator

**Où** : `features/{domain}/infra/coordinators/{action}-coordinator.ts`

**Quand** : Orchestrer plusieurs use cases dans un workflow complexe

```typescript
export class WeeklyMaintenanceCoordinator {
  async handle(): Promise<void> {
    await this._applyDiscounts();
    await Promise.all([
      this._notifyUsers(),
      this._generateReport(),
    ]);
  }

  private async _applyDiscounts(): Promise<void> {
    const usecase = new ApplyDiscountUsecase(Di.productRepository());
    await usecase.handle({ discountPercentage: 20 });
  }
}
```

---

### 6. Dependency Injection

**Où** : `core/di/di.ts`

```typescript
export class Di {
  // REPOSITORIES
  static productRepository(): ProductRepository {
    return new SupabaseProductRepository();
  }

  // SERVICES
  static emailService(): EmailService {
    return new SendgridEmailService();
  }

  // Stratégies multiples
  static paymentService(provider: 'stripe' | 'paypal'): PaymentService {
    return provider === 'stripe'
      ? new StripePaymentService()
      : new PaypalPaymentService();
  }
}
```

**Règles** :
- ✅ Retourne toujours des **interfaces**, jamais des implémentations
- ✅ Point central pour toutes les dépendances
- ✅ Facilite le changement d'implémentation

---

## Étapes pour créer une feature

### 1. Structure de dossiers

```bash
mkdir -p src/features/{domain}/domain/{entities,repositories,usecases}
mkdir -p src/features/{domain}/infra/{repositories,coordinators}
```

### 2. Définir les entités

Créer `domain/entities/{entity}.ts` avec :
- Classe implémentant `JsonSerializable`
- `fromJson()` et `toJson()`
- Type `{Entity}JSON`
- Méthodes métier

### 3. Définir les repositories

Créer `domain/repositories/{entity}-repository.ts` avec :
- DTOs (`CreateDto`, `UpdateDto`)
- Interface étendant `BaseRepository`

Voir guide détaillé : [02-REPOSITORIES.md](./02-REPOSITORIES.md)

### 4. Implémenter les repositories

Créer `infra/repositories/{tech}-{entity}-repository.ts`

### 5. Enregistrer dans DI

```typescript
// core/di/di.ts
static productRepository(): ProductRepository {
  return new SupabaseProductRepository();
}
```

### 6. Créer les use cases

Créer `domain/usecases/{action}/{action}-usecase.ts`

---

## Adaptation selon le type de projet

L'architecture centrale (core, features, vendor) est **identique** partout. Seule la couche de présentation change.

### Backend API (Express, Fastify, Hono)

**Ajout** : `core/http/`
```
core/http/
├── controllers/   # Handlers de requêtes
├── middlewares/
├── errors/
└── router.ts
```

**Flow** : `HTTP → Router → Controller → Use Case → Repository → DB`

---

### Frontend (Next.js, React, Vue)

**Ajout** : `features/{domain}/ui/`
```
features/{domain}/ui/
├── components/    # Composants React/Vue
├── hooks/         # Custom hooks
└── stores/        # State management
```

**Différence** : Les repositories font des `fetch` vers une API au lieu d'accéder directement à la DB.

```typescript
// infra/repositories/api-product-repository.ts
export class ApiProductRepository implements ProductRepository {
  async all(): Promise<Array<Product>> {
    const response = await fetch('/api/products');
    const data = await response.json();
    return data.map(Product.fromJson);
  }
}
```

**DI adaptatif** :
```typescript
static productRepository(): ProductRepository {
  // Client : API repository
  if (typeof window !== 'undefined') {
    return new ApiProductRepository();
  }
  // Serveur : DB repository
  return new SupabaseProductRepository();
}
```

---

### Fullstack (Next.js App Router, SvelteKit)

Combine les deux :
- **Server Components/API Routes** : Repositories DB directs
- **Client Components** : Repositories API (fetch)
- Le DI s'adapte automatiquement

---

## Checklist de validation

### Structure
- [ ] Dossiers `domain/` et `infra/` créés
- [ ] Entities dans `domain/entities/`
- [ ] Repositories interface dans `domain/repositories/`
- [ ] Repositories implémentation dans `infra/repositories/`

### Règles de dépendances
- [ ] `domain/` n'importe jamais depuis `infra/`
- [ ] `domain/` n'importe jamais depuis `vendor/`
- [ ] Seul `core/contracts/` est importé depuis `domain/`

### Naming
- [ ] Fichiers : kebab-case
- [ ] Classes : PascalCase
- [ ] Méthodes : camelCase

---

## Anti-patterns à éviter

### ❌ Domain dépend de Infra

```typescript
// ❌ MAUVAIS
import { SupabaseOrderRepository } from '../../../infra/...';
export class CreateOrderUsecase {
  constructor(private repo: SupabaseOrderRepository) {} // ❌
}

// ✅ BON
import { OrderRepository } from '../../repositories/order-repository';
export class CreateOrderUsecase {
  constructor(private repo: OrderRepository) {} // ✅
}
```

---

### ❌ Entités anémiques

```typescript
// ❌ MAUVAIS : Aucun comportement métier
export class Order {
  constructor(public id: number, public status: string) {}
}

// ✅ BON : Comportements métier encapsulés
export class Order {
  constructor(public id: number, public status: OrderStatus) {}

  canBeCancelled(): boolean {
    return this.status === 'pending';
  }
}
```

---

### ❌ Logique métier hors du domain

```typescript
// ❌ MAUVAIS : Logique dans le controller
const total = items.reduce((sum, item) => sum + item.price, 0);

// ✅ BON : Logique dans un use case
const usecase = new CalculateOrderTotalUsecase(Di.orderRepository());
const total = await usecase.handle({ items });
```

---

## Ressources

### Guides complémentaires
- [02-REPOSITORIES.md](./02-REPOSITORIES.md) - Détails sur BaseRepository, DTOs, implémentations
- [03-IA-SERVICES.md](./03-IA-SERVICES.md) - Services IA (IaService abstrait, OpenAI, Gemini)

### Liens utiles
- [Clean Architecture - Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Repository Pattern - Martin Fowler](https://martinfowler.com/eaaCatalog/repository.html)

---

## Principe clé

> **Le domaine métier ne dépend de rien. Tout dépend du domaine.**

Cette règle garantit :
- ✅ Maintenabilité : Code organisé et clair
- ✅ Testabilité : Logique métier isolée
- ✅ Scalabilité : Ajout de features sans impact
- ✅ Flexibilité : Changement de techno sans réécriture
