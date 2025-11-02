# Guide des Services IA

> Guide détaillé sur le pattern Service IA : classe abstraite IaService, implémentations OpenAI et Gemini

## Vue d'ensemble

Le pattern Service IA permet d'abstraire les appels aux modèles d'IA (LLMs et embeddings) pour :
- ✅ Changer de provider (OpenAI, Gemini, Anthropic, etc.) sans impacter le domaine
- ✅ Utiliser plusieurs providers simultanément
- ✅ Centraliser la gestion des conversations (messages)
- ✅ Standardiser les appels de complétion et d'embedding

**Principe clé** : Le domaine définit **l'abstraction** (`IaService`), l'infrastructure fournit **les implémentations** (`OpenaiIaService`, `GeminiIaService`).

---

## Architecture Service IA

```
features/shared/
├── domain/
│   └── services/
│       └── ia/
│           ├── ia-service.ts         # Classe abstraite
│           └── types.ts               # Types (ChatMessage, options, etc.)
└── infra/
    └── services/
        └── ia/
            ├── openai-ia-service.ts   # Implémentation OpenAI
            └── gemini-ia-service.ts   # Implémentation Gemini

vendor/
├── openai/
│   └── client.ts                      # Wrapper client OpenAI
└── gemini/
    └── client.ts                      # Wrapper client Gemini
```

---

## IaService (Classe abstraite)

**Emplacement** : `features/shared/domain/services/ia/ia-service.ts`

### Signature

```typescript
export abstract class IaService {
  protected messages: ChatMessage[] = [];

  constructor(protected model: IAModel) {}

  // Méthodes abstraites (à implémenter)
  abstract getCompletionResult<T>(options: CompletionOptions): Promise<T>;
  abstract generateEmbedding(options: EmbeddingOptions): Promise<Array<number>>;

  // Méthodes concrètes (gestion des messages)
  setSystem(content: string): this;
  addUser(content: string): this;
  addAssistant(content: string): this;
  add(role: ChatMessage['role'], content: string): this;
  setMessages(messages: ChatMessage[], keepSingleSystem?: boolean): this;
  clearMessages(options?: { keepSystem?: boolean }): this;

  // Helpers
  getSystemMessages(): string;
  getUserMessages(): string;
}
```

---

### Types

```typescript
// Types de messages
export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

// Modèles supportés
export type IAModel =
  | 'gpt-4o-mini'
  | 'gpt-5-mini'
  | 'gpt-5-nano'
  | 'text-embedding-3-small'
  | 'gemini-2.0-flash'
  | 'gemini-2.5-flash'
  | 'gemini-embedding-001';

// Options de complétion
export type CompletionOptions = {
  temperature?: number;
  maxTokens?: number;
  schemaType?: any;      // Zod schema pour structured output
  schemaName?: string;
};

// Options d'embedding
export type EmbeddingOptions = {
  input: string;
};
```

---

### Gestion des messages (Fluent API)

La classe `IaService` fournit une **API fluide** pour construire les conversations :

```typescript
const iaService = new OpenaiIaService('gpt-4o-mini');

iaService
  .setSystem('You are a helpful assistant specializing in cooking.')
  .addUser('What ingredients do I need for a pasta carbonara?')
  .addAssistant('For pasta carbonara, you need: pasta, eggs, bacon, parmesan, black pepper.')
  .addUser('Can I replace bacon with pancetta?');

const response = await iaService.getCompletionResult<string>({
  temperature: 0.7,
});
```

---

### Méthodes de gestion des messages

#### `setSystem(content: string): this`

Définit ou remplace le message système.

```typescript
iaService.setSystem('You are a cooking expert.');
```

**Comportement** :
- Si un message `system` existe déjà, il est remplacé
- Sinon, il est ajouté au début (position 0)
- Retourne `this` pour chaînage

---

#### `addUser(content: string): this`

Ajoute un message utilisateur.

```typescript
iaService.addUser('How do I cook a steak?');
```

---

#### `addAssistant(content: string): this`

