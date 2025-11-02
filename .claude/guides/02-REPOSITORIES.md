# Guide des Repositories

> Guide détaillé sur le pattern Repository : BaseRepository, DTOs, et implémentations concrètes

## Vue d'ensemble

Le pattern Repository isole la logique d'accès aux données. Il permet de :
- ✅ Changer de technologie de persistance sans impacter le domaine
- ✅ Tester le code métier sans dépendre d'une DB
- ✅ Centraliser les requêtes et optimisations

**Principe clé** : Le domaine définit **l'interface**, l'infrastructure fournit **l'implémentation**.

---

## Architecture Repository

```
features/{domain}/
├── domain/
│   └── repositories/
│       └── {entity}-repository.ts    # Interface + DTOs
└── infra/
    └── repositories/
        └── {tech}-{entity}-repository.ts    # Implémentation

features/shared/
├── domain/
│   └── repositories/
│       └── base-repository.ts    # Interface de base
└── infra/
    └── repositories/
        └── base-{tech}-repository.ts    # Implémentation de base
```

---

## BaseRepository Interface

**Emplacement** : `features/shared/domain/repositories/base-repository.ts`

### Signature

```typescript
export interface BaseRepository<
  M extends JsonSerializable,    // Model (Entity)
  C extends JsonSerializable,    // CreateDto
  U extends JsonSerializable,    // UpdateDto
> {
  // Lecture
  all(params?: object): Promise<Array<M>>;
  findByIdOrFail(id: number | string): Promise<M>;

  // Écriture
  createOrFail(record: C): Promise<M>;
  updateOrFail(id: number | string, record: U): Promise<void>;
  upsertOrFail(record: U): Promise<M>;
  delete(id: number | string): Promise<void>;

  // Bulk operations
  bulkCreateOrFail(records: Array<C>): Promise<Array<M>>;
  bulkSelectOrFail(ids: Array<string | number>): Promise<Array<M>>;
  bulkUpsertOrFail(records: Array<U>): Promise<Array<M>>;

  // Utilitaires
  queryBuilder(): Promise<object>;
  paginate(params: {
    select?: string;
    pageSize?: number;
    where?: (q: any) => any;
  }): AsyncGenerator<M[]>;
}
```

### Paramètres génériques

- **`M` (Model)** : L'entité du domaine (ex: `Product`, `User`)
- **`C` (CreateDto)** : DTO pour la création (contient les champs obligatoires)
- **`U` (UpdateDto)** : DTO pour la mise à jour (tous les champs optionnels)

**Important** : Les 3 doivent implémenter `JsonSerializable`.

---

## DTOs (Data Transfer Objects)

### Pourquoi les DTOs ?

Les DTOs séparent la structure de l'entité de celle des opérations :
- **CreateDto** : Champs obligatoires pour créer (sans ID, sans timestamps auto)
- **UpdateDto** : Champs optionnels pour mettre à jour (partiel)

### CreateDto

**Structure** :

```typescript
export class CreateProductDto implements JsonSerializable {
  constructor(
    public name: string,
    public price: number,
    public categoryId: number
  ) {}

  toJson() {
    return {
      name: this.name,
      price: this.price,
      category_id: this.categoryId,
    };
  }
}
```

**Checklist CreateDto** :
- ✅ Contient uniquement les champs nécessaires à la création
- ✅ PAS de `id` (généré par la DB)
- ✅ PAS de `createdAt`, `updatedAt` (gérés par la DB)
- ✅ Tous les champs sont **obligatoires** (via constructor)
- ✅ Implémente `toJson()` avec mapping camelCase → snake_case

---

### UpdateDto

**Structure** :

```typescript
export class UpdateProductDto implements JsonSerializable {
  public name?: string;
  public price?: number;
  public categoryId?: number;

  constructor(params: {
    name?: string;
    price?: number;
    categoryId?: number;
  }) {
    this.name = params.name;
    this.price = params.price;
    this.categoryId = params.categoryId;
  }

  toJson(): Partial<ProductJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.price !== undefined) json.price = this.price;
    if (this.categoryId !== undefined) json.category_id = this.categoryId;
    return json;
  }
}
```

**Checklist UpdateDto** :
- ✅ Tous les champs sont **optionnels** (`?`)
- ✅ Constructor prend un objet avec propriétés optionnelles
- ✅ `toJson()` ne retourne que les champs définis (pas `undefined`)
- ✅ Type de retour : `Partial<{Entity}JSON>`

---

## Repository Interface (Domain)

**Emplacement** : `features/{domain}/domain/repositories/{entity}-repository.ts`