Ajoute un message assistant (pour few-shot learning ou conversation).

```typescript
iaService
  .addUser('What is 2+2?')
  .addAssistant('2+2 equals 4.')
  .addUser('What is 3+3?');
```

---

#### `setMessages(messages: ChatMessage[], keepSingleSystem?: boolean): this`

Remplace tous les messages.

```typescript
const history: ChatMessage[] = [
  { role: 'system', content: 'You are helpful.' },
  { role: 'user', content: 'Hello!' },
  { role: 'assistant', content: 'Hi there!' },
];

iaService.setMessages(history);
```

**Paramètre `keepSingleSystem`** :
- `true` : Garde un seul message système (le premier trouvé)
- `false` (défaut) : Garde tous les messages système

---

#### `clearMessages(options?: { keepSystem?: boolean }): this`

Efface les messages.

```typescript
// Tout effacer
iaService.clearMessages();

// Garder le message système
iaService.clearMessages({ keepSystem: true });
```

---

#### Helpers

```typescript
// Récupérer tous les messages système concaténés
const systemPrompt = iaService.getSystemMessages(); // "System 1. System 2."

// Récupérer tous les messages user concaténés
const userPrompts = iaService.getUserMessages(); // "User 1. User 2."
```

---

## Implémentations

### OpenaiIaService

**Emplacement** : `features/shared/infra/services/ia/openai-ia-service.ts`

```typescript
import { createOpenAiClient } from '@/vendor/openai';
import { IaService } from '../../../domain/services/ia/ia-service';
import {
  CompletionOptions,
  EmbeddingOptions,
} from '../../../domain/services/ia/types';
import { zodTextFormat } from 'openai/helpers/zod';

export class OpenaiIaService extends IaService {
  // ─────────────────────────────────────────
  // Embedding
  // ─────────────────────────────────────────

  async generateEmbedding({ input }: EmbeddingOptions): Promise<Array<number>> {
    const client = createOpenAiClient();

    const result = await client.embeddings.create({
      model: this.model,
      input,
      encoding_format: 'float',
    });

    return result.data[0].embedding;
  }

  // ─────────────────────────────────────────
  // Complétion
  // ─────────────────────────────────────────

  async getCompletionResult<T>(options: CompletionOptions): Promise<T> {
    const client = createOpenAiClient();

    const { temperature, schemaType, schemaName, maxTokens } = options;

    // Structured output avec Zod schema
    if (schemaType && schemaName) {
      const result = await client.responses.parse({
        model: this.model,
        input: this.messages,
        max_output_tokens: maxTokens,
        temperature: temperature,
        text: {
          format: zodTextFormat(schemaType, schemaName),
        },
      });

      return result.output_parsed as T;
    }

    // Completion simple
    const result = await client.responses.create({
      model: this.model,
      instructions: this.getSystemMessages(),
      input: this.getUserMessages(),
    });

    return result.output_text as T;
  }
}
```

---

### GeminiIaService

**Emplacement** : `features/shared/infra/services/ia/gemini-ia-service.ts`

```typescript
import { createGeminiClient } from '@/vendor/gemini';
import { IaService } from '../../../domain/services/ia/ia-service';
import {
  CompletionOptions,
  EmbeddingOptions,
} from '../../../domain/services/ia/types';

export class GeminiIaService extends IaService {
  // ─────────────────────────────────────────
  // Embedding
  // ─────────────────────────────────────────

  async generateEmbedding({ input }: EmbeddingOptions): Promise<Array<number>> {
    const client = await createGeminiClient();

    const result = await client.models.embedContent({
      model: this.model,
      contents: input,
      config: {
        taskType: 'SEMANTIC_SIMILARITY',
        outputDimensionality: 1536,
      },
    });

    if (!result.embeddings || result.embeddings.length === 0) {
      throw new Error('No embeddings returned from Gemini API');
    }

    return result.embeddings[0].values || [];
  }

  // ─────────────────────────────────────────
  // Complétion
  // ─────────────────────────────────────────

  async getCompletionResult<T>(options: CompletionOptions): Promise<T> {
    const client = await createGeminiClient();

    const { temperature, schemaType, schemaName, maxTokens } = options;

    // Extraire system instruction
    const systemInstruction = this.messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n');

    // Convertir messages au format Gemini
    let contents = this.messages
      .filter((m) => m.role !== 'system')
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }],
      }));

    // Injecter system instruction dans le premier message user
    if (systemInstruction && contents.length > 0 && contents[0].role === 'user') {
      contents[0] = {
        ...contents[0],
        parts: [{
          text: `${systemInstruction}\n\n${contents[0].parts[0].text}`,
        }],
      };
    }

    // Configuration
    const config: any = {};
    if (temperature !== undefined) config.temperature = temperature;
    if (maxTokens !== undefined) config.maxOutputTokens = maxTokens;
    if (schemaType && schemaName) config.responseMimeType = 'application/json';

    // Appel API
    const result = await client.models.generateContent({
      model: this.model,
      contents,
      ...(Object.keys(config).length > 0 && { config }),
    });

    const text = result.text || '';

    if (!text) {
      throw new Error('No text returned from Gemini API');
    }

    // Parser JSON si schéma fourni
    if (schemaType && schemaName) {
      return JSON.parse(text) as T;
    }

    return text as T;
  }
}
```

---

## Dependency Injection

**Emplacement** : `core/di/di.ts`

```typescript
import { IaService } from '@/features/shared/domain/services/ia/ia-service';
import { OpenaiIaService } from '@/features/shared/infra/services/ia/openai-ia-service';
import { GeminiIaService } from '@/features/shared/infra/services/ia/gemini-ia-service';
import { IAModel } from '@/features/shared/domain/services/ia/types';

export class Di {
  static iaService(model: IAModel): IaService {
    // Stratégie : choisir l'implémentation selon le modèle
    if (model.startsWith('gpt-') || model.includes('embedding-3')) {
      return new OpenaiIaService(model);
    }

    if (model.startsWith('gemini-')) {
      return new GeminiIaService(model);
    }

    // Défaut
    return new OpenaiIaService(model);
  }

  // Alternative : factory par provider
  static openaiIaService(model: IAModel): IaService {
    return new OpenaiIaService(model);
  }

  static geminiIaService(model: IAModel): IaService {
    return new GeminiIaService(model);
  }
}
```

---

## Exemples d'utilisation

### 1. Génération de texte simple

```typescript
export class GenerateRecipeSummaryUsecase {
  async handle(params: { recipeName: string }): Promise<string> {
    const iaService = Di.iaService('gpt-4o-mini');

    iaService
      .setSystem('You are a professional chef summarizing recipes.')
      .addUser(`Summarize the recipe: ${params.recipeName}`);

    return iaService.getCompletionResult<string>({
      temperature: 0.7,
      maxTokens: 200,
    });
  }
}
```

---

### 2. Structured output avec Zod

```typescript
import { z } from 'zod';

const RecipeSchema = z.object({
  name: z.string(),
  ingredients: z.array(z.string()),
  steps: z.array(z.string()),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

export class ParseRecipeFromTextUsecase {
  async handle(params: { text: string }): Promise<z.infer<typeof RecipeSchema>> {
    const iaService = Di.iaService('gpt-4o-mini');

    iaService
      .setSystem('Extract recipe information from text.')
      .addUser(params.text);

    return iaService.getCompletionResult<z.infer<typeof RecipeSchema>>({
      schemaType: RecipeSchema,
      schemaName: 'Recipe',
      temperature: 0.3,
    });
  }
}
```

---

### 3. Génération d'embeddings

```typescript
export class GenerateIngredientEmbeddingUsecase {
  constructor(private ingredientRepository: IngredientRepository) {}

  async handle(params: { ingredientId: number }): Promise<void> {
    const ingredient = await this.ingredientRepository.findByIdOrFail(params.ingredientId);

    const iaService = Di.iaService('text-embedding-3-small');

    const embedding = await iaService.generateEmbedding({
      input: ingredient.name,
    });

    await this.ingredientRepository.updateOrFail(ingredient.id, {
      nameEmbedding: embedding,
    });
  }
}
```