### Structure complète

```typescript
import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { Product, ProductJSON } from '../entities/product';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateProductDto implements JsonSerializable {
  constructor(
    public name: string,
    public price: number,
    public categoryId: number
  ) {}

  toJson() {
    return {
      name: this.name,
      price: this.price,
      category_id: this.categoryId,
    };
  }
}

export class UpdateProductDto implements JsonSerializable {
  public name?: string;
  public price?: number;
  public categoryId?: number;

  constructor(params: {
    name?: string;
    price?: number;
    categoryId?: number;
  }) {
    this.name = params.name;
    this.price = params.price;
    this.categoryId = params.categoryId;
  }

  toJson(): Partial<ProductJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.price !== undefined) json.price = this.price;
    if (this.categoryId !== undefined) json.category_id = this.categoryId;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface ProductRepository
  extends BaseRepository<Product, CreateProductDto, UpdateProductDto> {
  // Méthodes spécifiques au domaine
  findByPriceRange(min: number, max: number): Promise<Array<Product>>;
  findByCategoryId(categoryId: number): Promise<Array<Product>>;
  searchByName(query: string): Promise<Array<Product>>;
}
```

**Points importants** :
1. Les DTOs sont **dans le même fichier** que l'interface
2. L'interface étend `BaseRepository<Entity, CreateDto, UpdateDto>`
3. On ajoute des **méthodes custom** spécifiques au domaine

---

## Repository Implementation (Infra)

**Emplacement** : `features/{domain}/infra/repositories/{tech}-{entity}-repository.ts`

### Structure complète

```typescript
import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { Product, ProductJSON } from '../../domain/entities/product';
import {
  ProductRepository,
  CreateProductDto,
  UpdateProductDto
} from '../../domain/repositories/product-repository';

export class SupabaseProductRepository
  extends BaseSupabaseRepository<Product, CreateProductDto, UpdateProductDto>
  implements ProductRepository {

  constructor() {
    super('products'); // nom de la table
  }

  // ─────────────────────────────────────────
  // Méthode abstraite obligatoire
  // ─────────────────────────────────────────

  fromJson(data: ProductJSON): Product {
    return Product.fromJson(data);
  }

  // ─────────────────────────────────────────
  // Override de all() (méthode abstraite)
  // ─────────────────────────────────────────

  async all(params?: { ids?: Array<number> }): Promise<Array<Product>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  // ─────────────────────────────────────────
  // Méthodes custom du domaine
  // ─────────────────────────────────────────

  async findByPriceRange(min: number, max: number): Promise<Array<Product>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .gte('price', min)
      .lte('price', max);

    if (error) {
      throw new Error(`Error fetching products by price range: ${error.message}`);
    }

    return data.map(item => this.fromJson(item));
  }

  async findByCategoryId(categoryId: number): Promise<Array<Product>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('category_id', categoryId);

    if (error) {
      throw new Error(`Error fetching products by category: ${error.message}`);
    }

    return data.map(item => this.fromJson(item));
  }

  async searchByName(query: string): Promise<Array<Product>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .ilike('name', `%${query}%`);

    if (error) {
      throw new Error(`Error searching products: ${error.message}`);
    }

    return data.map(item => this.fromJson(item));
  }
}
```

**Points importants** :
1. Étend `BaseSupabaseRepository<Entity, CreateDto, UpdateDto>`
2. Implémente l'interface du domaine (`ProductRepository`)
3. **Obligatoire** : Implémenter `fromJson(data): Entity`
4. **Obligatoire** : Implémenter `all(params?): Promise<Array<Entity>>`
5. Implémenter toutes les méthodes custom de l'interface

---

## BaseSupabaseRepository

**Emplacement** : `features/shared/infra/repositories/base-supabase-repository.ts`

### Caractéristiques

```typescript
export abstract class BaseSupabaseRepository<M, C, U>
  implements BaseRepository<M, C, U> {

  constructor(public tableName: string) {}

  // Méthodes abstraites à implémenter
  abstract fromJson(data: Record<any, any>): M;
  abstract all(params?: object): Promise<Array<M>>;

  // Méthode helper pour all() simple
  protected async _basicAll(): Promise<Array<M>> {
    const { error, data } = await (await this.queryBuilder()).select();
    if (error) throw new Error(`Error fetching all from ${this.tableName}`);
    return data.map(d => this.fromJson(d));
  }

  // Query builder pour requêtes custom
  async queryBuilder() {
    const client = this.getSupabaseDbClient();
    return client.from(this.tableName);
  }

  // Client Supabase
  getSupabaseDbClient() {
    return createSupabaseAdminClient();
  }

  // Toutes les méthodes CRUD sont implémentées
  async createOrFail(record: C): Promise<M> { ... }
  async updateOrFail(id: number | string, record: U): Promise<void> { ... }
  async findByIdOrFail(id: number | string): Promise<M> { ... }
  // ... etc
}
```

**Ce que fait `BaseSupabaseRepository`** :
- ✅ Implémente toutes les méthodes CRUD de `BaseRepository`
- ✅ Gère la connexion Supabase via `getSupabaseDbClient()`
- ✅ Transforme automatiquement les DTOs via `toJson()`
- ✅ Transforme les résultats via `fromJson()`
- ✅ Fournit `queryBuilder()` pour requêtes custom

**Ce que vous devez faire** :
- ⚠️ Implémenter `fromJson(data): Entity`
- ⚠️ Implémenter `all(params?)` (utilisez `_basicAll()` si simple)
- ⚠️ Implémenter les méthodes custom de votre interface

---

## Exemples d'utilisation

### Dans un Use Case

```typescript
export class GetProductsByCategoryUsecase {
  constructor(private productRepository: ProductRepository) {}

  async handle(params: { categoryId: number }): Promise<Array<Product>> {
    return this.productRepository.findByCategoryId(params.categoryId);
  }
}
```

### Dans un Controller (Backend)

```typescript
export const createProduct = async (req: Request, res: Response) => {
  const { name, price, categoryId } = req.body;

  const usecase = new CreateProductUsecase(Di.productRepository());
  const product = await usecase.handle({ name, price, categoryId });

  return res.status(201).json(product.toJson());
};
```

---

## Cas particuliers

### 1. Repository sans CreateDto

Si l'entité n'est jamais créée via l'application (données seed, ou externes) :

```typescript
export class EmptyCreateDto implements JsonSerializable {
  toJson() {
    return {};
  }
}

export interface ProductRepository
  extends BaseRepository<Product, EmptyCreateDto, UpdateProductDto> {
  // ...
}
```

---

### 2. Repository avec recherche vectorielle

Exemple avec embeddings (recherche sémantique) :

```typescript
export interface IngredientRepository
  extends BaseRepository<Ingredient, CreateIngredientDto, UpdateIngredientDto> {

  searchByEmbedding(params: {
    embedding: Array<number>;
    threshold?: number;
  }): Promise<Array<Ingredient>>;
}

// Implémentation
async searchByEmbedding(params: {
  embedding: Array<number>;
  threshold = 0.8;
}): Promise<Array<Ingredient>> {
  const { data, error } = await (await this.queryBuilder())
    .rpc('match_ingredients', {
      query_embedding: params.embedding,
      match_threshold: params.threshold,
    });

  if (error) throw new Error(`Error searching ingredients: ${error.message}`);
  return data.map(item => this.fromJson(item));
}
```

---

### 3. Repository avec relations

Exemple avec jointures :

```typescript
async findWithCategory(id: number): Promise<Product> {
  const { data, error } = await (await this.queryBuilder())
    .select(`
      *,
      category:categories(id, name)
    `)
    .eq('id', id)
    .single();

  if (error || !data) {
    throw new Error(`Product not found: ${id}`);
  }

  return this.fromJson(data);
}
```

---

## Adaptation selon la technologie

### Supabase (PostgreSQL)

```typescript
export class SupabaseProductRepository
  extends BaseSupabaseRepository<...>
  implements ProductRepository {

  getSupabaseDbClient() {
    return createSupabaseAdminClient(); // ou createClient() selon contexte
  }
}
```

**Note** : Le SDK Supabase varie selon le contexte :
- **Firebase/Node.js** : `@supabase/supabase-js`
- **Next.js App Router** : `@supabase/ssr`

---

### Prisma (tous ORM)

```typescript
export abstract class BasePrismaRepository<M, C, U>
  implements BaseRepository<M, C, U> {

  constructor(protected prisma: PrismaClient, protected modelName: string) {}

  abstract fromJson(data: any): M;

  async createOrFail(record: C): Promise<M> {
    const data = await this.prisma[this.modelName].create({
      data: record.toJson(),
    });
    return this.fromJson(data);
  }

  // ... autres méthodes
}

// Utilisation
export class PrismaProductRepository
  extends BasePrismaRepository<Product, CreateProductDto, UpdateProductDto>
  implements ProductRepository {

  constructor() {
    super(prisma, 'product');
  }

  fromJson(data: any): Product {
    return Product.fromJson(data);
  }
}
```