---

### 4. Recherche sémantique

```typescript
export class SearchIngredientsByNameUsecase {
  constructor(private ingredientRepository: IngredientRepository) {}

  async handle(params: { query: string }): Promise<Array<Ingredient>> {
    // 1. Générer embedding de la requête
    const iaService = Di.iaService('text-embedding-3-small');
    const queryEmbedding = await iaService.generateEmbedding({
      input: params.query,
    });

    // 2. Rechercher par similarité
    return this.ingredientRepository.searchByEmbedding({
      embedding: queryEmbedding,
      threshold: 0.8,
    });
  }
}
```

---

### 5. Conversation multi-tours

```typescript
export class ChatWithRecipeBotUsecase {
  async handle(params: {
    conversationHistory: ChatMessage[];
    newMessage: string;
  }): Promise<string> {
    const iaService = Di.iaService('gemini-2.5-flash');

    iaService
      .setMessages(params.conversationHistory, true) // Garde système unique
      .addUser(params.newMessage);

    const response = await iaService.getCompletionResult<string>({
      temperature: 0.8,
    });

    return response;
  }
}
```

---

## Stratégies de choix de modèle

### Selon la tâche

```typescript
export class Di {
  static iaServiceForTask(task: 'embedding' | 'completion' | 'structured'): IaService {
    switch (task) {
      case 'embedding':
        return new OpenaiIaService('text-embedding-3-small');
      case 'structured':
        return new OpenaiIaService('gpt-4o-mini'); // Meilleur pour structured output
      case 'completion':
      default:
        return new GeminiIaService('gemini-2.5-flash'); // Plus rapide
    }
  }
}
```

---

### Selon le coût et la performance

```typescript
export class Di {
  static iaServiceByCostTier(tier: 'cheap' | 'balanced' | 'premium'): IaService {
    switch (tier) {
      case 'cheap':
        return new GeminiIaService('gemini-2.0-flash');
      case 'balanced':
        return new OpenaiIaService('gpt-4o-mini');
      case 'premium':
        return new OpenaiIaService('gpt-5-mini');
    }
  }
}
```

---

## Vendor Wrappers

### Wrapper OpenAI

**Emplacement** : `vendor/openai/client.ts`

```typescript
import OpenAI from 'openai';

let cachedClient: OpenAI | null = null;

export function createOpenAiClient(): OpenAI {
  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return cachedClient;
}
```

---

### Wrapper Gemini

**Emplacement** : `vendor/gemini/client.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';

let cachedClient: GoogleGenerativeAI | null = null;

export async function createGeminiClient(): Promise<GoogleGenerativeAI> {
  if (!cachedClient) {
    cachedClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  }
  return cachedClient;
}
```

---

## Adaptation selon le contexte

### Backend (Firebase, Express, etc.)

**Pas de particularité**, utilisation standard :

```typescript
const iaService = Di.iaService('gpt-4o-mini');
```

---

### Frontend (Next.js, React, etc.)

**Option 1 : API Routes**

Les services IA restent côté serveur (API Routes ou Server Components) :

```typescript
// app/api/generate-summary/route.ts
export async function POST(req: Request) {
  const { recipeName } = await req.json();

  const iaService = Di.iaService('gpt-4o-mini');
  iaService
    .setSystem('You are a chef.')
    .addUser(`Summarize: ${recipeName}`);

  const summary = await iaService.getCompletionResult<string>({});

  return Response.json({ summary });
}
```

---

**Option 2 : Server Actions (Next.js App Router)**

```typescript
// app/actions/generate-summary.ts
'use server';

import { Di } from '@/core/di/di';

export async function generateRecipeSummary(recipeName: string) {
  const iaService = Di.iaService('gpt-4o-mini');

  iaService
    .setSystem('You are a chef.')
    .addUser(`Summarize: ${recipeName}`);

  return iaService.getCompletionResult<string>({});
}
```