---

### MongoDB

```typescript
export abstract class BaseMongoRepository<M, C, U>
  implements BaseRepository<M, C, U> {

  constructor(protected collectionName: string) {}

  abstract fromJson(data: any): M;

  protected get collection() {
    return db.collection(this.collectionName);
  }

  async createOrFail(record: C): Promise<M> {
    const result = await this.collection.insertOne(record.toJson());
    const data = await this.collection.findOne({ _id: result.insertedId });
    return this.fromJson(data);
  }
}
```

---

## Checklist complète

### Pour chaque Repository

#### Interface (Domain)

- [ ] Fichier : `domain/repositories/{entity}-repository.ts`
- [ ] DTOs définis (`CreateDto`, `UpdateDto`)
- [ ] `CreateDto` : Champs obligatoires, pas d'ID, implémente `toJson()`
- [ ] `UpdateDto` : Champs optionnels, implémente `toJson()` partiel
- [ ] Interface étend `BaseRepository<Entity, CreateDto, UpdateDto>`
- [ ] Méthodes custom spécifiques au domaine ajoutées

#### Implémentation (Infra)

- [ ] Fichier : `infra/repositories/{tech}-{entity}-repository.ts`
- [ ] Étend `Base{Tech}Repository<Entity, CreateDto, UpdateDto>`
- [ ] Implémente l'interface du domaine
- [ ] Constructor appelle `super(tableName)` ou équivalent
- [ ] Méthode `fromJson(data)` implémentée
- [ ] Méthode `all(params?)` implémentée
- [ ] Toutes les méthodes custom implémentées

#### DI

- [ ] Enregistré dans `core/di/di.ts`
- [ ] Retourne l'interface, pas l'implémentation

```typescript
static productRepository(): ProductRepository {
  return new SupabaseProductRepository();
}
```

---

## Anti-patterns à éviter

### ❌ DTOs dans l'entité

```typescript
// ❌ MAUVAIS
export class Product {
  static createDto() { ... }
}
```

**Pourquoi ?** : Les DTOs sont des contrats de l'interface Repository (domaine), pas de l'entité.

---

### ❌ Logique métier dans le repository

```typescript
// ❌ MAUVAIS
async createProduct(dto: CreateProductDto): Promise<Product> {
  // ❌ Validation métier ici
  if (dto.price < 0) {
    throw new Error('Price must be positive');
  }
  return this.createOrFail(dto);
}

// ✅ BON : Validation dans le use case
export class CreateProductUsecase {
  async handle(params: { name: string; price: number }) {
    // ✅ Validation métier dans le use case
    if (params.price < 0) {
      throw new Error('Price must be positive');
    }

    const dto = new CreateProductDto(params.name, params.price);
    return this.productRepository.createOrFail(dto);
  }
}
```

---

### ❌ Importer l'implémentation au lieu de l'interface

```typescript
// ❌ MAUVAIS
import { SupabaseProductRepository } from '../../infra/...';

export class CreateProductUsecase {
  constructor(private repo: SupabaseProductRepository) {} // ❌
}

// ✅ BON
import { ProductRepository } from '../../repositories/product-repository';

export class CreateProductUsecase {
  constructor(private repo: ProductRepository) {} // ✅
}
```

---

## Résumé

### Flow de création d'un Repository

1. **Définir l'entité** (`domain/entities/{entity}.ts`)
2. **Créer les DTOs** (`domain/repositories/{entity}-repository.ts`)
   - `CreateDto` : Champs obligatoires
   - `UpdateDto` : Champs optionnels
3. **Définir l'interface** (même fichier)
   - Étend `BaseRepository<Entity, CreateDto, UpdateDto>`
   - Ajouter méthodes custom
4. **Implémenter** (`infra/repositories/{tech}-{entity}-repository.ts`)
   - Étend `Base{Tech}Repository`
   - Implémente `fromJson()` et `all()`
   - Implémente méthodes custom
5. **Enregistrer dans DI** (`core/di/di.ts`)

### Avantages

- ✅ **Testabilité** : Mock l'interface facilement
- ✅ **Flexibilité** : Changez de DB sans toucher au domaine
- ✅ **Type safety** : DTOs typés, pas d'erreurs runtime
- ✅ **Maintenabilité** : Logique d'accès centralisée
- ✅ **Réutilisabilité** : `BaseRepository` évite la duplication

---

## Liens

- Guide principal : [01-ARCHITECTURE.md](./01-ARCHITECTURE.md)
- Guide services IA : [03-IA-SERVICES.md](./03-IA-SERVICES.md)