---

## Checklist complète

### Classe abstraite IaService

- [ ] Fichier : `features/shared/domain/services/ia/ia-service.ts`
- [ ] Propriété `protected messages: ChatMessage[]`
- [ ] Constructor prend `model: IAModel`
- [ ] Méthodes abstraites : `getCompletionResult()`, `generateEmbedding()`
- [ ] Méthodes fluides : `setSystem()`, `addUser()`, `addAssistant()`
- [ ] Helpers : `getSystemMessages()`, `getUserMessages()`

---

### Implémentations

- [ ] Fichiers : `features/shared/infra/services/ia/{provider}-ia-service.ts`
- [ ] Étend `IaService`
- [ ] Implémente `getCompletionResult()` avec gestion :
  - Messages (system, user, assistant)
  - Structured output (si schéma fourni)
  - Options (temperature, maxTokens)
- [ ] Implémente `generateEmbedding()`
- [ ] Utilise le wrapper vendor (`createOpenAiClient()`, etc.)

---

### Vendor Wrappers

- [ ] Fichiers : `vendor/{provider}/client.ts`
- [ ] Fonction factory : `create{Provider}Client()`
- [ ] Cache le client (éviter reconnexions)
- [ ] Lit les API keys depuis `process.env`

---

### DI

- [ ] Méthode : `static iaService(model: IAModel): IaService`
- [ ] Stratégie de sélection selon le modèle
- [ ] Retourne `IaService`, pas l'implémentation concrète

---

## Anti-patterns à éviter

### ❌ Hardcoder le provider dans le use case

```typescript
// ❌ MAUVAIS
import { OpenaiIaService } from '...';

export class GenerateSummaryUsecase {
  async handle() {
    const iaService = new OpenaiIaService('gpt-4o-mini'); // ❌
  }
}

// ✅ BON
export class GenerateSummaryUsecase {
  async handle() {
    const iaService = Di.iaService('gpt-4o-mini'); // ✅
  }
}
```

---

### ❌ Ne pas utiliser l'API fluide

```typescript
// ❌ MAUVAIS
iaService.messages = [
  { role: 'system', content: '...' },
  { role: 'user', content: '...' },
];

// ✅ BON
iaService
  .setSystem('...')
  .addUser('...');
```

---

### ❌ Oublier de clearMessages() entre requêtes

```typescript
// ❌ MAUVAIS : Les messages s'accumulent
const iaService = Di.iaService('gpt-4o-mini');

for (const recipe of recipes) {
  iaService.addUser(`Summarize ${recipe.name}`); // ❌ Accumulation
  await iaService.getCompletionResult({});
}

// ✅ BON
for (const recipe of recipes) {
  iaService
    .clearMessages({ keepSystem: true }) // ✅ Reset entre requêtes
    .addUser(`Summarize ${recipe.name}`);

  await iaService.getCompletionResult({});
}
```

---

## Résumé

### Flow d'utilisation

1. **Obtenir le service** via DI
   ```typescript
   const iaService = Di.iaService('gpt-4o-mini');
   ```

2. **Construire la conversation** avec API fluide
   ```typescript
   iaService
     .setSystem('...')
     .addUser('...');
   ```

3. **Appeler l'API**
   ```typescript
   const result = await iaService.getCompletionResult<string>({ ... });
   // ou
   const embedding = await iaService.generateEmbedding({ input: '...' });
   ```

---

### Avantages

- ✅ **Abstraction** : Changez de provider facilement
- ✅ **Multi-provider** : Utilisez OpenAI et Gemini en parallèle
- ✅ **Testabilité** : Mockez `IaService` dans les tests
- ✅ **DX** : API fluide élégante
- ✅ **Type safety** : Structured output avec Zod

---

## Liens

- Guide principal : [01-ARCHITECTURE.md](./01-ARCHITECTURE.md)
- Guide repositories : [02-REPOSITORIES.md](./02-REPOSITORIES.md)
